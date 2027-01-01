'use client'

import { useEffect, useRef } from 'react'

const HEARTH_HEIGHT = 108

// 团圆喜庆暖金、朱砂红、香槟金与冰银配色
const FIREWORK_THEMES = [
  { outer: '251, 191, 36', inner: '254, 240, 138', glow: '245, 158, 11' }, // 鎏金
  { outer: '248, 113, 113', inner: '253, 224, 71', glow: '239, 68, 68' }, // 喜庆朱红金芯
  { outer: '251, 146, 60', inner: '255, 237, 213', glow: '249, 115, 22' }, // 暖橙烟火
  { outer: '251, 207, 232', inner: '253, 224, 130', glow: '244, 114, 182' }, // 玫金礼花
  { outer: '219, 234, 254', inner: '251, 191, 36', glow: '147, 197, 253' } // 银蓝金芯
]

function createWarmBokeh(width, height, opacityScale) {
  return {
    x: Math.random() * width,
    y: height * (0.58 + Math.random() * 0.42),
    r: 10 + Math.random() * 22,
    vy: 0.08 + Math.random() * 0.14,
    phase: Math.random() * Math.PI * 2,
    alpha: (0.035 + Math.random() * 0.05) * opacityScale,
    rgb: Math.random() > 0.35 ? '251, 191, 36' : '248, 113, 113'
  }
}

function createWarmDust(width, height, opacityScale) {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    r: 0.8 + Math.random() * 1.4,
    vy: 0.16 + Math.random() * 0.28,
    phase: Math.random() * Math.PI * 2,
    freq: 0.015 + Math.random() * 0.02,
    alpha: (0.22 + Math.random() * 0.36) * opacityScale,
    rgb: Math.random() > 0.3 ? '253, 224, 130' : '251, 146, 60'
  }
}

function createRocket(width, height, isArticlePage = false) {
  // 从视口底部发射；文章页优先落在左右留白区域，首页覆盖左右及上空
  const band = Math.random()
  let startX
  if (isArticlePage) {
    startX =
      band < 0.5
        ? width * (0.04 + Math.random() * 0.14)
        : width * (0.82 + Math.random() * 0.14)
  } else if (band < 0.42) {
    startX = width * (0.08 + Math.random() * 0.26)
  } else if (band < 0.84) {
    startX = width * (0.66 + Math.random() * 0.26)
  } else {
    startX = width * (0.36 + Math.random() * 0.28)
  }
  const targetY = height * (0.14 + Math.random() * 0.28)
  const travel = height - targetY
  const gravity = 0.13
  // 按运动学公式精确推算初速度，确保平稳抵达目标高度绽放
  const vy = -Math.sqrt(2 * gravity * travel)
  const vx = (Math.random() - 0.5) * (isArticlePage ? 0.9 : 1.6)
  const theme =
    FIREWORK_THEMES[Math.floor(Math.random() * FIREWORK_THEMES.length)]

  return {
    x: startX,
    y: height + 4,
    vx,
    vy,
    gravity,
    targetY,
    trail: [],
    theme
  }
}

function detonateRocket(rocket, isMobile) {
  const { x, y, theme } = rocket
  const outerCount = isMobile ? 28 : 44
  const innerCount = isMobile ? 12 : 18
  const willow = Math.random() > 0.42
  const sparks = []

  // 外层主花瓣 / 垂柳长尾迹
  for (let i = 0; i < outerCount; i++) {
    const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.16
    const speed = (willow ? 2.2 : 1.8) + Math.random() * 2.4
    sparks.push({
      x,
      y,
      trail: [{ x, y }],
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      drag: willow ? 0.968 : 0.962,
      gravity: willow ? 0.052 : 0.036,
      life: 1,
      decay: willow
        ? 0.009 + Math.random() * 0.005
        : 0.012 + Math.random() * 0.006,
      r: 1.1 + Math.random() * 1.1,
      rgb: theme.outer,
      twinkle: Math.random() * Math.PI * 2
    })
  }

  // 内层亮芯花环
  for (let i = 0; i < innerCount; i++) {
    const angle = (Math.PI * 2 * i) / innerCount + Math.random() * 0.2
    const speed = 0.75 + Math.random() * 1.15
    sparks.push({
      x,
      y,
      trail: [{ x, y }],
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      drag: 0.955,
      gravity: 0.028,
      life: 1,
      decay: 0.015 + Math.random() * 0.007,
      r: 1.0 + Math.random() * 0.9,
      rgb: theme.inner,
      twinkle: Math.random() * Math.PI * 2
    })
  }

  const flash = {
    x,
    y,
    r: 16,
    maxR: isMobile ? 76 : 118,
    life: 1,
    rgb: theme.glow
  }

  return { sparks, flash }
}

/**
 * 跨年礼花（底部升空烟花 + 多层垂柳/菊花绽放 + 阖家团圆暖灯火光晕）
 */
