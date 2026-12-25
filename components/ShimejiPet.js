'use client'

import { useEffect } from 'react'

const DESKTOP_CANVAS_SIZE = 144
const MOBILE_CANVAS_SIZE = 112
const MOVING_SPEED = 28
const GRAVITY = 1000
const DRAG = 0.98
const BOUNCE_DAMPING = 0.7
const MIN_VELOCITY = 5
const MAX_VELOCITY = 900
const TARGET_FPS = 30
const FRAME_MIN_DELTA = 1 / TARGET_FPS

const ANIM_NAMES = ['Relax', 'Interact', 'Move', 'Sit', 'Sleep']
const ANIM_MARKOV = [
  [0.5, 0.0, 0.25, 0.15, 0.1],
  [1.0, 0.0, 0.0, 0.0, 0.0],
  [0.2, 0.0, 0.8, 0.0, 0.0],
  [0.3, 0.0, 0.0, 0.7, 0.0],
  [0.1, 0.0, 0.0, 0.0, 0.9]
]
const ANIM_VEHICLE = ['Relax', 'Interact', 'Move']
const ANIM_VEHICLE_MARKOV = [
  [0.5, 0.0, 0.5],
  [1.0, 0.0, 0.0],
  [0.3, 0.0, 0.7]
]

const PET_LINES = [
  '右键或长按可以给我换角色哦 ✨',
  '看累了记得站起来活动一下～',
  '拖拽我到任意角落都可以！',
  '欢迎来到三环十三少的博客 🚀',
  '正在守护你的阅读时光 🌙'
]

function randomPick(probs) {
  let r = Math.random()
  let c = 0
  for (let i = 0; i < probs.length; i++) {
    c += probs[i]
    if (r <= c) return i
  }
  return 0
}

