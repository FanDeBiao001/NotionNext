'use client'

import { useEffect, useRef } from 'react'

const MIST_HEIGHT = 96

const WISP_COLORS = [
  '167, 139, 250', // 幽紫
  '139, 92, 246', // 深紫罗兰
  '249, 115, 22', // 南瓜橙
  '251, 191, 36' // 暖烛光
]

const CANDY_WRAPS = [
  { body: '#f97316', stripe: '#fef08a', wrap: '#fb923c' }, // 橙金糖果
  { body: '#9333ea', stripe: '#f5d0fe', wrap: '#a855f7' }, // 紫糖果
  { body: '#10b981', stripe: '#d1fae5', wrap: '#34d399' }, // 幽绿糖果
  { body: '#ec4899', stripe: '#fce7f3', wrap: '#f472b6' } // 莓果糖
]

function createWisp(width, height, opacityScale) {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    r: 1.0 + Math.random() * 1.8,
    vx: (Math.random() - 0.5) * 0.25,
    vy: -0.08 - Math.random() * 0.2,
    phase: Math.random() * Math.PI * 2,
    freq: 0.012 + Math.random() * 0.02,
    alpha: (0.24 + Math.random() * 0.4) * opacityScale,
    rgb: WISP_COLORS[Math.floor(Math.random() * WISP_COLORS.length)]
  }
}

function createCandy(width, height, randomY, opacityScale) {
  const kind = Math.random() < 0.6 ? 'wrapped' : 'corn'
  return {
    kind,
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -26 - Math.random() * 60,
    size: 8.5 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 0.24,
    vy: 0.28 + Math.random() * 0.34,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.016,
    swayPhase: Math.random() * Math.PI * 2,
    alpha: (0.45 + Math.random() * 0.28) * opacityScale,
    palette: CANDY_WRAPS[Math.floor(Math.random() * CANDY_WRAPS.length)]
  }
}

function createBat(width, height) {
  const fromLeft = Math.random() < 0.5
  return {
    x: fromLeft ? -40 - Math.random() * 180 : width + 40 + Math.random() * 180,
    y: height * (0.12 + Math.random() * 0.28),
    dir: fromLeft ? 1 : -1,
    speed: 0.85 + Math.random() * 0.75,
    span: 16 + Math.random() * 10,
    wingPhase: Math.random() * Math.PI * 2,
    bobPhase: Math.random() * Math.PI * 2,
    alpha: 0.42 + Math.random() * 0.25
  }
}

function drawCandy(ctx, c) {
  ctx.save()
  ctx.translate(c.x, c.y)
  ctx.rotate(c.rot)
  ctx.globalAlpha = c.alpha

  if (c.kind === 'wrapped') {
    const rx = c.size * 0.68
    const ry = c.size * 0.44
    const tail = c.size * 0.55

    // 两侧拧紧糖纸
    ctx.fillStyle = c.palette.wrap
    ctx.beginPath()
    ctx.moveTo(-rx * 0.85, 0)
    ctx.lineTo(-rx - tail, -ry * 0.85)
    ctx.lineTo(-rx - tail * 0.75, 0)
    ctx.lineTo(-rx - tail, ry * 0.85)
    ctx.closePath()
    ctx.fill()

    ctx.beginPath()
    ctx.moveTo(rx * 0.85, 0)
    ctx.lineTo(rx + tail, -ry * 0.85)
    ctx.lineTo(rx + tail * 0.75, 0)
    ctx.lineTo(rx + tail, ry * 0.85)
    ctx.closePath()
    ctx.fill()

    // 糖果本体
    ctx.fillStyle = c.palette.body
    ctx.beginPath()
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
    ctx.fill()

    // 糖果高亮条纹
    ctx.strokeStyle = c.palette.stripe
    ctx.lineWidth = Math.max(1.2, c.size * 0.14)
    ctx.beginPath()
    ctx.moveTo(-rx * 0.32, -ry * 0.78)
    ctx.lineTo(-rx * 0.12, ry * 0.78)
    ctx.moveTo(rx * 0.18, -ry * 0.78)
    ctx.lineTo(rx * 0.36, ry * 0.78)
    ctx.stroke()
  } else {
    // 经典三色玉米糖（Candy Corn）
    const h = c.size * 1.15
    const w = c.size * 0.86

    ctx.beginPath()
    ctx.moveTo(0, -h * 0.55)
    ctx.lineTo(w * 0.5, h * 0.48)
    ctx.quadraticCurveTo(0, h * 0.58, -w * 0.5, h * 0.48)
    ctx.closePath()
    ctx.clip()

    ctx.fillStyle = '#fef9c3' // 顶白
    ctx.fillRect(-w, -h, w * 2, h * 0.85)
    ctx.fillStyle = '#fb923c' // 中橙
    ctx.fillRect(-w, -h * 0.16, w * 2, h * 0.36)
    ctx.fillStyle = '#facc15' // 底黄
    ctx.fillRect(-w, h * 0.18, w * 2, h * 0.5)
  }

  ctx.restore()
}

