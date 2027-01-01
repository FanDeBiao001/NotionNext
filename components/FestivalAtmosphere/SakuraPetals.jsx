'use client'

import { useEffect, useRef } from 'react'

const BRANCH_CANVAS_HEIGHT = 250

function createSakuraItem(width, height, randomY, opacityScale, isBlossom) {
  const fromBranch = !randomY && Math.random() < 0.65
  let startX
  let startY
  if (randomY) {
    startX = Math.random() * width
    startY = Math.random() * height
  } else if (fromBranch) {
    const leftSide = Math.random() < 0.55
    startX = leftSide
      ? 20 + Math.random() * Math.min(260, width * 0.28)
      : width - 20 - Math.random() * Math.min(240, width * 0.26)
    startY = 60 + Math.random() * 110
  } else {
    startX = Math.random() * width
    startY = -20 - Math.random() * 40
  }

  return {
    isBlossom,
    x: startX,
    y: startY,
    size: isBlossom ? 8.5 + Math.random() * 4.5 : 7.5 + Math.random() * 6.5,
    vx: 0.35 + Math.random() * 0.55,
    vy: isBlossom ? 0.32 + Math.random() * 0.3 : 0.42 + Math.random() * 0.52,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * (isBlossom ? 0.018 : 0.032),
    flipPhase: Math.random() * Math.PI * 2,
    flipSpeed: 0.022 + Math.random() * 0.028,
    swayPhase: Math.random() * Math.PI * 2,
    alpha: (isBlossom ? 0.62 + Math.random() * 0.24 : 0.5 + Math.random() * 0.35) * opacityScale
  }
}

function drawNotchedPetalPath(ctx, len, wid) {
  // 真实樱花花瓣轮廓：基部窄、中腹饱满、顶端带明显樱花小缺口
  ctx.beginPath()
  ctx.moveTo(0, len * 0.52)
  ctx.bezierCurveTo(
    -wid * 0.68,
    len * 0.2,
    -wid * 0.62,
    -len * 0.42,
    -wid * 0.16,
    -len * 0.55
  )
  ctx.lineTo(0, -len * 0.34)
  ctx.lineTo(wid * 0.16, -len * 0.55)
  ctx.bezierCurveTo(
    wid * 0.62,
    -len * 0.42,
    wid * 0.68,
    len * 0.2,
    0,
    len * 0.52
  )
  ctx.closePath()
}

function drawSinglePetal(ctx, item) {
  const s = item.size
  const flipX = 0.42 + 0.58 * Math.abs(Math.cos(item.flipPhase))

  ctx.save()
  ctx.translate(item.x, item.y)
  ctx.rotate(item.rot)
  ctx.scale(flipX, 1)

  drawNotchedPetalPath(ctx, s * 1.15, s * 0.92)
  const grad = ctx.createLinearGradient(0, s * 0.55, 0, -s * 0.55)
  grad.addColorStop(0, `rgba(244, 114, 182, ${(item.alpha * 0.92).toFixed(3)})`)
  grad.addColorStop(0.5, `rgba(251, 207, 232, ${item.alpha.toFixed(3)})`)
  grad.addColorStop(1, `rgba(255, 241, 242, ${(item.alpha * 0.95).toFixed(3)})`)
  ctx.fillStyle = grad
  ctx.fill()

  ctx.restore()
}

function drawFivePetalBlossom(ctx, cx, cy, radius, rotation, alpha) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(rotation)

  // 淡粉柔光
  const halo = ctx.createRadialGradient(0, 0, 1, 0, 0, radius * 1.8)
  halo.addColorStop(0, `rgba(244, 114, 182, ${(alpha * 0.24).toFixed(3)})`)
  halo.addColorStop(1, 'rgba(244, 114, 182, 0)')
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(0, 0, radius * 1.8, 0, Math.PI * 2)
  ctx.fill()

  // 5 瓣带缺口的樱花花瓣
  for (let i = 0; i < 5; i++) {
    ctx.save()
    ctx.rotate((Math.PI * 2 * i) / 5)
    ctx.translate(0, -radius * 0.52)
    drawNotchedPetalPath(ctx, radius * 1.02, radius * 0.78)
    const pg = ctx.createLinearGradient(0, radius * 0.5, 0, -radius * 0.5)
    pg.addColorStop(0, `rgba(236, 72, 153, ${(alpha * 0.85).toFixed(3)})`)
    pg.addColorStop(0.45, `rgba(251, 207, 232, ${alpha.toFixed(3)})`)
    pg.addColorStop(1, `rgba(255, 241, 242, ${alpha.toFixed(3)})`)
    ctx.fillStyle = pg
    ctx.fill()
    ctx.restore()
  }

  // 金色花蕊点缀
  ctx.fillStyle = `rgba(253, 224, 71, ${(alpha * 0.92).toFixed(3)})`
  for (let i = 0; i < 5; i++) {
    const ang = (Math.PI * 2 * i) / 5 + 0.3
    ctx.beginPath()
    ctx.arc(
      Math.cos(ang) * radius * 0.18,
      Math.sin(ang) * radius * 0.18,
      Math.max(0.8, radius * 0.08),
      0,
      Math.PI * 2
    )
    ctx.fill()
  }

  ctx.restore()
}

