import LazyImage from '@/components/LazyImage'
import NotionIcon from '@/components/NotionIcon'
import TwikooCommentCount from '@/components/TwikooCommentCount'
import { siteConfig } from '@/lib/config'
import { formatDateFmt } from '@/lib/utils/formatDate'
import SmartLink from '@/components/SmartLink'
import { useCallback, useState } from 'react'
import CONFIG from '../config'
import TagItemMini from './TagItemMini'

const FALLBACK_GRADIENTS = [
  'linear-gradient(135deg, #1b2238 0%, #121520 55%, #2b2114 100%)',
  'linear-gradient(135deg, #1d1b33 0%, #11131b 55%, #162636 100%)',
  'linear-gradient(135deg, #241d16 0%, #121319 58%, #1a2438 100%)',
  'linear-gradient(135deg, #14242b 0%, #101218 55%, #271f2f 100%)'
]

/**
 * 博客列表：Obsidian iOS 毛玻璃 Spotlight 文章卡片
 * - 鼠标追踪聚光边框（Spotlight）
 * - 封面图加载失败自动降级为高级暗色几何渐变，杜绝灰块
 * - 支持首篇 Featured Bento 横版展示
 */
const BlogPostCard = ({
  index = 0,
  post,
  showSummary,
  siteInfo,
  featured = false
}) => {
  const [coverReady, setCoverReady] = useState(false)
  const showPreview =
    siteConfig('MATERY_POST_LIST_PREVIEW', null, CONFIG) && post.blockMap

  const coverSrc = post?.pageCoverThumbnail || siteInfo?.pageCover || ''
  const showPageCover =
    siteConfig('MATERY_POST_LIST_COVER', null, CONFIG) && Boolean(coverSrc)

  const visibleTags = post?.tagItems?.slice(0, featured ? 4 : 2) || []
  const hiddenTagCount = Math.max(
    (post?.tagItems?.length || 0) - visibleTags.length,
    0
  )

  const fallbackBg = FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length]

  const handlePointerMove = useCallback(e => {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty(
      '--spot-x',
      `${(e.clientX - rect.left).toFixed(1)}px`
    )
    e.currentTarget.style.setProperty(
      '--spot-y',
      `${(e.clientY - rect.top).toFixed(1)}px`
    )
  }, [])

  return (
    <article
      onPointerMove={handlePointerMove}
      className={`ios-glass-card spotlight-card group h-full w-full overflow-hidden rounded-3xl text-slate-100 ${
        featured ? 'md:flex md:min-h-[21rem]' : 'flex flex-col'
      }`}
    >
      {/* 封面区域 */}
      {showPageCover && (
        <SmartLink
          href={post?.href}
          passHref
          legacyBehavior
        >
          <a
            className={`relative block flex-none cursor-pointer overflow-hidden ${
              featured
                ? 'h-56 w-full md:h-auto md:w-[52%]'
                : 'h-48 w-full sm:h-52'
            }`}
            style={{ background: fallbackBg }}
          >
            {/* 暗色几何纹理兜底（封面未加载或 Notion 附件失效时依然保持高级质感） */}
            <div
              aria-hidden='true'
              className='pointer-events-none absolute inset-0 opacity-45'
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }}
            />

            <LazyImage
              src={coverSrc}
              alt={post.title}
              onLoad={() => setCoverReady(true)}
              className={`h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 ${
                coverReady ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* 底部渐变遮罩 */}
            <div className='pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0f15]/95 via-[#0d0f15]/30 to-transparent' />

            {/* 左上角精选/分类毛玻璃徽章 */}
            <div className='absolute left-3.5 top-3.5 z-20 flex items-center gap-2'>
              {featured && (
                <span className='inline-flex items-center gap-1 rounded-full bg-amber-400/90 px-2.5 py-0.5 text-[11px] font-semibold text-[#121214] shadow-sm'>
                  <i className='fas fa-sparkles text-[10px]' />
                  精选推荐
                </span>
              )}
              {post.category && (
                <span className='rounded-full border border-white/15 bg-[#0e1017]/65 px-2.5 py-0.5 text-[11px] font-medium text-slate-200 backdrop-blur-md'>
                  {post.category}
                </span>
              )}
            </div>

            {/* 非横版卡片标题叠加在封面底部 */}
            {!featured && (
              <h2 className='replace font-display absolute bottom-0 left-0 z-20 w-full break-words p-4 text-lg font-bold leading-snug text-white transition-colors duration-200 group-hover:text-amber-200 md:p-5 md:text-xl'>
                {siteConfig('POST_TITLE_ICON') && (
                  <NotionIcon icon={post.pageIcon} />
                )}
                {post.title}
              </h2>
            )}
          </a>
        </SmartLink>
      )}

      {/* 内容信息区 */}
      <div
        className={`relative z-10 flex flex-1 flex-col justify-between ${
          featured ? 'p-5 md:p-7' : 'p-4 md:p-5'
        }`}
      >
        <div>
          {(featured || !showPageCover) && (
            <SmartLink href={post?.href} passHref legacyBehavior>
              <a className='block'>
                <h2 className='replace font-display mb-3 break-words text-xl font-bold leading-snug text-white transition-colors duration-200 group-hover:text-amber-300 md:text-2xl'>
                  {siteConfig('POST_TITLE_ICON') && (
                    <NotionIcon icon={post.pageIcon} />
                  )}
                  {post.title}
                </h2>
              </a>
            </SmartLink>
          )}

          {(!showPreview || showSummary) && post.summary && (
            <p
              className={`replace text-sm leading-relaxed text-slate-300/85 ${
                featured ? 'line-clamp-3 md:line-clamp-4' : 'line-clamp-2'
              }`}
            >
              {post.summary}
            </p>
          )}
        </div>

        <div className='mt-4 pt-3 border-t border-white/[0.07]'>
          {/* 元信息行 */}
          <div className='flex items-center justify-between gap-2 text-xs text-slate-400'>
            <div className='flex items-center gap-3'>
              <SmartLink
                href={`/archive#${formatDateFmt(post?.publishDate, 'yyyy-MM')}`}
                passHref
                className='inline-flex items-center whitespace-nowrap transition-colors hover:text-amber-300'
              >
                <i className='far fa-clock mr-1.5 text-[11px] opacity-80' />
                {post.date?.start_date || post.lastEditedDay}
              </SmartLink>
              <TwikooCommentCount
                post={post}
                className='cursor-pointer text-xs transition-colors hover:text-amber-300'
              />
            </div>

            {post.category && (
              <SmartLink
                href={`/category/${post.category}`}
                passHref
                className='max-w-[45%] truncate transition-colors hover:text-amber-300'
              >
                <i className='far fa-folder mr-1 text-[11px] opacity-80' />
                {post.category}
              </SmartLink>
            )}
          </div>

          {/* 标签行 */}
          {visibleTags.length > 0 && (
            <div className='mt-2.5 flex flex-wrap items-center gap-1.5'>
              {visibleTags.map(tag => (
                <TagItemMini key={tag.name} tag={tag} />
              ))}
              {hiddenTagCount > 0 && (
                <span className='inline-flex h-5 items-center rounded-full border border-white/10 bg-white/[0.04] px-2 text-[11px] text-slate-400'>
                  +{hiddenTagCount}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export default BlogPostCard
