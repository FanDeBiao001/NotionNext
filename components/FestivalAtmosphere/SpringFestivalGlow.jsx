'use client'

import { useEffect, useRef } from 'react'

const EDGE_HEIGHT = 28

const EMBER_COLORS = [
  '245, 183, 73', // 鎏金
  '253, 224, 130', // 浅金
  '239, 98, 86', // 淡朱砂
  '251, 146, 60' // 暖灯火
]

function createEmber(width, height, randomY, opacityScale) {
  const r = 0.85 + Math.pow(Math.random(), 1.5) * 1.9
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : height + r + Math.random() * 24,
    r,
    vy: 0.18 + Math.random() * 0.34,
    swayAmp: 0.16 + Math.random() * 0.32,
    swayFreq: 0.008 + Math.random() * 0.015,
    phase: Math.random() * Math.PI * 2,
    alpha: (0.24 + Math.random() * 0.44) * opacityScale,
    rgb: EMBER_COLORS[Math.floor(Math.random() * EMBER_COLORS.length)]
  }
}

/**
 * 春节鎏金（暗黑底色 + 缓升暖金/朱砂灯火星尘 + 底边极淡暖金微光带）
 */
export default function SpringFestivalGlow({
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
    let rafId = null
    let lastTime = performance.now()
    let waveTime = 0
    let lastEdgeDraw = 0
    const opacityScale = isArticlePage ? 0.78 : 1
    let embers = []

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

      const edgeCanvas = edgeCanvasRef.current
      if (enableEdge && edgeCanvas) {
        edgeCanvas.width = Math.round(width * dpr)
        edgeCanvas.height = Math.round(EDGE_HEIGHT * dpr)
        edgeCanvas.style.width = `${width}px`
        edgeCanvas.style.height = `${EDGE_HEIGHT}px`
      }

      if (
        preserveState &&
        prevWidth === width &&
        Math.abs(prevHeight - height) < 120 &&
        embers.length > 0
      ) {
        return
      }

      const base = width < 768 ? 22 : 44
      const count = isArticlePage ? Math.max(18, Math.round(base * 0.65)) : base
      embers = Array.from({ length: count }, () =>
        createEmber(width, height, true, opacityScale)
      )
    }

    const drawEdge = t => {
      const edgeCanvas = edgeCanvasRef.current
      if (!enableEdge || !edgeCanvas) return
      const ectx = edgeCanvas.getContext('2d')
      if (!ectx) return

      ectx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ectx.clearRect(0, 0, width, EDGE_HEIGHT)

      const step = 12
      const pts = []
      for (let x = 0; x <= width + step; x += step) {
        const nx = x / Math.max(width, 1)
        const mask = Math.sin(Math.min(1, Math.max(0, nx)) * Math.PI)
        const h =
          (4.5 +
            Math.sin(nx * Math.PI * 4 + t * 0.015) * 2.2 +
            Math.cos(nx * Math.PI * 9 - t * 0.01) * 1.1) *
          Math.pow(mask, 0.55)
        pts.push([Math.min(width, x), EDGE_HEIGHT - Math.max(0, h)])
      }

      ectx.beginPath()
      ectx.moveTo(0, EDGE_HEIGHT)
      for (let i = 0; i < pts.length; i++) {
        ectx.lineTo(pts[i][0], pts[i][1])
      }
      ectx.lineTo(width, EDGE_HEIGHT)
      ectx.closePath()

      const fillGrad = ectx.createLinearGradient(0, EDGE_HEIGHT - 12, 0, EDGE_HEIGHT)
      fillGrad.addColorStop(0, 'rgba(245, 183, 73, 0.28)')
      fillGrad.addColorStop(0.55, 'rgba(220, 38, 38, 0.22)')
      fillGrad.addColorStop(1, 'rgba(127, 29, 29, 0.26)')
      ectx.fillStyle = fillGrad
      ectx.fill()

      // 顶部极细鎏金光带
      ectx.beginPath()
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) ectx.moveTo(pts[i][0], pts[i][1])
        else ectx.lineTo(pts[i][0], pts[i][1])
      }
      const lineGrad = ectx.createLinearGradient(0, 0, width, 0)
      lineGrad.addColorStop(0, 'rgba(245, 183, 73, 0)')
      lineGrad.addColorStop(0.25, 'rgba(251, 191, 36, 0.55)')
      lineGrad.addColorStop(0.5, 'rgba(254, 240, 138, 0.72)')
      lineGrad.addColorStop(0.75, 'rgba(251, 191, 36, 0.55)')
      lineGrad.addColorStop(1, 'rgba(245, 183, 73, 0)')
      ectx.strokeStyle = lineGrad
      ectx.lineWidth = 1.2
      ectx.stroke()
    }

    setup()

    const render = now => {
      if (document.hidden || reducedMotionQuery.matches) {
        rafId = null
        return
      }
      const dt = Math.min(Math.max((now - lastTime) / 16.667, 0.2), 2.5)
      lastTime = now
      waveTime += dt

      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < embers.length; i++) {
        const e = embers[i]
        e.phase += e.swayFreq * dt
        e.y -= e.vy * dt
        e.x += Math.sin(e.phase) * e.swayAmp * dt

        if (e.y < -12) {
          embers[i] = createEmber(width, height, false, opacityScale)
          continue
        }

        const pulse = 0.65 + 0.35 * Math.sin(e.phase * 1.8)
        const alpha = e.alpha * pulse

        if (e.r > 1.5) {
          ctx.beginPath()
          ctx.arc(e.x, e.y, e.r * 2.5, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${e.rgb}, ${(alpha * 0.16).toFixed(3)})`
          ctx.fill()
        }

        ctx.beginPath()
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${e.rgb}, ${alpha.toFixed(3)})`
        ctx.fill()
      }

      if (enableEdge && now - lastEdgeDraw > 48) {
        drawEdge(waveTime)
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
          drawEdge(waveTime)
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
          edgeCanvas.getContext('2d')?.clearRect(0, 0, width, EDGE_HEIGHT)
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
        data-festival-canvas='spring-festival'
        className='fixed inset-0 pointer-events-none select-none'
        style={{ zIndex: 5 }}
      />
      {enableEdge && (
        <canvas
          ref={edgeCanvasRef}
          aria-hidden='true'
          data-festival-edge='spring-festival'
          className='fixed inset-x-0 bottom-0 pointer-events-none select-none'
          style={{ zIndex: 20 }}
        />
      )}
    </>
  )
}
