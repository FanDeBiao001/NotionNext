'use client'

import { useEffect, useRef } from 'react'

const PILE_CANVAS_HEIGHT = 112
const PILE_STEP_PX = 6

const TREE_LIGHTS = ['#fde047', '#f87171', '#7dd3fc', '#fb923c', '#f472b6']

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function createEdgeMask(cols) {
  const mask = new Float32Array(cols)
  for (let i = 0; i < cols; i++) {
    const t = cols > 1 ? i / (cols - 1) : 0.5
    const left = smoothstep(0.015, 0.065, t)
    const right = smoothstep(0.015, 0.065, 1 - t)
    mask[i] = left * right
  }
  return mask
}

function createInitialPile(cols, edgeMask, isMobile) {
  const pile = new Float32Array(cols)
  const base = isMobile ? 3.5 : 5.2
  const amp1 = isMobile ? 1.0 : 1.5
  const amp2 = isMobile ? 0.55 : 0.85
  const amp3 = isMobile ? 0.3 : 0.45
  const phase1 = Math.random() * Math.PI * 2
  const phase2 = Math.random() * Math.PI * 2
  const phase3 = Math.random() * Math.PI * 2

  for (let i = 0; i < cols; i++) {
    const t = cols > 1 ? i / (cols - 1) : 0
    const wave =
      base +
      Math.sin(t * Math.PI * 5 + phase1) * amp1 +
      Math.sin(t * Math.PI * 13 + phase2) * amp2 +
      Math.cos(t * Math.PI * 27 + phase3) * amp3
    pile[i] = Math.max(0, wave * edgeMask[i])
  }
  return pile
}

function createFlake(width, height, randomY, opacityScale) {
  const sizeBias = Math.pow(Math.random(), 1.65)
  const r = 0.75 + sizeBias * 1.75
  const baseAlpha = Math.min(
    0.86,
    0.22 + (r / 2.5) * 0.48 + Math.random() * 0.16
  )
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -r - Math.random() * 32,
    r,
    vy: 0.26 + r * 0.22 + Math.random() * 0.18,
    driftAmp: 0.14 + Math.random() * 0.3,
    driftFreq: 0.007 + Math.random() * 0.013,
    phase: Math.random() * Math.PI * 2,
    alpha: baseAlpha * opacityScale,
    warm: Math.random() > 0.6
  }
}

