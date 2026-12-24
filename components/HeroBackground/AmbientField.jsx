'use client'

import { useEffect, useRef } from 'react'

/**
 * 轻量级 Obsidian 环境光场 + 鼠标柔和尾迹（零 Three.js 依赖）
 * - 使用 CSS 变量驱动鼠标追踪光斑 + 低频 2D 噪点点阵
 * - 切后台自动暂停 RAF，支持 prefers-reduced-motion
 */
export default function AmbientField({ interactive = true }) {
  const containerRef = useRef(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof window === 'undefined') return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches
    if (!interactive || reducedMotion.matches || isCoarsePointer) return

    let targetX = window.innerWidth * 0.5
    let targetY = window.innerHeight * 0.35
    let currentX = targetX
    let currentY = targetY
    let rafId = null
    let active = false

    const tick = () => {
      if (document.hidden) {
        rafId = null
        active = false
        return
      }
      const dx = targetX - currentX
      const dy = targetY - currentY
      currentX += dx * 0.085
      currentY += dy * 0.085

      el.style.setProperty('--mx', `${currentX.toFixed(1)}px`)
      el.style.setProperty('--my', `${currentY.toFixed(1)}px`)

      if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) {
        rafId = requestAnimationFrame(tick)
      } else {
        rafId = null
        active = false
      }
    }

    const onMove = e => {
      targetX = e.clientX
      targetY = e.clientY
      if (!active && !document.hidden) {
        active = true
        rafId = requestAnimationFrame(tick)
      }
    }

    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId)
        rafId = null
        active = false
      }
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVisibility)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [interactive])

  return (
    <div
      ref={containerRef}
      aria-hidden='true'
      className='obsidian-ambient-field fixed inset-0 z-0 overflow-hidden pointer-events-none select-none'
    >
      {/* 静态极淡点阵纹理（纯 CSS，零 GPU 开销） */}
      <div className='obsidian-dot-grid absolute inset-0' />
      {/* 顶部柔和冷雾蓝环境光 */}
      <div className='obsidian-orb obsidian-orb-top' />
      {/* 右下角琥珀暖光 */}
      <div className='obsidian-orb obsidian-orb-amber' />
      {/* 鼠标跟随双色微光 */}
      <div className='obsidian-cursor-glow' />
    </div>
  )
}
