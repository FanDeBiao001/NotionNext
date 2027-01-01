'use client'

import { useEffect, useRef } from 'react'

/**
 * 顶部 2px 琥珀光感阅读进度细线（GPU scaleX 零重排，移动端/桌面端通用）
 */
export default function TopReadingProgress() {
  const barRef = useRef(null)

  useEffect(() => {
    let rafId = null

    const update = () => {
      rafId = null
      const bar = barRef.current
      if (!bar) return
      const target = document.getElementById('article-wrapper') || document.documentElement
      const total = Math.max(1, target.scrollHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / total))
      bar.style.transform = `scaleX(${progress.toFixed(4)})`
    }

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      aria-hidden='true'
      className='pointer-events-none fixed inset-x-0 top-0 z-40 h-[2px] bg-transparent'
    >
      <div
        ref={barRef}
        className='h-full w-full origin-left will-change-transform'
        style={{
          transform: 'scaleX(0)',
          background:
            'linear-gradient(90deg, rgba(var(--obs-top-glow-rgb, 245, 183, 73), 0.92), var(--obs-accent, #f5b749), rgba(255, 255, 255, 0.88))',
          boxShadow: '0 0 10px rgba(var(--obs-top-glow-rgb, 245, 183, 73), 0.7)'
        }}
      />
    </div>
  )
}