function drawChristmasTree(pctx, cx, groundY, h, timeSec, seed) {
  const trunkW = h * 0.11
  const trunkH = h * 0.14

  pctx.save()
  pctx.translate(cx, groundY)

  // 树干
  pctx.fillStyle = '#451a03'
  pctx.fillRect(-trunkW * 0.5, -trunkH, trunkW, trunkH + 2)

  // 4 层带积雪帽的冷杉树冠
  const tiers = [
    { yBot: -trunkH + 2, yTop: -h * 0.42, halfW: h * 0.38, color: '#0f3d2e' },
    { yBot: -h * 0.3, yTop: -h * 0.64, halfW: h * 0.31, color: '#14532d' },
    { yBot: -h * 0.5, yTop: -h * 0.82, halfW: h * 0.24, color: '#166534' },
    { yBot: -h * 0.68, yTop: -h, halfW: h * 0.16, color: '#15803d' }
  ]

  for (const t of tiers) {
    pctx.beginPath()
    pctx.moveTo(0, t.yTop)
    pctx.lineTo(t.halfW, t.yBot)
    pctx.quadraticCurveTo(0, t.yBot + 3.5, -t.halfW, t.yBot)
    pctx.closePath()
    pctx.fillStyle = t.color
    pctx.fill()

    // 树枝边缘轻覆积雪
    pctx.beginPath()
    pctx.moveTo(0, t.yTop)
    pctx.lineTo(t.halfW * 0.52, t.yTop + (t.yBot - t.yTop) * 0.46)
    pctx.quadraticCurveTo(
      0,
      t.yTop + (t.yBot - t.yTop) * 0.36,
      -t.halfW * 0.52,
      t.yTop + (t.yBot - t.yTop) * 0.46
    )
    pctx.closePath()
    pctx.fillStyle = 'rgba(226, 236, 248, 0.48)'
    pctx.fill()
  }

  // 闪烁彩灯小珠
  const ornaments = [
    [-0.2, -0.26],
    [0.18, -0.24],
    [0.02, -0.34],
    [-0.16, -0.48],
    [0.14, -0.46],
    [-0.08, -0.64],
    [0.1, -0.68],
    [0, -0.82]
  ]
  for (let i = 0; i < ornaments.length; i++) {
    const [ox, oy] = ornaments[i]
    const blink = 0.5 + 0.5 * Math.sin(timeSec * 2.6 + seed * 3 + i * 1.35)
    const lx = ox * h
    const ly = oy * h
    const color = TREE_LIGHTS[(i + seed) % TREE_LIGHTS.length]

    pctx.beginPath()
    pctx.arc(lx, ly, 3.6, 0, Math.PI * 2)
    pctx.fillStyle = color
    pctx.globalAlpha = 0.16 + blink * 0.2
    pctx.fill()

    pctx.beginPath()
    pctx.arc(lx, ly, 1.5, 0, Math.PI * 2)
    pctx.globalAlpha = 0.65 + blink * 0.35
    pctx.fill()
  }

  // 树顶金色星星
  pctx.globalAlpha = 1
  const starPulse = 0.8 + 0.2 * Math.sin(timeSec * 3.1 + seed)
  const starGlow = pctx.createRadialGradient(0, -h - 2, 1, 0, -h - 2, 11)
  starGlow.addColorStop(0, `rgba(254, 240, 138, ${(0.7 * starPulse).toFixed(3)})`)
  starGlow.addColorStop(1, 'rgba(254, 240, 138, 0)')
  pctx.fillStyle = starGlow
  pctx.beginPath()
  pctx.arc(0, -h - 2, 11, 0, Math.PI * 2)
  pctx.fill()

  pctx.fillStyle = '#fef08a'
  pctx.beginPath()
  for (let p = 0; p < 10; p++) {
    const rad = p % 2 === 0 ? 4.8 : 2.1
    const ang = (Math.PI / 5) * p - Math.PI / 2
    const sx = Math.cos(ang) * rad
    const sy = -h - 2 + Math.sin(ang) * rad
    if (p === 0) pctx.moveTo(sx, sy)
    else pctx.lineTo(sx, sy)
  }
  pctx.closePath()
  pctx.fill()

  pctx.restore()
}