export default function NewYearFireworks({
  enableEdge = true,
  isArticlePage = false,
  paused = false
}) {
  const canvasRef = useRef(null)
  const hearthCanvasRef = useRef(null)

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
    let hearthTick = 0
    let lastHearthDraw = 0
    let nextLaunchIn = 180
    let initialSecondPending = !isArticlePage
    const opacityScale = isArticlePage ? 0.78 : 1

    let bokehs = []
    let dust = []
    let rockets = []
    let sparks = []
    let flashes = []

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

      const hearthCanvas = hearthCanvasRef.current
      if (enableEdge && hearthCanvas) {
        hearthCanvas.width = Math.round(width * dpr)
        hearthCanvas.height = Math.round(HEARTH_HEIGHT * dpr)
        hearthCanvas.style.width = `${width}px`
        hearthCanvas.style.height = `${HEARTH_HEIGHT}px`
      }

      if (
        preserveState &&
        prevWidth === width &&
        Math.abs(prevHeight - height) < 120 &&
        dust.length > 0
      ) {
        return
      }

      bokehs = Array.from({ length: isArticlePage ? 7 : isMobile ? 7 : 12 }, () =>
        createWarmBokeh(width, height, opacityScale)
      )
      dust = Array.from({ length: isArticlePage ? 20 : isMobile ? 18 : 30 }, () =>
        createWarmDust(width, height, opacityScale)
      )
    }

    const drawHearthGlow = t => {
      const hearthCanvas = hearthCanvasRef.current
      if (!enableEdge || !hearthCanvas) return
      const hctx = hearthCanvas.getContext('2d')
      if (!hctx) return

      hctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      hctx.clearRect(0, 0, width, HEARTH_HEIGHT)

      // 底部团圆暖光地平线（顶部留足透明缓冲带，确保在 y=0 处完全衰减至 0，绝不出现硬切线）
      const pulse = 0.88 + 0.12 * Math.sin(t * 0.025)
      const grad = hctx.createLinearGradient(0, 0, 0, HEARTH_HEIGHT)
      grad.addColorStop(0, 'rgba(245, 158, 11, 0)')
      grad.addColorStop(0.32, 'rgba(245, 158, 11, 0)')
      grad.addColorStop(0.72, `rgba(220, 68, 55, ${(0.09 * pulse).toFixed(3)})`)
      grad.addColorStop(1, `rgba(251, 191, 36, ${(0.2 * pulse).toFixed(3)})`)
      hctx.fillStyle = grad
      hctx.fillRect(0, 0, width, HEARTH_HEIGHT)

      // 柔和底部灯火光晕点：半径严格小于 HEARTH_HEIGHT，顶部自然消融零截断
      const lanternSpots = isMobile ? 4 : 7
      const spotRadius = isMobile ? 46 : 74
      for (let i = 0; i < lanternSpots; i++) {
        const lx = ((i + 0.5) / lanternSpots) * width
        const spotPulse = 0.72 + 0.28 * Math.sin(t * 0.03 + i * 1.4)
        const rad = hctx.createRadialGradient(
          lx,
          HEARTH_HEIGHT + 8,
          4,
          lx,
          HEARTH_HEIGHT + 8,
          spotRadius
        )
        rad.addColorStop(
          0,
          `rgba(254, 240, 138, ${(0.18 * spotPulse).toFixed(3)})`
        )
        rad.addColorStop(
          0.48,
          `rgba(245, 158, 11, ${(0.09 * spotPulse).toFixed(3)})`
        )
        rad.addColorStop(1, 'rgba(245, 158, 11, 0)')
        hctx.fillStyle = rad
        hctx.beginPath()
        hctx.arc(lx, HEARTH_HEIGHT + 8, spotRadius, Math.PI, Math.PI * 2)
        hctx.fill()
      }
    }

    setup()

    const render = now => {
      if (document.hidden || reducedMotionQuery.matches) {
        rafId = null
        return
      }
      const elapsedMs = Math.min(Math.max(now - lastTime, 4), 42)
      const dt = elapsedMs / 16.667
      lastTime = now
      hearthTick += dt

      ctx.clearRect(0, 0, width, height)

      // 1. 底部柔焦暖灯散景光斑（年夜饭/团圆温暖感）
      for (let i = 0; i < bokehs.length; i++) {
        const b = bokehs[i]
        b.phase += 0.012 * dt
        b.y -= b.vy * dt
        b.x += Math.sin(b.phase) * 0.14 * dt
        if (b.y < height * 0.48) {
          b.y = height + b.r
          b.x = Math.random() * width
        }
        const a = b.alpha * (0.75 + 0.25 * Math.sin(b.phase * 1.3))
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r)
        g.addColorStop(0, `rgba(${b.rgb}, ${a.toFixed(3)})`)
        g.addColorStop(1, `rgba(${b.rgb}, 0)`)
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // 2. 缓升金尘
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i]
        d.phase += d.freq * dt
        d.y -= d.vy * dt
        d.x += Math.sin(d.phase) * 0.16 * dt
        if (d.y < -8) {
          d.y = height + 8
          d.x = Math.random() * width
        }
        const pulse = 0.65 + 0.35 * Math.sin(d.phase * 1.5)
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${d.rgb}, ${(d.alpha * pulse).toFixed(3)})`
        ctx.fill()
      }

      // 3. 底部发射升空烟花 + 高空绽放（文章页降低频率并优先在两侧留白区绽放，不遮正文）
      nextLaunchIn -= elapsedMs
      const maxRockets = isArticlePage ? 1 : 3
      const maxSparks = isArticlePage ? 90 : 180
      if (
        nextLaunchIn <= 0 &&
        rockets.length < maxRockets &&
        sparks.length < maxSparks
      ) {
        rockets.push(createRocket(width, height, isArticlePage))
        if (initialSecondPending) {
          initialSecondPending = false
          nextLaunchIn = 520
        } else {
          nextLaunchIn = isArticlePage
            ? 2400 + Math.random() * 1800
            : 1150 + Math.random() * 1150
        }
      }

      // 升空火箭与尾焰
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.trail.push({ x: r.x, y: r.y })
        if (r.trail.length > 10) r.trail.shift()

        r.x += r.vx * dt
        r.y += r.vy * dt
        r.vy += r.gravity * dt

        for (let t = 1; t < r.trail.length; t++) {
          const ratio = t / r.trail.length
          ctx.beginPath()
          ctx.moveTo(r.trail[t - 1].x, r.trail[t - 1].y)
          ctx.lineTo(r.trail[t].x, r.trail[t].y)
          ctx.strokeStyle = `rgba(253, 224, 130, ${(ratio * 0.72 * opacityScale).toFixed(3)})`
          ctx.lineWidth = Math.max(1, ratio * 2.4)
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 251, 235, ${(0.95 * opacityScale).toFixed(3)})`
        ctx.fill()

        if (r.vy >= -0.6 || r.y <= r.targetY) {
          const { sparks: burstSparks, flash } = detonateRocket(r, isMobile)
          sparks.push(...burstSparks)
          flashes.push(flash)
          rockets.splice(i, 1)
        }
      }

      // 绽放瞬间柔光晕
      for (let i = flashes.length - 1; i >= 0; i--) {
        const fl = flashes[i]
        fl.r += (fl.maxR - fl.r) * 0.14 * dt
        fl.life -= 0.045 * dt
        if (fl.life <= 0) {
          flashes.splice(i, 1)
          continue
        }
        const fg = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, fl.r)
        fg.addColorStop(
          0,
          `rgba(${fl.rgb}, ${(fl.life * 0.24 * opacityScale).toFixed(3)})`
        )
        fg.addColorStop(1, `rgba(${fl.rgb}, 0)`)
        ctx.fillStyle = fg
        ctx.beginPath()
        ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // 多层礼花火花与垂柳尾迹
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.trail.push({ x: s.x, y: s.y })
        if (s.trail.length > 5) s.trail.shift()

        const damp = Math.pow(s.drag, dt)
        s.vx *= damp
        s.vy = s.vy * damp + s.gravity * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
        s.life -= s.decay * dt
        s.twinkle += 0.28 * dt

        if (s.life <= 0) {
          sparks.splice(i, 1)
          continue
        }

        const sparkle = s.life < 0.35 ? 0.55 + 0.45 * Math.sin(s.twinkle) : 1
        const alpha = Math.min(0.86, s.life * 0.92 * sparkle * opacityScale)

        for (let t = 1; t < s.trail.length; t++) {
          const ratio = t / s.trail.length
          ctx.beginPath()
          ctx.moveTo(s.trail[t - 1].x, s.trail[t - 1].y)
          ctx.lineTo(s.trail[t].x, s.trail[t].y)
          ctx.strokeStyle = `rgba(${s.rgb}, ${(alpha * ratio * 0.72).toFixed(3)})`
          ctx.lineWidth = Math.max(0.8, s.r * ratio * 0.9)
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.arc(s.x, s.y, Math.max(0.6, s.r * s.life), 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${s.rgb}, ${alpha.toFixed(3)})`
        ctx.fill()
      }

      if (enableEdge && now - lastHearthDraw > 60) {
        drawHearthGlow(hearthTick)
        lastHearthDraw = now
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
          drawHearthGlow(hearthTick)
          lastHearthDraw = performance.now()
        }
      }, 150)
    }
    const onVisibility = () => (document.hidden ? stopLoop() : startLoop())
    const onReducedMotionChange = e => {
      if (e.matches) {
        stopLoop()
        ctx.clearRect(0, 0, width, height)
        const hearthCanvas = hearthCanvasRef.current
        if (hearthCanvas) {
          hearthCanvas.getContext('2d')?.clearRect(0, 0, width, HEARTH_HEIGHT)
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
        data-festival-canvas='new-year'
        className='fixed inset-0 pointer-events-none select-none'
        style={{ zIndex: 5 }}
      />
      {enableEdge && (
        <canvas
          ref={hearthCanvasRef}
          aria-hidden='true'
          data-festival-edge='new-year'
          className='fixed inset-x-0 bottom-0 pointer-events-none select-none'
          style={{ zIndex: 20 }}
        />
      )}
    </>
  )
}
