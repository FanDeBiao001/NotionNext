'use client'

import { useEffect, useRef } from 'react'

function createLantern(width, height, randomY, opacityScale) {
  // 0 = 远景极小，1 = 近景中等
  const depth = 0.35 + Math.random() * 0.65
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : height + 26 + Math.random() * 80,
    w: 7 + depth * 6.5,
    h: 10 + depth * 8.5,
    vy: 0.14 + depth * 0.22,
    swayAmp: 0.1 + Math.random() * 0.2,
    swayFreq: 0.006 + Math.random() * 0.008,
    phase: Math.random() * Math.PI * 2,
    flickerPhase: Math.random() * Math.PI * 2,
    alpha: (0.32 + depth * 0.42) * opacityScale
  }
}

function createOsmanthus(width, height, opacityScale) {
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    r: 0.7 + Math.random() * 1.1,
    vx: 0.08 + Math.random() * 0.16,
    vy: 0.1 + Math.random() * 0.18,
    phase: Math.random() * Math.PI * 2,
    alpha: (0.18 + Math.random() * 0.28) * opacityScale
  }
}

/**
 * 中秋孔明灯（微缩远近景深暖光孔明灯缓升 + 极淡桂花金尘）
 */
export default function MidAutumnLanterns({
  isArticlePage = false,
  paused = false
}) {
  const canvasRef = useRef(null)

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
    let rafId = null
    let lastTime = performance.now()
    const opacityScale = isArticlePage ? 0.56 : 1
    let lanterns = []
    let dust = []

    const setup = (preserveState = false) => {
      const prevWidth = width
      const prevHeight = height
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      if (
        preserveState &&
        prevWidth === width &&
        Math.abs(prevHeight - height) < 120 &&
        lanterns.length > 0
      ) {
        return
      }

      const lanternCount = isArticlePage ? 3 : width < 768 ? 5 : 8
      const dustCount = isArticlePage ? 10 : width < 768 ? 14 : 24

      lanterns = Array.from({ length: lanternCount }, () =>
        createLantern(width, height, true, opacityScale)
      )
      dust = Array.from({ length: dustCount }, () =>
        createOsmanthus(width, height, opacityScale)
      )
    }

    const drawLantern = l => {
      const flicker = 0.88 + 0.12 * Math.sin(l.flickerPhase)
      const a = l.alpha * flicker
      const halfTop = l.w * 0.52
      const halfBot = l.w * 0.34
      const halfH = l.h * 0.5

      ctx.save()
      ctx.translate(l.x, l.y)
      ctx.rotate(Math.sin(l.phase) * 0.06)

      // 柔暖光晕
      const glow = ctx.createRadialGradient(0, 2, 1, 0, 2, l.h * 1.9)
      glow.addColorStop(0, `rgba(253, 224, 130, ${(a * 0.38).toFixed(3)})`)
      glow.addColorStop(0.5, `rgba(245, 158, 11, ${(a * 0.14).toFixed(3)})`)
      glow.addColorStop(1, 'rgba(245, 158, 11, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(0, 2, l.h * 1.9, 0, Math.PI * 2)
      ctx.fill()

      // 灯笼梯形灯身
      ctx.beginPath()
      ctx.moveTo(-halfTop, -halfH)
      ctx.quadraticCurveTo(0, -halfH - 2.2, halfTop, -halfH)
      ctx.lineTo(halfBot, halfH)
      ctx.lineTo(-halfBot, halfH)
      ctx.closePath()

      const bodyGrad = ctx.createLinearGradient(0, -halfH, 0, halfH)
      bodyGrad.addColorStop(0, `rgba(217, 119, 6, ${(a * 0.85).toFixed(3)})`)
      bodyGrad.addColorStop(0.65, `rgba(251, 191, 36, ${(a * 0.92).toFixed(3)})`)
      bodyGrad.addColorStop(1, `rgba(254, 243, 199, ${a.toFixed(3)})`)
      ctx.fillStyle = bodyGrad
      ctx.fill()

      // 底部微弱烛芯
      ctx.beginPath()
      ctx.arc(0, halfH - 1, Math.max(1, l.w * 0.14), 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 251, 235, ${a.toFixed(3)})`
      ctx.fill()

      ctx.restore()
    }

    setup()

    const render = now => {
      if (document.hidden || reducedMotionQuery.matches) {
        rafId = null
        return
      }
      const dt = Math.min(Math.max((now - lastTime) / 16.667, 0.2), 2.5)
      lastTime = now

      ctx.clearRect(0, 0, width, height)

      // 桂花微尘
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i]
        d.phase += 0.015 * dt
        d.x += (d.vx + Math.sin(d.phase) * 0.12) * dt
        d.y += d.vy * dt
        if (d.y > height + 8) d.y = -6
        if (d.x > width + 8) d.x = -6

        ctx.beginPath()
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(253, 230, 138, ${d.alpha.toFixed(3)})`
        ctx.fill()
      }

      // 孔明灯
      for (let i = 0; i < lanterns.length; i++) {
        const l = lanterns[i]
        l.phase += l.swayFreq * dt
        l.flickerPhase += 0.07 * dt
        l.y -= l.vy * dt
        l.x += Math.sin(l.phase) * l.swayAmp * dt

        if (l.y < -36) {
          lanterns[i] = createLantern(width, height, false, opacityScale)
          continue
        }
        drawLantern(l)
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
      resizeTimer = window.setTimeout(() => setup(true), 150)
    }
    const onVisibility = () => (document.hidden ? stopLoop() : startLoop())
    const onReducedMotionChange = e => {
      if (e.matches) {
        stopLoop()
        ctx.clearRect(0, 0, width, height)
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
  }, [isArticlePage, paused])

  if (paused) return null

  return (
    <canvas
      ref={canvasRef}
      aria-hidden='true'
      data-festival-canvas='mid-autumn'
      className='fixed inset-0 pointer-events-none select-none'
      style={{ zIndex: 5 }}
    />
  )
}
