import { useGlobal } from '@/lib/global'
import dynamic from 'next/dynamic'
import { useState } from 'react'

const NotionPage = dynamic(() => import('@/components/NotionPage'))

const Announcement = ({ notice }) => {
  const { locale } = useGlobal()
  const [expanded, setExpanded] = useState(false)
  if (!notice || Object.keys(notice).length === 0) {
    return <></>
  }
  return (
    <div className='w-full px-0'>
      <div className='ios-glass mb-4 overflow-hidden rounded-2xl px-4 py-3 md:mb-5 md:px-5'>
        <div className='flex items-center justify-between text-xs font-medium text-amber-300/90'>
          <div className='flex items-center gap-2'>
            <i className='fas fa-bullhorn text-[11px]' />
            <span>{locale.COMMON.ANNOUNCEMENT}</span>
          </div>
        </div>
        {notice && (
          <>
            <div
              id='announcement-content'
              className={`relative mt-1 transition-[max-height] duration-300 md:max-h-none ${
                expanded ? 'max-h-[60vh] overflow-auto' : 'max-h-20 overflow-hidden'
              }`}
            >
              <NotionPage post={notice} className='text-center text-slate-200' />
              {!expanded && (
                <div className='pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#12141b]/90 to-transparent md:hidden' />
              )}
            </div>
            <button
              type='button'
              aria-expanded={expanded}
              aria-controls='announcement-content'
              onClick={() => setExpanded(value => !value)}
              className='mx-auto mt-1 flex min-h-9 items-center gap-1.5 rounded-full px-4 text-xs font-medium text-amber-200/90 transition-colors hover:bg-white/10 md:hidden'
            >
              {expanded ? '收起公告' : '展开公告'}
              <i
                aria-hidden='true'
                className={`fas fa-chevron-down text-[10px] transition-transform ${
                  expanded ? 'rotate-180' : ''
                }`}
              />
            </button>
          </>
        )}
      </div>
    </div>
  )
}
export default Announcement