function drawSantaSleigh(ctx, sleigh, timeSec) {
  ctx.save()
  ctx.translate(sleigh.x, sleigh.y)
  const scale = sleigh.scale
  ctx.scale(sleigh.dir * scale, scale)

  // 柔霜光轮廓
  ctx.shadowColor = 'rgba(253, 224, 130, 0.32)'
  ctx.shadowBlur = 10

  // 1. 雪橇底座滑板（金色弧线）
  ctx.strokeStyle = 'rgba(253, 224, 130, 0.88)'
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-48, 12)
  ctx.lineTo(-10, 12)
  ctx.quadraticCurveTo(0, 12, 3, 4)
  ctx.stroke()

  // 2. 红色雪橇车身
  ctx.fillStyle = 'rgba(220, 38, 38, 0.88)'
  ctx.beginPath()
  ctx.moveTo(-46, 8)
  ctx.lineTo(-12, 8)
  ctx.quadraticCurveTo(-5, 8, -4, -3)
  ctx.lineTo(-14, -1)
  ctx.lineTo(-34, -1)
  ctx.quadraticCurveTo(-45, -1, -48, -10)
  ctx.closePath()
  ctx.fill()

  // 礼物麻袋
  ctx.fillStyle = 'rgba(180, 83, 9, 0.9)'
  ctx.beginPath()
  ctx.ellipse(-36, -6, 9, 7, -0.2, 0, Math.PI * 2)
  ctx.fill()

  // 3. 圣诞老人（红衣 + 白胡子 + 尖圣诞帽）
  ctx.fillStyle = 'rgba(239, 68, 68, 0.92)'
  ctx.beginPath()
  ctx.arc(-22, -6, 6.5, 0, Math.PI * 2)
  ctx.fill()
  // 头部与白胡须
  ctx.fillStyle = '#fde68a'
  ctx.beginPath()
  ctx.arc(-21, -14, 3.8, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f8fafc'
  ctx.beginPath()
  ctx.arc(-18.5, -12.5, 2.8, 0, Math.PI * 2)
  ctx.fill()
  // 圣诞帽
  ctx.fillStyle = '#ef4444'
  ctx.beginPath()
  ctx.moveTo(-25, -15.5)
  ctx.lineTo(-17.5, -16)
  ctx.lineTo(-27, -23)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(-27.5, -23, 1.8, 0, Math.PI * 2)
  ctx.fill()

  // 4. 金色缰绳连接驯鹿
  ctx.strokeStyle = 'rgba(253, 224, 130, 0.6)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(-16, -8)
  ctx.quadraticCurveTo(10, -2, 34, -8)
  ctx.moveTo(-16, -8)
  ctx.quadraticCurveTo(22, -4, 62, -10)
  ctx.stroke()

  // 5. 两只奔跑的驯鹿（前领鹿带微亮红鼻子鲁道夫）
  const deerList = [
    { ox: 30, oy: -2, phase: 0, rudolph: false },
    { ox: 58, oy: -4, phase: 1.5, rudolph: true }
  ]
  for (const d of deerList) {
    const stride = Math.sin(timeSec * 8 + d.phase) * 3.5
    ctx.save()
    ctx.translate(d.ox, d.oy + Math.sin(timeSec * 4 + d.phase) * 1.4)

    ctx.fillStyle = 'rgba(196, 152, 108, 0.9)'
    ctx.strokeStyle = 'rgba(196, 152, 108, 0.9)'
    ctx.lineWidth = 1.6

    // 躯干
    ctx.beginPath()
    ctx.ellipse(0, 0, 8.5, 4.2, -0.08, 0, Math.PI * 2)
    ctx.fill()
    // 颈与头
    ctx.beginPath()
    ctx.moveTo(5, -2)
    ctx.lineTo(10, -8)
    ctx.lineTo(15, -7)
    ctx.lineTo(11, -3)
    ctx.closePath()
    ctx.fill()
    // 鹿角
    ctx.lineWidth = 1.1
    ctx.beginPath()
    ctx.moveTo(10, -8)
    ctx.lineTo(8, -14)
    ctx.moveTo(9, -11)
    ctx.lineTo(12, -13)
    ctx.stroke()
    // 奔跑四蹄
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(-5, 3)
    ctx.lineTo(-8 - stride, 10)
    ctx.moveTo(5, 2)
    ctx.lineTo(9 + stride, 9)
    ctx.stroke()

    // 鲁道夫红鼻子微光
    if (d.rudolph) {
      ctx.beginPath()
      ctx.arc(15.5, -6.8, 1.8, 0, Math.PI * 2)
      ctx.fillStyle = '#f87171'
      ctx.fill()
    }
    ctx.restore()
  }

  ctx.restore()
}

/**
 * 圣诞飘雪（双层轻飘雪 + 视口底边动态积雪 + 雪顶闪烁圣诞树 + 圣诞老人驯鹿雪橇）
 */
