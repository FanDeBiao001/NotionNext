import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'

/**
 * 简易翻页插件（iOS 毛玻璃胶囊按钮，支持首页原位翻页不跳页 + SEO 链接兜底）
 */
const PaginationSimple = ({ page, totalPage, sortMode, onPageChange }) => {
  const router = useRouter()
  const currentPage = Number(page) || 1
  const total = Number(totalPage) || 1
  const showPrevious = currentPage > 1
  const showNext = currentPage < total
  if (total <= 1 || (!showPrevious && !showNext)) {
    return null
  }
  const pagePrefix = router.asPath
    .split(/[?#]/)[0]
    .replace(/\/page\/[1-9]\d*/, '')
    .replace(/\/$/, '')
  const query = {}
  if (router.query.s) query.s = router.query.s
  if (sortMode === 'latest') query.sort = 'latest'

  const handleClick = (event, targetPage) => {
    if (!onPageChange) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onPageChange(targetPage)
  }

  return (
    <nav
      aria-label='文章分页'
      className='my-10 grid w-full grid-cols-3 items-center px-3 font-medium text-slate-200 md:px-4'
    >
      <div className='justify-self-start'>
        {showPrevious && (
          <SmartLink
            href={{
              pathname:
                currentPage === 2
                  ? `${pagePrefix}/`
                  : `${pagePrefix}/page/${currentPage - 1}`,
              query,
              hash: 'posts-wrapper'
            }}
            rel='prev'
            aria-label={`上一页，第 ${currentPage - 1} 页`}
            onClick={e => handleClick(e, currentPage - 1)}
            className='ios-glass-pill inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm text-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300/45 hover:text-amber-200 active:scale-[0.97]'
          >
            <i aria-hidden='true' className='fas fa-angle-left text-base' />
            <span className='hidden sm:inline'>上一页</span>
          </SmartLink>
        )}
      </div>

      <div className='justify-self-center text-xs font-medium text-slate-400'>
        {currentPage} / {total}
      </div>

      <div className='justify-self-end'>
        {showNext && (
          <SmartLink
            href={{
              pathname: `${pagePrefix}/page/${currentPage + 1}`,
              query,
              hash: 'posts-wrapper'
            }}
            rel='next'
            aria-label={`下一页，第 ${currentPage + 1} 页`}
            onClick={e => handleClick(e, currentPage + 1)}
            className='ios-glass-pill inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm text-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300/45 hover:text-amber-200 active:scale-[0.97]'
          >
            <span className='hidden sm:inline'>下一页</span>
            <i aria-hidden='true' className='fas fa-angle-right text-base' />
          </SmartLink>
        )}
      </div>
    </nav>
  )
}

export default PaginationSimple