function drawBat(ctx, b) {
  const flap = Math.sin(b.wingPhase) * 0.55
  const s = b.span
  ctx.save()
  ctx.translate(b.x, b.y)
  ctx.scale(b.dir, 1)
  ctx.fillStyle = `rgba(38, 24, 66, ${b.alpha.toFixed(3)})`
  ctx.strokeStyle = `rgba(196, 181, 253, ${(b.alpha * 0.55).toFixed(3)})`
  ctx.lineWidth = 0.9

  ctx.beginPath()
  // 左翼
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(-s * 0.45, -s * (0.45 + flap), -s, -s * (0.1 + flap * 0.7))
  ctx.quadraticCurveTo(-s * 0.65, s * 0.18, -s * 0.35, s * 0.08)
  ctx.quadraticCurveTo(-s * 0.18, s * 0.25, 0, s * 0.14)
  // 右翼
  ctx.quadraticCurveTo(s * 0.18, s * 0.25, s * 0.35, s * 0.08)
  ctx.quadraticCurveTo(s * 0.65, s * 0.18, s, -s * (0.1 + flap * 0.7))
  ctx.quadraticCurveTo(s * 0.45, -s * (0.45 + flap), 0, 0)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  ctx.restore()
}

function drawPumpkin(ectx, cx, bottomY, scale, t, phaseOffset) {
  const flicker =
    0.84 +
    0.1 * Math.sin(t * 0.18 + phaseOffset) +
    0.06 * Math.cos(t * 0.31 + phaseOffset * 2)
  const w = 24 * scale
  const h = 19 * scale
  const cy = bottomY - h * 0.85

  ectx.save()
  ectx.translate(cx, cy)

  // 南瓜周围烛光暖晕
  const aura = ectx.createRadialGradient(0, 2, 2, 0, 2, w * 2.1)
  aura.addColorStop(0, `rgba(251, 146, 60, ${(0.34 * flicker).toFixed(3)})`)
  aura.addColorStop(0.55, `rgba(234, 88, 12, ${(0.12 * flicker).toFixed(3)})`)
  aura.addColorStop(1, 'rgba(234, 88, 12, 0)')
  ectx.fillStyle = aura
  ectx.beginPath()
  ectx.arc(0, 2, w * 2.1, 0, Math.PI * 2)
  ectx.fill()

  // 弯曲南瓜蒂
  ectx.strokeStyle = '#3f6212'
  ectx.lineWidth = Math.max(2, 3.2 * scale)
  ectx.lineCap = 'round'
  ectx.beginPath()
  ectx.moveTo(0, -h * 0.72)
  ectx.quadraticCurveTo(3 * scale, -h * 1.18, 7 * scale, -h * 1.08)
  ectx.stroke()

  // 五瓣饱满南瓜体（立体明暗层次）
  const lobes = [
    { ox: -w * 0.52, rx: w * 0.44, ry: h * 0.78, color: '#c2410c' },
    { ox: w * 0.52, rx: w * 0.44, ry: h * 0.78, color: '#c2410c' },
    { ox: -w * 0.28, rx: w * 0.46, ry: h * 0.88, color: '#ea580c' },
    { ox: w * 0.28, rx: w * 0.46, ry: h * 0.88, color: '#ea580c' },
    { ox: 0, rx: w * 0.42, ry: h * 0.94, color: '#f97316' }
  ]
  for (const l of lobes) {
    ectx.fillStyle = l.color
    ectx.beginPath()
    ectx.ellipse(l.ox, 0, l.rx, l.ry, 0, 0, Math.PI * 2)
    ectx.fill()
  }

  // 发光雕刻表情（三角眼 + 鼻 + 锯齿坏笑）
  ectx.fillStyle = `rgba(254, 240, 138, ${(0.95 * flicker).toFixed(3)})`
  ectx.shadowColor = 'rgba(251, 191, 36, 0.9)'
  ectx.shadowBlur = 7 * scale

  // 左眼
  ectx.beginPath()
  ectx.moveTo(-w * 0.42, -h * 0.14)
  ectx.lineTo(-w * 0.16, -h * 0.34)
  ectx.lineTo(-w * 0.12, -h * 0.08)
  ectx.closePath()
  ectx.fill()

  // 右眼
  ectx.beginPath()
  ectx.moveTo(w * 0.42, -h * 0.14)
  ectx.lineTo(w * 0.16, -h * 0.34)
  ectx.lineTo(w * 0.12, -h * 0.08)
  ectx.closePath()
  ectx.fill()

  // 鼻子
  ectx.beginPath()
  ectx.moveTo(0, -h * 0.08)
  ectx.lineTo(-w * 0.09, h * 0.1)
  ectx.lineTo(w * 0.09, h * 0.1)
  ectx.closePath()
  ectx.fill()

  // 锯齿南瓜咧嘴笑
  ectx.beginPath()
  ectx.moveTo(-w * 0.52, h * 0.22)
  ectx.lineTo(-w * 0.34, h * 0.44)
  ectx.lineTo(-w * 0.2, h * 0.32)
  ectx.lineTo(-w * 0.06, h * 0.48)
  ectx.lineTo(w * 0.06, h * 0.48)
  ectx.lineTo(w * 0.2, h * 0.32)
  ectx.lineTo(w * 0.34, h * 0.44)
  ectx.lineTo(w * 0.52, h * 0.22)
  ectx.lineTo(w * 0.34, h * 0.28)
  ectx.lineTo(w * 0.22, h * 0.18)
  ectx.lineTo(0, h * 0.3)
  ectx.lineTo(-w * 0.22, h * 0.18)
  ectx.lineTo(-w * 0.34, h * 0.28)
  ectx.closePath()
  ectx.fill()

  ectx.restore()
}