export default function Snowfall({
  enabled = true,
  enablePile = true,
  isArticlePage = false,
  paused = false
}) {
  const snowCanvasRef = useRef(null)
  const pileCanvasRef = useRef(null)
  const shouldRenderPile = enablePile && !paused

  useEffect(() => {
    if (!enabled || paused || typeof window === 'undefined') return

    const snowCanvas = snowCanvasRef.current
    if (!snowCanvas) return
    const snowCtx = snowCanvas.getContext('2d')
    if (!snowCtx) return

    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )
    if (reducedMotionQuery.matches) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let isMobile = width < 768
    let maxPileHeight = isMobile ? 10 : 15
    let cols = Math.ceil(width / PILE_STEP_PX) + 1
    let edgeMask = createEdgeMask(cols)
    let pile = createInitialPile(cols, edgeMask, isMobile)
    let pileDirty = true
    let lastPileDraw = 0
    let rafId = null
    let lastTime = performance.now()
    let tickCount = 0

    // 圣诞老人驯鹿雪橇状态（非文章页每隔一段时间优雅划过夜空）
    let sleigh = null
    let nextSleighIn = isArticlePage ? Number.POSITIVE_INFINITY : 1200
    const sleighSparks = []

    const getFlakeCount = () => {
      const baseCount = isMobile ? 28 : 56
      return isArticlePage ? Math.max(12, Math.round(baseCount * 0.45)) : baseCount
    }

    const opacityScale = isArticlePage ? 0.62 : 1
    let flakes = []

    const spawnSleigh = () => {
      const fromLeft = Math.random() < 0.65
      return {
        x: fromLeft ? -120 : width + 120,
        baseY: height * (0.16 + Math.random() * 0.14),
        y: height * 0.2,
        dir: fromLeft ? 1 : -1,
        speed: isMobile ? 1.45 : 1.95,
        scale: isMobile ? 0.72 : 0.95,
        wavePhase: Math.random() * Math.PI * 2
      }
    }

    const setupCanvases = preservePile => {
      const prevWidth = width
      const prevPile = pile
      const prevCols = cols

      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      isMobile = width < 768
      maxPileHeight = isMobile ? 10 : 15

      snowCanvas.width = Math.round(width * dpr)
      snowCanvas.height = Math.round(height * dpr)
      snowCanvas.style.width = `${width}px`
      snowCanvas.style.height = `${height}px`
      snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const pileCanvas = pileCanvasRef.current
      if (enablePile && pileCanvas) {
        pileCanvas.width = Math.round(width * dpr)
        pileCanvas.height = Math.round(PILE_CANVAS_HEIGHT * dpr)
        pileCanvas.style.width = `${width}px`
        pileCanvas.style.height = `${PILE_CANVAS_HEIGHT}px`
      }

      cols = Math.ceil(width / PILE_STEP_PX) + 1
      edgeMask = createEdgeMask(cols)

      if (preservePile && prevPile && prevCols > 1 && prevWidth > 0) {
        const nextPile = new Float32Array(cols)
        for (let i = 0; i < cols; i++) {
          const srcIdx = Math.min(
            prevCols - 1,
            Math.round((i / Math.max(cols - 1, 1)) * (prevCols - 1))
          )
          nextPile[i] = Math.min(
            prevPile[srcIdx],
            maxPileHeight * edgeMask[i]
          )
        }
        pile = nextPile
      } else {
        pile = createInitialPile(cols, edgeMask, isMobile)
      }
      pileDirty = true

      const targetCount = getFlakeCount()
      if (flakes.length === 0) {
        flakes = Array.from({ length: targetCount }, () =>
          createFlake(width, height, true, opacityScale)
        )
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) {
          flakes.push(createFlake(width, height, true, opacityScale))
        }
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount
      }
    }

    const drawPileAndTrees = timeSec => {
      const pileCanvas = pileCanvasRef.current
      if (!enablePile || !pileCanvas) return
      const pileCtx = pileCanvas.getContext('2d')
      if (!pileCtx) return

      pileCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      pileCtx.clearRect(0, 0, width, PILE_CANVAS_HEIGHT)

      const bottom = PILE_CANVAS_HEIGHT

      // 先画扎根于积雪层左右两侧的圣诞树（避开正中内容与右下角悬浮按钮）
      if (isMobile) {
        drawChristmasTree(pileCtx, width * 0.14, bottom - 4, 52, timeSec, 1)
        drawChristmasTree(pileCtx, width * 0.8, bottom - 4, 44, timeSec, 2)
      } else {
        drawChristmasTree(pileCtx, width * 0.14, bottom - 4, 78, timeSec, 1)
        drawChristmasTree(pileCtx, width * 0.185, bottom - 3, 52, timeSec, 2)
        drawChristmasTree(pileCtx, width * 0.835, bottom - 4, 74, timeSec, 3)
        drawChristmasTree(pileCtx, width * 0.88, bottom - 3, 48, timeSec, 4)
      }

      // 再绘制前景动态积雪层，自然包住树干底部
      const getX = i => Math.min(width, i * PILE_STEP_PX)
      const getY = i => bottom - pile[i]

      pileCtx.beginPath()
      pileCtx.moveTo(0, bottom)
      pileCtx.lineTo(getX(0), getY(0))

      for (let i = 1; i < cols - 1; i++) {
        const xc = (getX(i) + getX(i + 1)) * 0.5
        const yc = (getY(i) + getY(i + 1)) * 0.5
        pileCtx.quadraticCurveTo(getX(i), getY(i), xc, yc)
      }
      pileCtx.lineTo(width, getY(cols - 1))
      pileCtx.lineTo(width, bottom)
      pileCtx.closePath()

      const fillGrad = pileCtx.createLinearGradient(
        0,
        bottom - maxPileHeight,
        0,
        bottom
      )
      fillGrad.addColorStop(0, 'rgba(224, 234, 248, 0.94)')
      fillGrad.addColorStop(0.55, 'rgba(196, 210, 230, 0.9)')
      fillGrad.addColorStop(1, 'rgba(170, 188, 214, 0.88)')
      pileCtx.fillStyle = fillGrad
      pileCtx.fill()

      pileCtx.beginPath()
      pileCtx.moveTo(getX(0), getY(0))
      for (let i = 1; i < cols - 1; i++) {
        const xc = (getX(i) + getX(i + 1)) * 0.5
        const yc = (getY(i) + getY(i + 1)) * 0.5
        pileCtx.quadraticCurveTo(getX(i), getY(i), xc, yc)
      }
      pileCtx.lineTo(width, getY(cols - 1))
      pileCtx.strokeStyle = 'rgba(244, 248, 255, 0.55)'
      pileCtx.lineWidth = 1
      pileCtx.stroke()
    }

    const depositSnow = (x, radius) => {
      if (!enablePile) return
      const center = Math.max(
        0,
        Math.min(cols - 1, Math.round(x / PILE_STEP_PX))
      )
      const amount = 0.08 + radius * 0.055
      const kernel = [0.22, 0.65, 1, 0.65, 0.22]

      for (let k = -2; k <= 2; k++) {
        const idx = center + k
        if (idx < 0 || idx >= cols) continue
        const cap = maxPileHeight * edgeMask[idx]
        if (cap <= 0.2) continue
        const headroom = Math.max(0, 1 - pile[idx] / cap)
        pile[idx] = Math.min(cap, pile[idx] + amount * kernel[k + 2] * headroom)
      }

      const left = Math.max(1, center - 3)
      const right = Math.min(cols - 2, center + 3)
      for (let i = left; i <= right; i++) {
        const avg = (pile[i - 1] + pile[i] * 2 + pile[i + 1]) * 0.25
        pile[i] = Math.min(maxPileHeight * edgeMask[i], avg)
      }

      pileDirty = true
    }

    const settlePile = () => {
      if (!enablePile) return
      let sum = 0
      for (let i = 0; i < cols; i++) sum += pile[i]
      const avgHeight = sum / cols
      if (avgHeight > maxPileHeight * 0.68) {
        for (let i = 0; i < cols; i++) {
          const minFloor = (isMobile ? 2.5 : 3.8) * edgeMask[i]
          if (pile[i] > minFloor) {
            pile[i] = Math.max(minFloor, pile[i] - 0.015)
          }
        }
        pileDirty = true
      }
    }

    setupCanvases(false)
    if (enablePile) {
      drawPileAndTrees(performance.now() / 1000)
      pileDirty = false
    }

    const render = now => {
      if (document.hidden || reducedMotionQuery.matches) {
        rafId = null
        return
      }

      const elapsedMs = Math.min(Math.max(now - lastTime, 4), 42)
      const dt = elapsedMs / 16.667
      const timeSec = now / 1000
      lastTime = now
      tickCount += 1

      snowCtx.clearRect(0, 0, width, height)

      // 1. 圣诞老人驯鹿雪橇飞掠夜空 + 魔法星尘尾迹
      if (!isArticlePage) {
        if (!sleigh) {
          nextSleighIn -= elapsedMs
          if (nextSleighIn <= 0) {
            sleigh = spawnSleigh()
          }
        } else {
          sleigh.wavePhase += 0.025 * dt
          sleigh.x += sleigh.dir * sleigh.speed * dt
          sleigh.y = sleigh.baseY + Math.sin(sleigh.wavePhase) * 14

          // 雪橇后方洒下金色星尘
          if (Math.random() < 0.55) {
            sleighSparks.push({
              x: sleigh.x - sleigh.dir * 38 * sleigh.scale,
              y: sleigh.y + (Math.random() - 0.5) * 10,
              vy: 0.25 + Math.random() * 0.35,
              r: 0.9 + Math.random() * 1.3,
              life: 1
            })
          }

          drawSantaSleigh(snowCtx, sleigh, timeSec)

          if (
            (sleigh.dir === 1 && sleigh.x > width + 150) ||
            (sleigh.dir === -1 && sleigh.x < -150)
          ) {
            sleigh = null
            nextSleighIn = 14000 + Math.random() * 8000
          }
        }

        for (let i = sleighSparks.length - 1; i >= 0; i--) {
          const sp = sleighSparks[i]
          sp.y += sp.vy * dt
          sp.life -= 0.018 * dt
          if (sp.life <= 0) {
            sleighSparks.splice(i, 1)
            continue
          }
          snowCtx.beginPath()
          snowCtx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2)
          snowCtx.fillStyle = `rgba(254, 240, 138, ${(sp.life * 0.72).toFixed(3)})`
          snowCtx.fill()
        }
      }

      // 2. 轻柔飘雪粒子
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]
        f.phase += f.driftFreq * dt
        f.x += Math.sin(f.phase) * f.driftAmp * dt
        f.y += f.vy * dt

        if (f.x < -6) f.x = width + 4
        if (f.x > width + 6) f.x = -4

        const col = Math.max(
          0,
          Math.min(cols - 1, Math.round(f.x / PILE_STEP_PX))
        )
        const groundY = enablePile ? height - pile[col] : height + 4

        if (f.y >= groundY) {
          depositSnow(f.x, f.r)
          flakes[i] = createFlake(width, height, false, opacityScale)
          continue
        }

        const rgb = f.warm ? '242, 246, 253' : '222, 232, 246'

        if (f.r > 1.75) {
          snowCtx.beginPath()
          snowCtx.arc(f.x, f.y, f.r * 1.85, 0, Math.PI * 2)
          snowCtx.fillStyle = `rgba(${rgb}, ${(f.alpha * 0.16).toFixed(3)})`
          snowCtx.fill()
        }

        snowCtx.beginPath()
        snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        snowCtx.fillStyle = `rgba(${rgb}, ${f.alpha.toFixed(3)})`
        snowCtx.fill()
      }

      if (tickCount % 90 === 0) {
        settlePile()
      }

      // 圣诞树彩灯温和闪烁，每 ~110ms 刷新一次底部画布（极低开销）
      if (enablePile && (pileDirty || now - lastPileDraw > 110)) {
        drawPileAndTrees(timeSec)
        pileDirty = false
        lastPileDraw = now
      }

      rafId = requestAnimationFrame(render)
    }

    const startLoop = () => {
      if (!rafId && !document.hidden && !reducedMotionQuery.matches) {
        lastTime = performance.now()
        rafId = requestAnimationFrame(render)
      }
    }

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    let resizeTimer = null
    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null
        setupCanvases(true)
        if (enablePile) {
          drawPileAndTrees(performance.now() / 1000)
          pileDirty = false
        }
      }, 150)
    }

    const onVisibility = () => {
      if (document.hidden) {
        stopLoop()
      } else {
        startLoop()
      }
    }

    const onReducedMotionChange = e => {
      if (e.matches) {
        stopLoop()
        snowCtx.clearRect(0, 0, width, height)
        const pileCanvas = pileCanvasRef.current
        if (pileCanvas) {
          const pileCtx = pileCanvas.getContext('2d')
          pileCtx?.clearRect(0, 0, width, PILE_CANVAS_HEIGHT)
        }
      } else {
        startLoop()
      }
    }

    startLoop()
    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', onReducedMotionChange)
    }

    return () => {
      stopLoop()
      if (resizeTimer) window.clearTimeout(resizeTimer)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      if (typeof reducedMotionQuery.removeEventListener === 'function') {
        reducedMotionQuery.removeEventListener('change', onReducedMotionChange)
      }
    }
  }, [enabled, enablePile, isArticlePage, paused])

  if (!enabled || paused) {
    return null
  }

  return (
    <>
      <canvas
        ref={snowCanvasRef}
        aria-hidden='true'
        data-snowfall='flakes'
        className='fixed inset-0 pointer-events-none select-none'
        style={{ zIndex: 5 }}
      />
      {shouldRenderPile && (
        <canvas
          ref={pileCanvasRef}
          aria-hidden='true'
          data-snowfall='pile'
          className='fixed inset-x-0 bottom-0 pointer-events-none select-none'
          style={{ zIndex: 20 }}
        />
      )}
    </>
  )
}