export default function ShimejiPet({ isArticlePage = false }) {
  useEffect(() => {
    if (typeof window === 'undefined') return

    let petInstance = null
    let disposed = false
    const requests = new AbortController()
    const storage = {
      get(key) {
        try {
          return localStorage.getItem(key)
        } catch {
          return null
        }
      },
      set(key, value) {
        try {
          localStorage.setItem(key, value)
        } catch {}
      },
      remove(key) {
        try {
          localStorage.removeItem(key)
        } catch {}
      }
    }

    async function initPet() {
      try {
        const MAX_CACHED = 3
        function openDB() {
          return new Promise((resolve, reject) => {
            const req = indexedDB.open('shimeji-cache', 1)
            req.onupgradeneeded = () => {
              req.result.createObjectStore('models')
            }
            req.onsuccess = () => resolve(req.result)
            req.onerror = () => reject(req.error)
          })
        }

        async function cacheModel(model, dataUrls) {
          try {
            const db = await openDB()
            const tx = db.transaction('models', 'readwrite')
            const store = tx.objectStore('models')
            store.put({ id: model.id, dataUrls, ts: Date.now() }, model.id)
            const all = await new Promise(resolve => {
              const req = store.getAll()
              req.onsuccess = () => resolve(req.result || [])
              req.onerror = () => resolve([])
            })
            if (all.length > MAX_CACHED) {
              all.sort((a, b) => b.ts - a.ts)
              for (let i = MAX_CACHED; i < all.length; i++) {
                store.delete(all[i].id)
              }
            }
          } catch {}
        }

        async function getCachedModel(modelId) {
          try {
            const db = await openDB()
            return new Promise(resolve => {
              const tx = db.transaction('models', 'readonly')
              const req = tx.objectStore('models').get(modelId)
              req.onsuccess = () => resolve(req.result || null)
              req.onerror = () => resolve(null)
            })
          } catch {
            return null
          }
        }

        const { LOCAL_MODELS } = await import('@/conf/shimeji.config')
        const localModels = LOCAL_MODELS
        const allModels = [...localModels]

        const PROXY = '/api/shimeji/proxy?url='
        async function sfetch(url, opts) {
          return fetch(
            url.startsWith('/') ? url : PROXY + encodeURIComponent(url),
            { ...opts, signal: requests.signal }
          )
        }

        let charNames = {}
        try {
          const resp = await fetch('/shimeji-names.json', {
            signal: requests.signal
          })
          if (resp.ok) charNames = await resp.json()
        } catch {}

        function modelDisplayName(dirName) {
          if (charNames[dirName]) return charNames[dirName]
          const parts = dirName.split('_')
          const code = parts.length > 1 ? parts.slice(1).join('_') : dirName
          return code.charAt(0).toUpperCase() + code.slice(1)
        }

        const MODELS_DATA_URL =
          'https://raw.githubusercontent.com/isHarryh/Ark-Models/refs/heads/main/models_data.json'
        const RAW_BASE =
          'https://raw.githubusercontent.com/isHarryh/Ark-Models/refs/heads/main/models/'
        const CACHE_KEY = 'shimeji-remote-v3'
        const CACHE_TS_KEY = 'shimeji-remote-ts-v3'
        const CACHE_TTL = 3600000

        let remoteLoaded = false
        let remoteLoadingPromise = null

        // 按需懒加载官方 models_data.json（含精确文件名、官方中文名与皮肤名，无 GitHub API 限流）
        async function ensureRemoteModels() {
          if (remoteLoaded) return
          if (remoteLoadingPromise) return remoteLoadingPromise
          remoteLoadingPromise = (async () => {
            try {
              let remoteModels = null
              const cached = sessionStorage.getItem(CACHE_KEY)
              const cachedTs = sessionStorage.getItem(CACHE_TS_KEY)
              if (
                cached &&
                cachedTs &&
                Date.now() - Number(cachedTs) < CACHE_TTL
              ) {
                remoteModels = JSON.parse(cached)
              } else {
                const resp = await sfetch(MODELS_DATA_URL)
                if (resp.ok) {
                  const json = await resp.json()
                  const dataMap = json?.data || json || {}
                  remoteModels = Object.entries(dataMap)
                    .filter(([, entry]) => {
                      const al = entry?.assetList
                      return (
                        entry?.type === 'Operator' &&
                        al &&
                        typeof al['.skel'] === 'string' &&
                        typeof al['.atlas'] === 'string' &&
                        typeof al['.png'] === 'string'
                      )
                    })
                    .map(([dirName, entry]) => {
                      const al = entry.assetList
                      const baseName = entry.name || modelDisplayName(dirName)
                      const skin =
                        entry.skinGroupName &&
                        entry.skinGroupName !== '默认服装'
                          ? ` · ${entry.skinGroupName}`
                          : ''
                      return {
                        id: 'char_' + dirName,
                        name: `${baseName}${skin}`,
                        skeleton: al['.skel'],
                        atlas: al['.atlas'],
                        texture: al['.png'],
                        resourcePath:
                          RAW_BASE + encodeURIComponent(dirName) + '/',
                        source: 'remote'
                      }
                    })
                  try {
                    sessionStorage.setItem(
                      CACHE_KEY,
                      JSON.stringify(remoteModels)
                    )
                    sessionStorage.setItem(CACHE_TS_KEY, String(Date.now()))
                  } catch {}
                }
              }
              if (remoteModels) {
                const existingIds = new Set(allModels.map(m => m.id))
                for (const rm of remoteModels) {
                  if (!existingIds.has(rm.id)) allModels.push(rm)
                }
              }
              remoteLoaded = true
            } catch {}
          })()
          return remoteLoadingPromise
        }

        const savedModelId = storage.get('shimeji-model')
        const initialModel =
          localModels.find(m => m.source === 'local') || localModels[0]
        if (!initialModel || disposed) return

        const spineModule = await import('@/lib/arkpets/spine-webgl.js')
        if (disposed) return
        const spine = spineModule.default || spineModule
        const webgl = spine.webgl

        const isMobileViewport = window.innerWidth < 768
        const canvasSize = isMobileViewport
          ? MOBILE_CANVAS_SIZE
          : DESKTOP_CANVAS_SIZE
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
        const isTouchDevice =
          'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0

        const canvas = document.createElement('canvas')
        canvas.className = 'shimeji-canvas'
        canvas.id = 'shimeji-pet'
        canvas.style.cssText = `position:fixed;top:0;left:0;z-index:990;pointer-events:none;width:${canvasSize}px;height:${canvasSize}px;will-change:transform;cursor:grab;`
        document.body.appendChild(canvas)
        if (isTouchDevice) canvas.style.pointerEvents = 'auto'

        // 迷你收起态徽章（不遮挡阅读）
        let isMinimized = false
        let dockBtn = null
        function createDockButton() {
          if (dockBtn) return
          dockBtn = document.createElement('button')
          dockBtn.id = 'shimeji-dock-pill'
          dockBtn.type = 'button'
          dockBtn.title = '唤醒桌宠'
          dockBtn.textContent = '🐾 唤醒桌宠'
          dockBtn.style.cssText =
            'position:fixed;left:16px;bottom:18px;z-index:991;padding:7px 14px;border-radius:999px;font-size:12px;font-weight:500;font-family:system-ui,sans-serif;color:#f4f4f6;background:rgba(20,22,30,0.72);border:1px solid rgba(255,255,255,0.16);box-shadow:0 10px 28px rgba(0,0,0,0.36),inset 0 1px 0 rgba(255,255,255,0.16);backdrop-filter:blur(16px) saturate(170%);-webkit-backdrop-filter:blur(16px) saturate(170%);cursor:pointer;transition:transform 200ms ease,border-color 200ms ease;'
          dockBtn.onmouseenter = () => {
            dockBtn.style.borderColor = 'rgba(245,183,73,0.5)'
            dockBtn.style.transform = 'translateY(-2px)'
          }
          dockBtn.onmouseleave = () => {
            dockBtn.style.borderColor = 'rgba(255,255,255,0.16)'
            dockBtn.style.transform = 'translateY(0)'
          }
          dockBtn.onclick = () => {
            isMinimized = false
            dockBtn.remove()
            dockBtn = null
            canvas.style.display = 'block'
            lastFrameTime = performance.now() / 1000
            if (!animationId && !document.hidden) {
              animationId = requestAnimationFrame(render)
            }
          }
          document.body.appendChild(dockBtn)
        }

        const gl = canvas.getContext('webgl', {
          alpha: true,
          premultipliedAlpha: false,
          powerPreference: 'low-power'
        })
        if (!gl) {
          canvas.remove()
          return
        }

        gl.enable(gl.BLEND)
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

        canvas.width = canvasSize * pixelRatio
        canvas.height = canvasSize * pixelRatio
        const shader = webgl.Shader.newTwoColoredTextured(gl)
        const batcher = new webgl.PolygonBatcher(gl)
        const skeletonRenderer = new webgl.SkeletonRenderer(
          new webgl.ManagedWebGLRenderingContext(gl)
        )
        const assetManager = new webgl.AssetManager(gl)
        const mvp = new webgl.Matrix4()
        mvp.ortho2d(0, 0, canvas.width, canvas.height)

        let character = null
        let isVehicle = false
        let isDragging = false
        let dragMoved = false
        let dragStartX = 0
        let dragStartY = 0
        let lastDragEvent = null
        const velocity = { x: 0, y: 0 }

        // 文章页默认靠左留白处，不遮挡居中正文卡片
        const initialX = isArticlePage || isMobileViewport ? 14 : 42
        const position = {
          x: initialX,
          y: window.innerHeight - canvasSize - (isMobileViewport ? 18 : 28)
        }

        let animationId = null
        let lastFrameTime = performance.now() / 1000
        let lastRenderTick = 0
        let currentAction = {
          animation: 'Relax',
          direction: 'right',
          timestamp: 0
        }
        let isMouseOver = false
        let currentModel = initialModel
        const failedModels = new Set()

        // iOS 毛玻璃气泡对话
        let bubbleEl = null
        let bubbleTimer = null
        function showBubble(text) {
          if (bubbleTimer) clearTimeout(bubbleTimer)
          if (!bubbleEl) {
            bubbleEl = document.createElement('div')
            bubbleEl.id = 'shimeji-bubble'
            bubbleEl.style.cssText =
              'position:fixed;z-index:995;pointer-events:none;max-width:210px;padding:7px 12px;border-radius:14px;font-size:12px;line-height:1.45;font-family:system-ui,sans-serif;color:#f4f4f6;background:rgba(20,22,30,0.82);border:1px solid rgba(255,255,255,0.14);box-shadow:0 12px 28px rgba(0,0,0,0.38),inset 0 1px 0 rgba(255,255,255,0.14);backdrop-filter:blur(16px) saturate(165%);-webkit-backdrop-filter:blur(16px) saturate(165%);opacity:0;transition:opacity 220ms ease,transform 220ms ease;'
            document.body.appendChild(bubbleEl)
          }
          bubbleEl.textContent = text
          const bx = Math.max(
            12,
            Math.min(position.x + canvasSize * 0.5 - 80, window.innerWidth - 224)
          )
          const by = Math.max(16, position.y - 36)
          bubbleEl.style.left = `${bx}px`
          bubbleEl.style.top = `${by}px`
          bubbleEl.style.transform = 'translateY(4px)'
          requestAnimationFrame(() => {
            if (!bubbleEl) return
            bubbleEl.style.opacity = '1'
            bubbleEl.style.transform = 'translateY(0)'
          })
          bubbleTimer = setTimeout(() => {
            if (bubbleEl) {
              bubbleEl.style.opacity = '0'
              bubbleEl.style.transform = 'translateY(-4px)'
            }
          }, 2600)
        }

        function showToast(msg) {
          const existing = document.getElementById('shimeji-toast')
          if (existing) existing.remove()
          const toast = document.createElement('div')
          toast.id = 'shimeji-toast'
          toast.textContent = msg
          toast.style.cssText =
            'position:fixed;top:24px;left:50%;transform:translateX(-50%);z-index:9999;background:rgba(18,20,28,0.86);color:#f5b749;border:1px solid rgba(245,183,73,0.28);padding:9px 20px;border-radius:999px;font-size:13px;font-family:system-ui,sans-serif;backdrop-filter:blur(16px) saturate(170%);-webkit-backdrop-filter:blur(16px) saturate(170%);box-shadow:0 14px 36px rgba(0,0,0,0.45),inset 0 1px 0 rgba(255,255,255,0.12);opacity:0;transition:opacity 0.25s;'
          document.body.appendChild(toast)
          requestAnimationFrame(() => {
            toast.style.opacity = '1'
          })
          setTimeout(() => {
            toast.style.opacity = '0'
            setTimeout(() => toast.remove(), 260)
          }, 3000)
        }

        function removeMenu() {
          const m = document.getElementById('shimeji-menu')
          if (m) m.remove()
        }

        let activeSub = null
        function closeAll() {
          removeMenu()
          if (activeSub) {
            activeSub.remove()
            activeSub = null
          }
        }

        const GLASS_PANEL_CSS =
          'position:fixed;background:rgba(18,20,28,0.82);border:1px solid rgba(255,255,255,0.14);box-shadow:0 18px 46px rgba(0,0,0,0.5),inset 0 1px 0 rgba(255,255,255,0.15);backdrop-filter:blur(18px) saturate(175%);-webkit-backdrop-filter:blur(18px) saturate(175%);font-size:13px;font-family:system-ui,sans-serif;color:#e2e8f0;border-radius:16px;'

        function showMenu(e) {
          e.preventDefault()
          e.stopPropagation()
          closeAll()

          const menu = document.createElement('div')
          menu.id = 'shimeji-menu'
          menu.style.cssText = `${GLASS_PANEL_CSS}z-index:1001;padding:6px;min-width:168px;`
          const x = Math.min(e.clientX ?? e.pageX, window.innerWidth - 190)
          const y = Math.min(e.clientY ?? e.pageY, window.innerHeight - 260)
          menu.style.left = Math.max(12, x) + 'px'
          menu.style.top = Math.max(12, y) + 'px'

          function addItem(text, onEnter, onLeave, onClick) {
            const item = document.createElement('div')
            item.textContent = text
            item.style.cssText =
              'padding:7px 12px;cursor:pointer;border-radius:10px;transition:background 150ms ease,color 150ms ease;user-select:none;'
            item.onmouseenter = () => {
              item.style.background = 'rgba(255,255,255,0.1)'
              item.style.color = '#f5b749'
              if (onEnter) onEnter(item)
            }
            item.onmouseleave = () => {
              item.style.background = 'transparent'
              item.style.color = '#e2e8f0'
              if (onLeave) onLeave()
            }
            item.onclick = ev => {
              ev.stopPropagation()
              closeAll()
              if (onClick) onClick()
            }
            menu.appendChild(item)
            return item
          }

          async function buildSubmenu(parentItem) {
            if (activeSub) {
              activeSub.remove()
              activeSub = null
            }
            const sub = document.createElement('div')
            sub.style.cssText = `${GLASS_PANEL_CSS}z-index:1002;padding:8px;width:196px;max-height:320px;display:flex;flex-direction:column;gap:6px;`
            const r = parentItem.getBoundingClientRect()
            const preferRight = r.right + 210 < window.innerWidth
            sub.style.left =
              (preferRight ? r.right + 6 : Math.max(12, r.left - 202)) + 'px'
            sub.style.top =
              Math.max(12, Math.min(r.top, window.innerHeight - 332)) + 'px'

            // 搜索框
            const searchInput = document.createElement('input')
            searchInput.type = 'text'
            searchInput.placeholder = '搜索干员名称...'
            searchInput.style.cssText =
              'width:100%;box-sizing:border-box;padding:6px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.12);background:rgba(11,12,16,0.65);color:#f4f4f6;font-size:12px;outline:none;'
            searchInput.onclick = ev => ev.stopPropagation()
            sub.appendChild(searchInput)

            const listEl = document.createElement('div')
            listEl.style.cssText =
              'overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:2px;'
            sub.appendChild(listEl)

            function renderList(keyword = '') {
              listEl.innerHTML = ''
              const q = keyword.trim().toLowerCase()
              const filtered = q
                ? allModels.filter(
                    m =>
                      m.name.toLowerCase().includes(q) ||
                      m.id.toLowerCase().includes(q)
                  )
                : allModels

              if (filtered.length === 0) {
                const empty = document.createElement('div')
                empty.textContent = '未找到匹配角色'
                empty.style.cssText =
                  'padding:10px;text-align:center;color:#94a3b8;font-size:12px;'
                listEl.appendChild(empty)
                return
              }

              let activeItemEl = null
              filtered.forEach(m => {
                const isActive = m.id === currentModel.id
                const isFailed = failedModels.has(m.id)
                const mi = document.createElement('div')
                mi.textContent =
                  (isActive ? '● ' : '○ ') +
                  m.name +
                  (m.source === 'local' ? '' : ' ☁️') +
                  (isFailed ? ' ❌' : '')
                mi.style.cssText =
                  'padding:6px 10px;border-radius:8px;font-size:12px;transition:background 140ms ease;' +
                  (isActive
                    ? 'color:#f5b749;font-weight:600;background:rgba(245,183,73,0.12);'
                    : isFailed
                      ? 'color:#64748b;cursor:not-allowed;'
                      : 'cursor:pointer;color:#e2e8f0;')
                if (isActive) activeItemEl = mi
                if (!isFailed) {
                  mi.onmouseenter = () => {
                    if (!isActive) mi.style.background = 'rgba(255,255,255,0.1)'
                  }
                  mi.onmouseleave = () => {
                    if (!isActive) mi.style.background = 'transparent'
                  }
                  mi.onclick = ev => {
                    ev.stopPropagation()
                    if (!isActive) {
                      closeAll()
                      loadModel(m)
                    }
                  }
                }
                listEl.appendChild(mi)
              })

              if (!q && activeItemEl) {
                listEl.scrollTop =
                  activeItemEl.offsetTop -
                  listEl.clientHeight / 2 +
                  activeItemEl.offsetHeight / 2
              }
            }

            searchInput.addEventListener('input', () =>
              renderList(searchInput.value)
            )
            renderList('')
            document.body.appendChild(sub)
            activeSub = sub

            // 如果远程目录尚未加载，后台拉取后静默刷新列表
            if (!remoteLoaded) {
              await ensureRemoteModels()
              if (activeSub === sub) {
                renderList(searchInput.value)
              }
            }
          }

          const switchItem = addItem(
            `切换角色 (${currentModel.name}) ▸`,
            parentItem => buildSubmenu(parentItem),
            () => {
              setTimeout(() => {
                if (activeSub && !activeSub.matches(':hover')) {
                  activeSub.remove()
                  activeSub = null
                }
              }, 220)
            },
            null
          )
          switchItem.onclick = ev => {
            ev.stopPropagation()
            if (activeSub) {
              activeSub.remove()
              activeSub = null
            } else {
              buildSubmenu(switchItem)
            }
          }

          const anims = isVehicle ? ANIM_VEHICLE : ANIM_NAMES
          anims.forEach(anim => {
            addItem('动作: ' + anim, null, null, () => {
              currentAction = {
                animation: anim,
                direction: currentAction.direction,
                timestamp: 0
              }
              if (character) character.state.setAnimation(0, anim, true)
            })
          })

          addItem('收起到左下角', null, null, () => {
            isMinimized = true
            if (animationId) {
              cancelAnimationFrame(animationId)
              animationId = null
            }
            canvas.style.display = 'none'
            createDockButton()
          })

          document.body.appendChild(menu)

          const openedAt = Date.now()
          setTimeout(
            () =>
              document.addEventListener('mousedown', function h(ev) {
                if (Date.now() - openedAt < 350) return
                const hitMenu = menu.contains(ev.target)
                const hitSub = activeSub && activeSub.contains(ev.target)
                if (!hitMenu && !hitSub) {
                  closeAll()
                  document.removeEventListener('mousedown', h)
                }
              }),
            0
          )
        }

        async function loadModel(model) {
          if (disposed) return
          if (currentModel.id === model.id && character) return

          const resources = [model.skeleton, model.atlas, model.texture]
          const basePath = model.resourcePath || ''

          try {
            let dataUrls
            const cached =
              model.source === 'remote' ? await getCachedModel(model.id) : null
            if (cached && cached.dataUrls) {
              dataUrls = cached.dataUrls
            } else {
              dataUrls = []
              for (const r of resources) {
                const url = basePath + encodeURIComponent(r)
                const resp = await sfetch(url)
                if (!resp.ok) throw new Error(`HTTP ${resp.status} for ${r}`)
                const blob = await resp.blob()
                dataUrls.push(
                  await new Promise(resolve => {
                    const reader = new FileReader()
                    reader.onloadend = () => resolve(reader.result)
                    reader.readAsDataURL(blob)
                  })
                )
              }
              if (model.source === 'remote') await cacheModel(model, dataUrls)
            }

            if (disposed) return
            resources.forEach((r, i) =>
              assetManager.setRawDataURI(r, dataUrls[i])
            )
            await new Promise(r => requestAnimationFrame(r))
            assetManager.removeAll()

            await new Promise((resolveLoad, rejectLoad) => {
              const timeout = setTimeout(
                () => rejectLoad(new Error('timeout')),
                15000
              )
              assetManager.loadBinary(model.skeleton, () => {
                assetManager.loadTextureAtlas(model.atlas, () => {
                  clearTimeout(timeout)
                  resolveLoad()
                })
              })
            })

            if (disposed) return
            resources.forEach(r => assetManager.setRawDataURI(r, ''))
            currentModel = model
            storage.set('shimeji-model', model.id)

            if (animationId) {
              cancelAnimationFrame(animationId)
              animationId = null
            }
            character = null
            isVehicle = false
            await new Promise(r => requestAnimationFrame(r))
            initCharacter()
          } catch (err) {
            if (disposed) return
            console.warn('[Shimeji] Load failed for', model.name, err.message)
            showToast('资源加载失败，请检查网络后重试')
            failedModels.add(model.id)
            if (storage.get('shimeji-model') === model.id) {
              storage.remove('shimeji-model')
            }
            if (!character && allModels.length > 0) {
              const fallback =
                allModels.find(m => m.source === 'local') || allModels[0]
              if (fallback && fallback.id !== model.id) {
                loadModel(fallback)
                return
              }
            }
            if (!animationId && character && !isMinimized && !document.hidden) {
              animationId = requestAnimationFrame(render)
            }
          }
        }

        function initCharacter() {
          try {
            const atlas = assetManager.get(currentModel.atlas)
            if (!atlas) throw new Error('atlas asset not loaded')
            const atlasLoader = new spine.AtlasAttachmentLoader(atlas)
            const skeletonBinary = new spine.SkeletonBinary(atlasLoader)
            const scaleFactor = isMobileViewport ? 0.24 : 0.29
            skeletonBinary.scale = scaleFactor * 0.75 * pixelRatio

            const skelAsset = assetManager.get(currentModel.skeleton)
            if (!skelAsset) throw new Error('skeleton asset not loaded')
            const skeletonData = skeletonBinary.readSkeletonData(skelAsset)
            const skeleton = new spine.Skeleton(skeletonData)

            isVehicle =
              !skeletonData.findAnimation('Sit') ||
              !skeletonData.findAnimation('Sleep')

            const names = isVehicle ? ANIM_VEHICLE : ANIM_NAMES
            if (!names.includes(currentAction.animation)) {
              currentAction = {
                animation: 'Relax',
                direction: 'right',
                timestamp: 0
              }
            }

            const animStateData = new spine.AnimationStateData(skeleton.data)
            names.forEach(a =>
              names.forEach(b => {
                if (a !== b) animStateData.setMix(a, b, 0.3)
              })
            )
            const animState = new spine.AnimationState(animStateData)
            animState.setAnimation(0, 'Relax', true)

            animState.addListener({
              complete() {
                const markov = isVehicle ? ANIM_VEHICLE_MARKOV : ANIM_MARKOV
                const idx = names.indexOf(currentAction.animation)
                const nextIdx = randomPick(markov[idx])
                let dir = currentAction.direction
                if (
                  currentAction.animation === 'Relax' &&
                  names[nextIdx] === 'Move' &&
                  Math.random() < 0.4
                ) {
                  dir = dir === 'left' ? 'right' : 'left'
                }
                currentAction = {
                  animation: names[nextIdx],
                  direction: dir,
                  timestamp: 0
                }
                animState.setAnimation(0, currentAction.animation, true)
              }
            })

            skeleton.x = canvas.width / 2
            skeleton.y = 0
            character = { skeleton, state: animState }
            lastFrameTime = performance.now() / 1000
            if (!animationId && !isMinimized && !document.hidden) {
              animationId = requestAnimationFrame(render)
            }
          } catch (err) {
            console.error('[Shimeji] initCharacter failed:', err.message)
          }
        }

        // 30fps 限帧 + 后台休眠（零 gl.readPixels GPU 停顿）
        function render(ts) {
          if (disposed || isMinimized || document.hidden) {
            animationId = null
            return
          }

          const nowSec = ts / 1000
          if (nowSec - lastRenderTick < FRAME_MIN_DELTA) {
            animationId = requestAnimationFrame(render)
            return
          }
          lastRenderTick = nowSec

          const delta = Math.min(nowSec - lastFrameTime, 0.1)
          lastFrameTime = nowSec
          currentAction.timestamp += delta

          if (!isDragging) {
            velocity.y += GRAVITY * delta
            velocity.x *= DRAG
            velocity.y *= DRAG
            if (Math.abs(velocity.x) < MIN_VELOCITY) velocity.x = 0
            if (Math.abs(velocity.y) < MIN_VELOCITY) velocity.y = 0
            velocity.x = Math.max(
              -MAX_VELOCITY,
              Math.min(MAX_VELOCITY, velocity.x)
            )
            velocity.y = Math.max(
              -MAX_VELOCITY,
              Math.min(MAX_VELOCITY, velocity.y)
            )
            position.x += velocity.x * delta
            position.y += velocity.y * delta

            const maxX = window.innerWidth - canvasSize
            const maxY = window.innerHeight - canvasSize
            if (position.x < 0) {
              position.x = 0
              velocity.x *= -BOUNCE_DAMPING
            }
            if (position.x > maxX) {
              position.x = maxX
              velocity.x *= -BOUNCE_DAMPING
            }
            if (position.y < 0) {
              position.y = 0
              velocity.y = 0
            }
            if (position.y > maxY) {
              position.y = maxY
              velocity.y = 0
            }
          }

          if (currentAction.animation === 'Move') {
            const move = MOVING_SPEED * delta
            // 文章页限制在左侧安全区活动，避免横穿正文遮挡阅读
            const moveMaxX =
              isArticlePage && window.innerWidth >= 1100
                ? Math.max(60, Math.min(200, window.innerWidth * 0.16))
                : window.innerWidth - canvasSize

            if (currentAction.direction === 'left') {
              position.x = Math.max(0, position.x - move)
              if (position.x <= 0) currentAction.direction = 'right'
            } else {
              position.x = Math.min(moveMaxX, position.x + move)
              if (position.x >= moveMaxX) currentAction.direction = 'left'
            }
          }

          canvas.style.transform = `translate3d(${position.x.toFixed(1)}px, ${position.y.toFixed(1)}px, 0)`

          if (character) {
            character.skeleton.scaleX =
              currentAction.direction === 'left' ? -1 : 1
            character.state.update(delta)
            character.state.apply(character.skeleton)
            character.skeleton.updateWorldTransform()

            gl.viewport(0, 0, canvas.width, canvas.height)
            gl.clearColor(0, 0, 0, 0)
            gl.clear(gl.COLOR_BUFFER_BIT)

            shader.bind()
            shader.setUniformi(webgl.Shader.SAMPLER, 0)
            shader.setUniform4x4f(webgl.Shader.MVP_MATRIX, mvp.values)
            batcher.begin(shader)
            skeletonRenderer.premultipliedAlpha = false
            skeletonRenderer.draw(batcher, character.skeleton)
            batcher.end()
            shader.unbind()
          }

          animationId = requestAnimationFrame(render)
        }

        // 纯几何包围盒命中检测（取代每 6 帧同步 gl.readPixels，消除 GPU 阻塞）
        function updateHitState(clientX, clientY) {
          if (isTouchDevice || isMinimized) return
          const hitX =
            clientX >= position.x + canvasSize * 0.18 &&
            clientX <= position.x + canvasSize * 0.82
          const hitY =
            clientY >= position.y + canvasSize * 0.22 &&
            clientY <= position.y + canvasSize * 0.98
          const over = hitX && hitY
          if (over !== isMouseOver) {
            isMouseOver = over
            canvas.style.pointerEvents = over ? 'auto' : 'none'
            canvas.style.filter = over
              ? 'drop-shadow(0 0 8px rgba(245, 183, 73, 0.55))'
              : 'none'
          }
        }

        document.addEventListener(
          'pointermove',
          e => updateHitState(e.clientX, e.clientY),
          { passive: true, signal: requests.signal }
        )

        // 标签页切后台自动暂停渲染，省电降发热
        document.addEventListener(
          'visibilitychange',
          () => {
            if (document.hidden) {
              if (animationId) {
                cancelAnimationFrame(animationId)
                animationId = null
              }
            } else if (!isMinimized && character && !animationId) {
              lastFrameTime = performance.now() / 1000
              animationId = requestAnimationFrame(render)
            }
          },
          { signal: requests.signal }
        )

        let lineIdx = 0
        canvas.addEventListener('click', () => {
          if (dragMoved) return
          if (character) {
            currentAction = {
              animation: 'Interact',
              direction: currentAction.direction,
              timestamp: 0
            }
            character.state.setAnimation(0, 'Interact', false)
            showBubble(PET_LINES[lineIdx % PET_LINES.length])
            lineIdx++
          }
        })

        document.addEventListener(
          'contextmenu',
          e => {
            if (isMinimized) return
            const rect = canvas.getBoundingClientRect()
            if (
              e.clientX >= rect.left &&
              e.clientX <= rect.right &&
              e.clientY >= rect.top &&
              e.clientY <= rect.bottom
            ) {
              e.preventDefault()
              e.stopPropagation()
              closeAll()
              showMenu(e)
            }
          },
          { capture: true, signal: requests.signal }
        )

        let longPressTimer = null
        let longPressStartX = 0
        let longPressStartY = 0
        const LONG_PRESS_MS = 500
        const LONG_PRESS_TOLERANCE = 12

        function cancelLongPress() {
          if (longPressTimer) {
            clearTimeout(longPressTimer)
            longPressTimer = null
          }
        }

        function dragStart(e) {
          if (e.button !== undefined && e.button !== 0) return
          isDragging = true
          dragMoved = false
          canvas.style.cursor = 'grabbing'
          const cx = e.touches ? e.touches[0].clientX : e.clientX
          const cy = e.touches ? e.touches[0].clientY : e.clientY
          dragStartX = cx - position.x
          dragStartY = cy - position.y
          if (character) {
            character.state.setAnimation(0, 'Relax', true)
            currentAction = {
              animation: 'Relax',
              direction: currentAction.direction,
              timestamp: 0
            }
          }
        }

        function dragMove(e) {
          const cx = e.touches ? e.touches[0].clientX : e.clientX
          const cy = e.touches ? e.touches[0].clientY : e.clientY
          if (e.touches) {
            const dx = cx - longPressStartX
            const dy = cy - longPressStartY
            if (dx * dx + dy * dy > LONG_PRESS_TOLERANCE * LONG_PRESS_TOLERANCE)
              cancelLongPress()
          }
          if (!isDragging) return
          const newX = cx - dragStartX
          const newY = cy - dragStartY
          if (
            Math.abs(newX - position.x) > 3 ||
            Math.abs(newY - position.y) > 3
          ) {
            dragMoved = true
          }
          if (lastDragEvent) {
            const dt = (e.timeStamp - lastDragEvent.timeStamp) / 1000
            if (dt > 0) {
              velocity.x = (newX - position.x) / dt
              velocity.y = (newY - position.y) / dt
            }
          }
          position.x = newX
          position.y = newY
          lastDragEvent = e
          if (e.touches) e.preventDefault()
        }

        function dragEnd() {
          isDragging = false
          canvas.style.cursor = 'grab'
          lastDragEvent = null
          cancelLongPress()
        }

        canvas.addEventListener('mousedown', dragStart)
        canvas.addEventListener('touchstart', dragStart, { passive: false })
        canvas.addEventListener(
          'touchstart',
          e => {
            if (e.touches.length !== 1) return
            const t = e.touches[0]
            longPressStartX = t.clientX
            longPressStartY = t.clientY
            cancelLongPress()
            longPressTimer = setTimeout(() => {
              isDragging = false
              showMenu({
                clientX: longPressStartX,
                clientY: longPressStartY,
                preventDefault: () => {},
                stopPropagation: () => {}
              })
            }, LONG_PRESS_MS)
          },
          { passive: true }
        )
        document.addEventListener('mousemove', dragMove, {
          signal: requests.signal
        })
        document.addEventListener('touchmove', dragMove, {
          passive: false,
          signal: requests.signal
        })
        document.addEventListener('mouseup', dragEnd, {
          signal: requests.signal
        })
        document.addEventListener('touchend', dragEnd, {
          signal: requests.signal
        })

        petInstance = {
          destroy() {
            if (animationId) cancelAnimationFrame(animationId)
            if (bubbleTimer) clearTimeout(bubbleTimer)
            cancelLongPress()
            closeAll()
            if (bubbleEl) bubbleEl.remove()
            if (dockBtn) dockBtn.remove()
            canvas.remove()
          }
        }

        await loadModel(initialModel)

        // 仅当用户曾切过远程角色时，才在后台拉取目录并恢复
        if (!disposed && savedModelId && savedModelId !== initialModel.id) {
          const preset = allModels.find(m => m.id === savedModelId)
          if (preset) {
            await loadModel(preset)
          } else {
            await ensureRemoteModels()
            if (!disposed) {
              const saved = allModels.find(m => m.id === savedModelId)
              if (saved) await loadModel(saved)
            }
          }
        }
      } catch (err) {
        if (disposed) return
        console.warn('[ShimejiPet] init failed:', err.message)
      }
    }

    initPet()

    return () => {
      disposed = true
      requests.abort()
      if (petInstance) petInstance.destroy()
    }
  }, [isArticlePage])

  return null
}