/**
 * 万圣幽紫（发光南瓜灯 + 飘浮糖果/玉米糖 + 夜空滑翔小蝙蝠 + 流动暗紫薄雾）
 */
export default function HalloweenMist({
  enableEdge = true,
  isArticlePage = false,
  paused = false
}) {
  const bgCanvasRef = useRef(null)
  const edgeCanvasRef = useRef(null)

  useEffect(() => {
    if (paused || typeof window === 'undefined') return
    const canvas = bgCanvasRef.current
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
    let mistPhase = 0
    let lastEdgeDraw = 0
    const opacityScale = isArticlePage ? 0.52 : 1
    let wisps = []
    let candies = []
    let bats = []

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

      const edgeCanvas = edgeCanvasRef.current
      if (enableEdge && edgeCanvas) {
        edgeCanvas.width = Math.round(width * dpr)
        edgeCanvas.height = Math.round(MIST_HEIGHT * dpr)
        edgeCanvas.style.width = `${width}px`
        edgeCanvas.style.height = `${MIST_HEIGHT}px`
      }

      if (
        preserveState &&
        prevWidth === width &&
        Math.abs(prevHeight - height) < 120 &&
        wisps.length > 0
      ) {
        return
      }

      wisps = Array.from(
        { length: isArticlePage ? 12 : isMobile ? 16 : 30 },
        () => createWisp(width, height, opacityScale)
      )
      candies = Array.from(
        { length: isArticlePage ? 5 : isMobile ? 9 : 16 },
        () => createCandy(width, height, true, opacityScale)
      )
      bats = isArticlePage
        ? []
        : Array.from({ length: isMobile ? 2 : 4 }, () =>
            createBat(width, height)
          )
    }

    const drawMistLayer = (
      ectx,
      t,
      amp,
      freq,
      baseH,
      topColor,
      bottomColor
    ) => {
      const step = 14
      ectx.beginPath()
      ectx.moveTo(0, MIST_HEIGHT)
      for (let x = 0; x <= width + step; x += step) {
        const nx = x / Math.max(width, 1)
        const edgeFade = Math.sin(Math.min(1, Math.max(0, nx)) * Math.PI)
        const wave =
          baseH +
          Math.sin(nx * Math.PI * freq + t) * amp +
          Math.cos(nx * Math.PI * (freq * 1.9) - t * 0.7) * (amp * 0.45)
        const y = MIST_HEIGHT - Math.max(0, wave * Math.pow(edgeFade, 0.35))
        ectx.lineTo(Math.min(width, x), y)
      }
      ectx.lineTo(width, MIST_HEIGHT)
      ectx.closePath()

      const grad = ectx.createLinearGradient(0, MIST_HEIGHT - 38, 0, MIST_HEIGHT)
      grad.addColorStop(0, topColor)
      grad.addColorStop(1, bottomColor)
      ectx.fillStyle = grad
      ectx.fill()
    }

    const drawMistAndPumpkins = t => {
      const edgeCanvas = edgeCanvasRef.current
      if (!enableEdge || !edgeCanvas) return
      const ectx = edgeCanvas.getContext('2d')
      if (!ectx) return

      ectx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ectx.clearRect(0, 0, width, MIST_HEIGHT)

      // 后层薄雾
      drawMistLayer(
        ectx,
        t * 0.012,
        6,
        3.2,
        24,
        'rgba(139, 92, 246, 0.22)',
        'rgba(76, 29, 149, 0.36)'
      )

      // 发光南瓜灯坐落在左右底边（避开正中文字与右下角按钮）
      if (isMobile) {
        drawPumpkin(ectx, width * 0.16, MIST_HEIGHT - 6, 0.85, t, 0.4)
        drawPumpkin(ectx, width * 0.78, MIST_HEIGHT - 6, 0.72, t, 2.2)
      } else {
        drawPumpkin(ectx, width * 0.14, MIST_HEIGHT - 6, 1.12, t, 0.3)
        drawPumpkin(ectx, width * 0.185, MIST_HEIGHT - 5, 0.72, t, 1.9)
        drawPumpkin(ectx, width * 0.83, MIST_HEIGHT - 6, 1.05, t, 3.1)
      }

      // 前层半透紫雾轻拂南瓜底部
      drawMistLayer(
        ectx,
        -t * 0.018 + 1.4,
        4.5,
        4.8,
        14,
        'rgba(196, 181, 253, 0.18)',
        'rgba(88, 28, 135, 0.34)'
      )
    }

    setup()

    const render = now => {
      if (document.hidden || reducedMotionQuery.matches) {
        rafId = null
        return
      }
      const dt = Math.min(Math.max((now - lastTime) / 16.667, 0.2), 2.5)
      lastTime = now
      mistPhase += dt

      ctx.clearRect(0, 0, width, height)

      // 1. 幽紫/南瓜橙呼吸萤火
      for (let i = 0; i < wisps.length; i++) {
        const w = wisps[i]
        w.phase += w.freq * dt
        w.x += (w.vx + Math.sin(w.phase) * 0.2) * dt
        w.y += (w.vy + Math.cos(w.phase * 0.8) * 0.12) * dt

        if (w.x < -12) w.x = width + 10
        if (w.x > width + 12) w.x = -10
        if (w.y < -12) {
          w.y = height + 10
          w.x = Math.random() * width
        }

        const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(w.phase * 1.6))
        const alpha = w.alpha * pulse

        ctx.beginPath()
        ctx.arc(w.x, w.y, w.r * 3, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${w.rgb}, ${(alpha * 0.16).toFixed(3)})`
        ctx.fill()

        ctx.beginPath()
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${w.rgb}, ${alpha.toFixed(3)})`
        ctx.fill()
      }

      // 2. 飘浮万圣节糖果与玉米糖
      for (let i = 0; i < candies.length; i++) {
        const c = candies[i]
        c.swayPhase += 0.015 * dt
        c.rot += c.rotSpeed * dt
        c.x += (c.vx + Math.sin(c.swayPhase) * 0.22) * dt
        c.y += c.vy * dt

        if (c.x < -28) c.x = width + 20
        if (c.x > width + 28) c.x = -20
        if (c.y > height + 28) {
          candies[i] = createCandy(width, height, false, opacityScale)
          continue
        }
        drawCandy(ctx, c)
      }

      // 3. 夜空滑翔小蝙蝠
      for (let i = 0; i < bats.length; i++) {
        const b = bats[i]
        b.wingPhase += 0.17 * dt
        b.bobPhase += 0.03 * dt
        b.x += b.dir * b.speed * dt
        b.y += Math.sin(b.bobPhase) * 0.28 * dt

        if (
          (b.dir === 1 && b.x > width + 70) ||
          (b.dir === -1 && b.x < -70)
        ) {
          bats[i] = createBat(width, height)
          continue
        }
        drawBat(ctx, b)
      }

      if (enableEdge && now - lastEdgeDraw > 48) {
        drawMistAndPumpkins(mistPhase)
        lastEdgeDraw = now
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
        if (enableEdge) {
          drawMistAndPumpkins(mistPhase)
          lastEdgeDraw = performance.now()
        }
      }, 150)
    }
    const onVisibility = () => (document.hidden ? stopLoop() : startLoop())
    const onReducedMotionChange = e => {
      if (e.matches) {
        stopLoop()
        ctx.clearRect(0, 0, width, height)
        const edgeCanvas = edgeCanvasRef.current
        if (edgeCanvas) {
          edgeCanvas.getContext('2d')?.clearRect(0, 0, width, MIST_HEIGHT)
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
        ref={bgCanvasRef}
        aria-hidden='true'
        data-festival-canvas='halloween'
        className='fixed inset-0 pointer-events-none select-none'
        style={{ zIndex: 5 }}
      />
      {enableEdge && (
        <canvas
          ref={edgeCanvasRef}
          aria-hidden='true'
          data-festival-edge='halloween'
          className='fixed inset-x-0 bottom-0 pointer-events-none select-none'
          style={{ zIndex: 20 }}
        />
      )}
    </>
  )
}
