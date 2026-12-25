import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import CONFIG from '../config'

/**
 * 上一篇 / 下一篇 轻量化 Obsidian 毛玻璃切换卡（支持单边存在时正常展示）
 */
export default function ArticleAdjacent({ prev, next }) {
  if (
    (!prev && !next) ||
    !siteConfig('MATERY_ARTICLE_ADJACENT', null, CONFIG)
  ) {
    return null
  }

  return (
    <nav
      aria-label='相邻文章'
      className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2'
    >
      {prev ? (
        <SmartLink
          href={prev.href}
          className='ios-glass-card group flex flex-col justify-between rounded-2xl p-5 text-left no-underline'
        >
          <span className='inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors group-hover:text-amber-300'>
            <i aria-hidden='true' className='fas fa-arrow-left text-[10px]' />
            <span>上一篇</span>
          </span>
          <div className='font-display mt-2 line-clamp-2 text-sm font-bold leading-snug text-slate-100 transition-colors group-hover:text-amber-200 md:text-base'>
            {prev.title}
          </div>
          {(prev.category || prev.publishDay) && (
            <div className='mt-3 text-[11px] text-slate-400'>
              {prev.category || prev.publishDay}
            </div>
          )}
        </SmartLink>
      ) : (
        <div className='hidden sm:block' />
      )}

      {next && (
        <SmartLink
          href={next.href}
          className='ios-glass-card group flex flex-col justify-between rounded-2xl p-5 text-right no-underline'
        >
          <span className='inline-flex items-center justify-end gap-1.5 text-xs font-medium text-slate-400 transition-colors group-hover:text-amber-300'>
            <span>下一篇</span>
            <i aria-hidden='true' className='fas fa-arrow-right text-[10px]' />
          </span>
          <div className='font-display mt-2 line-clamp-2 text-sm font-bold leading-snug text-slate-100 transition-colors group-hover:text-amber-200 md:text-base'>
            {next.title}
          </div>
          {(next.category || next.publishDay) && (
            <div className='mt-3 text-[11px] text-slate-400'>
              {next.category || next.publishDay}
            </div>
          )}
        </SmartLink>
      )}
    </nav>
  )
}
