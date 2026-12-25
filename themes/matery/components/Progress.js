import { useCallback, useEffect, useRef, useState } from 'react'
import { isBrowser } from '@/lib/utils'

/**
 * 纤细琥珀光感阅读进度条
 */
const Progress = ({ targetRef, showPercent = true }) => {
  const currentRef = targetRef?.current || targetRef
  const [percent, changePercent] = useState(0)
  const percentRef = useRef(percent)
  const rafRef = useRef(null)

  useEffect(() => {
    percentRef.current = percent
  }, [percent])

  const updateProgress = useCallback(() => {
    rafRef.current = null
    const target =
      currentRef || (isBrowser && document.getElementById('article-wrapper'))
    if (target) {
      const clientHeight = target.clientHeight
      const scrollY = window.pageYOffset
      const fullHeight = clientHeight - window.innerHeight
      if (!fullHeight || fullHeight <= 0) {
        return
      }
      let per = parseFloat(((scrollY / fullHeight) * 100).toFixed(0))
      if (per > 100) per = 100
      if (per < 0) per = 0
      if (per !== percentRef.current) {
        percentRef.current = per
        changePercent(per)
      }
    }
  }, [currentRef])

  const scrollListener = useCallback(() => {
    if (rafRef.current) return
    rafRef.current = requestAnimationFrame(updateProgress)
  }, [updateProgress])

  useEffect(() => {
    updateProgress()
    document.addEventListener('scroll', scrollListener, { passive: true })
    return () => {
      document.removeEventListener('scroll', scrollListener)
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [scrollListener, updateProgress])

  return (
    <div className='flex items-center gap-2.5'>
      <div className='h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]'>
        <div
          className='h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-300 shadow-[0_0_10px_rgba(245,183,73,0.45)] transition-[width] duration-150 ease-out'
          style={{ width: `${percent}%` }}
        />
      </div>
      {showPercent && (
        <span className='w-9 text-right font-mono text-[11px] font-medium tabular-nums text-amber-300/90'>
          {percent}%
        </span>
      )}
    </div>
  )
}

export default Progress
