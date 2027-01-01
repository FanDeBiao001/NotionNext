'use client'

import { useEffect, useRef } from 'react'

const GLYPHS = ['0', '1', '{', '}', ';', '<', '>', '/', '=', '1', '0', '2', '4']

function createStream(x, height, randomY) {
  const len = 5 + Math.floor(Math.random() * 7)
  return {
    x,
    y: randomY ? Math.random() * height : -len * 18 - Math.random() * 140,
    speed: 0.45 + Math.random() * 0.65,
    len,
    chars: Array.from(
      { length: len },
      () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
    ),
    mutateCounter: Math.floor(Math.random() * 30)
  }
}

/**
 * 1024 程序员节（极低透明度稀疏矩阵微代码雨）
 */
export default function CoderMatrix({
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
    const opacityScale = isArticlePage ? 0.52 : 1
    let streams = []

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
      ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace'
      ctx.textAlign = 'center'

      if (
        preserveState &&
        prevWidth === width &&
        Math.abs(prevHeight - height) < 120 &&
        streams.length > 0
      ) {
        return
      }

      const colGap = width < 768 ? 58 : 48
      const totalCols = Math.floor(width / colGap)
      const activeRatio = isArticlePage ? 0.25 : 0.45
      streams = []
      for (let i = 0; i < totalCols; i++) {
        if (Math.random() < activeRatio) {
          streams.push(
            createStream(i * colGap + colGap * 0.5, height, true)
          )
        }
      }
      if (streams.length === 0) {
        streams.push(createStream(width * 0.2, height, true))
        streams.push(createStream(width * 0.8, height, true))
      }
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
      ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace'
      ctx.textAlign = 'center'

      for (let i = 0; i < streams.length; i++) {
        const s = streams[i]
        s.y += s.speed * dt
        s.mutateCounter += 1
        if (s.mutateCounter % 24 === 0) {
          const idx = Math.floor(Math.random() * s.len)
          s.chars[idx] = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        }

        if (s.y - s.len * 18 > height + 20) {
          streams[i] = createStream(s.x, height, false)
          continue
        }

        for (let k = 0; k < s.len; k++) {
          const cy = s.y - k * 18
          if (cy < -16 || cy > height + 16) continue
          const isHead = k === 0
          const falloff = 1 - k / s.len
          const alpha = (isHead ? 0.36 : 0.06 + falloff * 0.16) * opacityScale
          ctx.fillStyle = isHead
            ? `rgba(167, 243, 208, ${alpha.toFixed(3)})`
            : `rgba(52, 211, 153, ${alpha.toFixed(3)})`
          ctx.fillText(s.chars[k], s.x, cy)
        }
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
      data-festival-canvas='coder-day'
      className='fixed inset-0 pointer-events-none select-none'
      style={{ zIndex: 5 }}
    />
  )
}
