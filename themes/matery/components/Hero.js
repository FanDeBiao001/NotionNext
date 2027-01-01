import {
  HeroFestivalBackdrop,
  HeroFestivalEyebrow,
  HeroTitleOrnament
} from '@/components/FestivalAtmosphere/HeroFestivalAccent'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { loadExternalResource } from '@/lib/utils'
import { useEffect, useMemo, useRef } from 'react'
import CONFIG from '../config'

let wrapperTop = 0

/**
 * 首页 Kinetic Hero（Obsidian 编辑风 × Linkeo 磁力字符排斥 + 滚动视差收束 + iOS 毛玻璃胶囊按钮）
 */
const Hero = props => {
  const typedElementRef = useRef(null)
  const typedInstanceRef = useRef(null)
  const contentRef = useRef(null)
  const titleRef = useRef(null)
  const letterRefs = useRef([])
  const { siteInfo, activeFestivalId = null } = props
  const { locale } = useGlobal()

  const titleText = siteConfig('TITLE') || siteInfo?.title || '三环十三少 博客'
  const titleChars = useMemo(() => Array.from(titleText), [titleText])

  const greetingWordsConfig = siteConfig('GREETING_WORDS') || ''
  const GREETING_WORDS_TYPE_SPEED =
    Number(siteConfig('GREETING_WORDS_TYPE_SPEED')) || 140
  const GREETING_WORDS_BACK_SPEED =
    Number(siteConfig('GREETING_WORDS_BACK_SPEED')) || 70

  // Typed.js 副标题
  useEffect(() => {
    let cancelled = false
    updateHeaderHeight()
    loadExternalResource('/js/typed.min.js', 'js')
      .then(() => {
        const element = typedElementRef.current
        if (cancelled || !window.Typed || !element?.isConnected) return

        typedInstanceRef.current?.destroy()
        typedInstanceRef.current = new window.Typed(element, {
          strings: greetingWordsConfig.split(','),
          typeSpeed: GREETING_WORDS_TYPE_SPEED,
          backSpeed: GREETING_WORDS_BACK_SPEED,
          backDelay: 1200,
          loop: true,
          showCursor: true,
          smartBackspace: true
        })
      })
      .catch(error => {
        if (!cancelled) console.warn('[Hero] Typed.js 加载失败', error)
      })

    window.addEventListener('resize', updateHeaderHeight, { passive: true })
    return () => {
      cancelled = true
      typedInstanceRef.current?.destroy()
      typedInstanceRef.current = null
      window.removeEventListener('resize', updateHeaderHeight)
    }
  }, [
    greetingWordsConfig,
    GREETING_WORDS_BACK_SPEED,
    GREETING_WORDS_TYPE_SPEED
  ])

  // Linkeo 风格：滚动视差收束 + 桌面端主标题磁力字符排斥
  useEffect(() => {
    if (typeof window === 'undefined') return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reducedMotion.matches) return

    let scrollRaf = null
    const onScroll = () => {
      if (scrollRaf) return
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = null
        const el = contentRef.current
        if (!el) return
        const y = window.scrollY
        const vh = Math.max(window.innerHeight * 0.72, 420)
        const progress = Math.min(Math.max(y / vh, 0), 1)
        const translateY = progress * -52
        const scale = 1 - progress * 0.06
        const opacity = 1 - progress * 0.92
        el.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`
        el.style.opacity = opacity.toFixed(3)
      })
    }

    window.addEventListener('scroll', onScroll, { passive: true })

    // 桌面端鼠标磁力排斥
    const isCoarse = window.matchMedia('(pointer: coarse)').matches
    const titleEl = titleRef.current
    const onTitleMove = e => {
      if (isCoarse || !titleEl) return
      const radius = 110
      letterRefs.current.forEach(span => {
        if (!span) return
        const rect = span.getBoundingClientRect()
        const cx = rect.left + rect.width * 0.5
        const cy = rect.top + rect.height * 0.5
        const dx = cx - e.clientX
        const dy = cy - e.clientY
        const dist = Math.hypot(dx, dy)
        if (dist < radius && dist > 0.1) {
          const force = (1 - dist / radius) * 14
          const tx = (dx / dist) * force
          const ty = (dy / dist) * force
          span.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`
          span.style.color = 'var(--obs-accent)'
          span.style.webkitTextFillColor = 'var(--obs-accent)'
        } else {
          span.style.transform = 'translate3d(0, 0, 0)'
          span.style.color = ''
          span.style.webkitTextFillColor = ''
        }
      })
    }

    const onTitleLeave = () => {
      letterRefs.current.forEach(span => {
        if (!span) return
        span.style.transform = 'translate3d(0, 0, 0)'
        span.style.color = ''
        span.style.webkitTextFillColor = ''
      })
    }

    if (titleEl && !isCoarse) {
      titleEl.addEventListener('pointermove', onTitleMove, { passive: true })
      titleEl.addEventListener('pointerleave', onTitleLeave)
    }

    return () => {
      window.removeEventListener('scroll', onScroll)
      if (scrollRaf) cancelAnimationFrame(scrollRaf)
      if (titleEl && !isCoarse) {
        titleEl.removeEventListener('pointermove', onTitleMove)
        titleEl.removeEventListener('pointerleave', onTitleLeave)
      }
    }
  }, [titleChars])

  function updateHeaderHeight() {
    requestAnimationFrame(() => {
      const wrapperElement = document.getElementById('wrapper')
      wrapperTop = wrapperElement?.offsetTop || 0
    })
  }

  return (
    <header
      id='header'
      className='relative z-10 flex h-[74svh] min-h-[29rem] w-full items-center justify-center px-5 pt-16 md:h-[84svh] md:min-h-[36rem]'
    >
      <div
        ref={contentRef}
        className='mx-auto flex max-w-4xl flex-col items-center text-center will-change-transform'
      >
        {/* 节日微标（仅在命中节日时柔和呈现） */}
        <HeroFestivalEyebrow festivalId={activeFestivalId} />

        {/* 展示级主标题（节日流光动效 + 专属背光饰件 + 桌面端磁力排斥；首屏无 opacity:0 闪烁） */}
        <div className='relative inline-flex items-center justify-center'>
          <HeroFestivalBackdrop festivalId={activeFestivalId} />
          <HeroTitleOrnament festivalId={activeFestivalId} />
          <h1
            ref={titleRef}
            className={`hero-festival-title ${
              activeFestivalId ? `hero-festival-title-${activeFestivalId}` : ''
            } font-display relative cursor-default select-none text-4xl font-extrabold leading-[1.22] text-white sm:text-5xl md:text-7xl`}
          >
            {titleChars.map((ch, i) => (
              <span
                key={`${ch}-${i}`}
                ref={el => {
                  letterRefs.current[i] = el
                }}
                style={{ '--char-i': i }}
                className='hero-letter'
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            ))}
            {activeFestivalId === 'coder-day' && (
              <span
                aria-hidden='true'
                className='hero-coder-cursor ml-1 inline-block align-baseline text-emerald-400'
              >
                _
              </span>
            )}
          </h1>
        </div>

        {/* 站点欢迎语 */}
        <div className='mt-5 flex min-h-[2.25rem] items-center justify-center text-base font-normal text-slate-300/90 md:mt-6 md:text-lg'>
          <span ref={typedElementRef} />
        </div>

        {/* 行动胶囊按钮 */}
        <div className='mt-9 flex flex-wrap items-center justify-center gap-3 md:mt-11'>
          <button
            type='button'
            onClick={() => {
              window.scrollTo({
                top: Math.max(wrapperTop - 72, 0),
                behavior: 'smooth'
              })
            }}
            className='group ios-glass-pill inline-flex min-h-12 cursor-pointer items-center gap-3 rounded-full px-7 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-300/45 hover:bg-amber-400/15 hover:text-amber-200 active:scale-[0.97]'
          >
            <span>
              {siteConfig('MATERY_SHOW_START_READING', null, CONFIG)
                ? locale.COMMON.START_READING
                : '开始阅读'}
            </span>
            <i
              className='fas fa-arrow-down text-xs transition-transform duration-300 group-hover:translate-y-0.5'
              style={{ color: 'var(--obs-accent)' }}
            />
          </button>
        </div>
      </div>
    </header>
  )
}

export default Hero