function drawSakuraBranch(bctx, side, width, timeSec, isMobile) {
  const sway = Math.sin(timeSec * 0.9 + (side === 'left' ? 0 : 1.7)) * 3.2
  const scale = isMobile ? 0.65 : 1

  bctx.save()
  if (side === 'right') {
    bctx.translate(width, 0)
    bctx.scale(-1, 1)
  }

  bctx.scale(scale, scale)
  bctx.lineCap = 'round'

  // 主干水墨樱花垂枝
  bctx.strokeStyle = 'rgba(72, 42, 62, 0.86)'
  bctx.lineWidth = 4.2
  bctx.beginPath()
  bctx.moveTo(-10, 62)
  bctx.bezierCurveTo(60, 74 + sway * 0.3, 130, 108 + sway * 0.6, 228, 152 + sway)
  bctx.stroke()

  // 细枝 1（向上）
  bctx.lineWidth = 2.4
  bctx.beginPath()
  bctx.moveTo(76, 86 + sway * 0.35)
  bctx.quadraticCurveTo(126, 76 + sway * 0.4, 178, 92 + sway * 0.7)
  bctx.stroke()

  // 细枝 2（下垂）
  bctx.lineWidth = 2.1
  bctx.beginPath()
  bctx.moveTo(122, 106 + sway * 0.5)
  bctx.quadraticCurveTo(148, 148 + sway * 0.7, 176, 186 + sway)
  bctx.stroke()

  // 细枝 3（左侧近端）
  bctx.lineWidth = 2.2
  bctx.beginPath()
  bctx.moveTo(34, 72 + sway * 0.2)
  bctx.quadraticCurveTo(54, 118 + sway * 0.4, 86, 156 + sway * 0.6)
  bctx.stroke()

  // 枝头盛开的五瓣樱花簇
  const clusters = [
    { x: 46, y: 88 + sway * 0.22, r: 10.5, rot: 0.2 },
    { x: 82, y: 146 + sway * 0.55, r: 9.2, rot: 0.9 },
    { x: 96, y: 84 + sway * 0.38, r: 11.5, rot: 0.5 },
    { x: 136, y: 82 + sway * 0.5, r: 9.5, rot: 1.4 },
    { x: 174, y: 92 + sway * 0.68, r: 11.8, rot: 0.1 },
    { x: 146, y: 138 + sway * 0.65, r: 10.2, rot: 0.7 },
    { x: 174, y: 180 + sway * 0.95, r: 9.8, rot: 1.8 },
    { x: 196, y: 138 + sway * 0.85, r: 11.2, rot: 0.4 },
    { x: 226, y: 150 + sway, r: 10.4, rot: 1.1 }
  ]

  for (const fl of clusters) {
    drawFivePetalBlossom(bctx, fl.x, fl.y, fl.r, fl.rot, 0.86)
  }

  // 未绽放的深粉花苞
  const buds = [
    [62, 122 + sway * 0.4],
    [154, 78 + sway * 0.5],
    [212, 144 + sway * 0.9],
    [164, 162 + sway * 0.8]
  ]
  bctx.fillStyle = 'rgba(244, 114, 182, 0.85)'
  for (const [bx, by] of buds) {
    bctx.beginPath()
    bctx.ellipse(bx, by, 3.6, 2.2, 0.5, 0, Math.PI * 2)
    bctx.fill()
  }

  bctx.restore()
}

/**
 * 春季樱花（顶部两侧水墨垂枝樱花簇 + 渐变缺口落樱 + 完整五瓣落花）
 */
