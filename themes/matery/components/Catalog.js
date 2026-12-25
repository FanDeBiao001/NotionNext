import { useGlobal } from '@/lib/global'
import throttle from 'lodash.throttle'
import { uuidToId } from 'notion-utils'
import { useCallback, useEffect, useRef, useState } from 'react'
import Progress from './Progress'

/**
 * Obsidian 风格右侧目录导航（纤细琥珀进度条 + 左侧竖线高亮，无刺眼绿色下划线）
 */
const Catalog = ({ toc }) => {
  const { locale } = useGlobal()
  const tRef = useRef(null)
  const tocIds = []

  const [activeSection, setActiveSection] = useState(null)
  const throttleMs = 150

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const actionSectionScrollSpy = useCallback(
    throttle(() => {
      const sections = document.getElementsByClassName('notion-h')
      let prevBBox = null
      let currentSectionId = null
      for (let i = 0; i < sections.length; ++i) {
        const section = sections[i]
        if (!section || !(section instanceof Element)) continue
        if (!currentSectionId) {
          currentSectionId = section.getAttribute('data-id')
        }
        const bbox = section.getBoundingClientRect()
        const prevHeight = prevBBox ? bbox.top - prevBBox.bottom : 0
        const offset = Math.max(150, prevHeight / 4)
        if (bbox.top - offset < 0) {
          currentSectionId = section.getAttribute('data-id')
          prevBBox = bbox
          continue
        }
        break
      }
      if (currentSectionId) {
        setActiveSection(currentSectionId)
        const index = tocIds.indexOf(currentSectionId)
        if (index >= 0) {
          tRef?.current?.scrollTo({
            top: Math.max(0, 32 * index - 80),
            behavior: 'smooth'
          })
        }
      }
    }, throttleMs),
    []
  )

  useEffect(() => {
    window.addEventListener('scroll', actionSectionScrollSpy, { passive: true })
    actionSectionScrollSpy()
    return () => {
      window.removeEventListener('scroll', actionSectionScrollSpy)
    }
  }, [actionSectionScrollSpy])

  if (!toc || toc.length < 1) {
    return <></>
  }

  return (
    <div className='px-1'>
      <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300'>
        <i className='fas fa-stream text-[11px] text-amber-300/90' />
        <span>{locale.COMMON.TABLE_OF_CONTENTS}</span>
      </div>

      <div className='py-3'>
        <Progress />
      </div>

      <div
        className='max-h-40 overflow-y-auto overscroll-none pr-1 lg:max-h-[56vh] scroll-hidden'
        ref={tRef}
      >
        <nav className='relative space-y-0.5 border-l border-white/[0.08]'>
          {toc.map(tocItem => {
            const id = uuidToId(tocItem.id)
            tocIds.push(id)
            const isActive = activeSection === id
            return (
              <a
                key={id}
                href={`#${id}`}
                title={tocItem.text}
                style={{
                  paddingLeft: `${12 + tocItem.indentLevel * 12}px`
                }}
                className={`-ml-px block truncate rounded-r-lg border-l-2 py-1.5 pr-2 text-xs leading-5 no-underline transition-all duration-200 ${
                  isActive
                    ? 'border-amber-400 bg-amber-400/10 font-medium text-amber-200'
                    : 'border-transparent text-slate-400 hover:border-white/25 hover:bg-white/[0.04] hover:text-slate-100'
                }`}
              >
                {tocItem.text}
              </a>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

export default Catalog