export default function SakuraPetals({
  enableEdge = true,
  isArticlePage = false,
  paused = false
}) {
  const canvasRef = useRef(null)
  const branchCanvasRef = useRef(null)

  useEffect(() => {
    if (paused || typeof window === 'undefined') return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )
    if (reducedMotionQuery.matches) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let isMobile = width < 768
    let rafId = null
    let lastTime = performance.now()
    let lastBranchDraw = 0
    const opacityScale = isArticlePage ? 0.76 : 1
    let items = []

    const setup = (preserveState = false) => {
      const prevWidth = width
      const prevHeight = height
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      isMobile = width < 768

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const branchCanvas = branchCanvasRef.current
      if (enableEdge && branchCanvas) {
        branchCanvas.width = Math.round(width * dpr)
        branchCanvas.height = Math.round(BRANCH_CANVAS_HEIGHT * dpr)
        branchCanvas.style.width = `${width}px`
        branchCanvas.style.height = `${BRANCH_CANVAS_HEIGHT}px`
      }

      if (
        preserveState &&
        prevWidth === width &&
        Math.abs(prevHeight - height) < 120 &&
        items.length > 0
      ) {
        return
      }

      const petalCount = isArticlePage ? 20 : isMobile ? 16 : 32
      const blossomCount = isArticlePage ? 4 : isMobile ? 4 : 7

      items = [
        ...Array.from({ length: petalCount }, () =>
          createSakuraItem(width, height, true, opacityScale, false)
        ),
        ...Array.from({ length: blossomCount }, () =>
          createSakuraItem(width, height, true, opacityScale, true)
        )
      ]
    }

    const drawBranches = timeSec => {
      const branchCanvas = branchCanvasRef.current
      if (!enableEdge || !branchCanvas) return
      const bctx = branchCanvas.getContext('2d')
      if (!bctx) return

      bctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      bctx.clearRect(0, 0, width, BRANCH_CANVAS_HEIGHT)

      drawSakuraBranch(bctx, 'left', width, timeSec, isMobile)
      if (!isMobile) {
        drawSakuraBranch(bctx, 'right', width, timeSec, isMobile)
      }
    }

    setup()
    if (enableEdge) {
      drawBranches(performance.now() / 1000)
    }

    const render = now => {
      if (document.hidden || reducedMotionQuery.matches) {
        rafId = null
        return
      }
      const dt = Math.min(Math.max((now - lastTime) / 16.667, 0.2), 2.5)
      const timeSec = now / 1000
      lastTime = now

      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < items.length; i++) {
        const p = items[i]
        p.swayPhase += 0.016 * dt
        p.flipPhase += p.flipSpeed * dt
        p.rot += p.rotSpeed * dt
        p.x += (p.vx + Math.sin(p.swayPhase) * 0.38) * dt
        p.y += p.vy * dt

        if (p.x > width + 24) p.x = -18
        if (p.y > height + 24) {
          items[i] = createSakuraItem(
            width,
            height,
            false,
            opacityScale,
            p.isBlossom
          )
          continue
        }

        if (p.isBlossom) {
          drawFivePetalBlossom(ctx, p.x, p.y, p.size, p.rot, p.alpha)
        } else {
          drawSinglePetal(ctx, p)
        }
      }

      if (enableEdge && now - lastBranchDraw > 45) {
        drawBranches(timeSec)
        lastBranchDraw = now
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
        setup(true)
        if (enableEdge) drawBranches(performance.now() / 1000)
      }, 150)
    }
    const onVisibility = () => (document.hidden ? stopLoop() : startLoop())
    const onReducedMotionChange = e => {
      if (e.matches) {
        stopLoop()
        ctx.clearRect(0, 0, width, height)
        const branchCanvas = branchCanvasRef.current
        if (branchCanvas) {
          branchCanvas
            .getContext('2d')
            ?.clearRect(0, 0, width, BRANCH_CANVAS_HEIGHT)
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
  }, [enableEdge, isArticlePage, paused])

  if (paused) return null

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden='true'
        data-festival-canvas='sakura'
        className='fixed inset-0 pointer-events-none select-none'
        style={{ zIndex: 5 }}
      />
      {enableEdge && (
        <canvas
          ref={branchCanvasRef}
          aria-hidden='true'
          data-festival-edge='sakura'
          className='fixed inset-x-0 top-0 pointer-events-none select-none'
          style={{ zIndex: 20 }}
        />
      )}
    </>
  )
}
