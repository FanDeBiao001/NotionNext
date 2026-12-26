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
 * - 整张卡片可点击跳转文章（标签/分类/归档子链接独立可点）
 * - 修复封面底部 1px 子像素白线闪烁（GPU 合成隔离 + 渐变无缝延展）
 * - 封面失效自动降级暗色几何渐变，杜绝灰块
 */
const BlogPostCard = ({
  index = 0,
  post,
  showSummary,
  siteInfo,
  featured = false,
  onCategorySelect,
  onTagSelect,
  activeTag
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
      className={`ios-glass-card spotlight-card group relative h-full w-full cursor-pointer overflow-hidden rounded-3xl text-slate-100 ${
        featured ? 'md:flex md:min-h-[21rem]' : 'flex flex-col'
      }`}
    >
      {/* 整卡可点击覆盖层（z-10），次级链接通过 z-20 独立响应 */}
      <SmartLink href={post?.href} passHref legacyBehavior>
        <a
          aria-label={post.title}
          className='absolute inset-0 z-10 rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300'
        />
      </SmartLink>

      {/* 封面区域 */}
      {showPageCover && (
        <div
          className={`relative flex-none overflow-hidden transform-gpu [backface-visibility:hidden] ${
            featured
              ? 'h-56 w-full md:h-auto md:w-[52%]'
              : 'h-48 w-full sm:h-52'
          }`}
          style={{ background: fallbackBg }}
        >
          {/* 暗色几何纹理兜底 */}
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
            className={`block h-full w-full object-cover transform-gpu [backface-visibility:hidden] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 ${
              coverReady ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* 底部无缝延展渐变遮罩（-bottom-px 彻底消除缩放悬停时底边 1px 白线闪烁） */}
          <div className='pointer-events-none absolute -bottom-px inset-x-0 top-0 bg-gradient-to-t from-[#12141c] via-[#12141c]/35 to-transparent' />

          {/* 左上角精选/分类毛玻璃徽章 */}
          <div className='pointer-events-none absolute left-3.5 top-3.5 z-20 flex items-center gap-2'>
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
            <h2 className='replace font-display pointer-events-none absolute bottom-0 left-0 z-20 w-full break-words p-4 text-lg font-bold leading-snug text-white transition-colors duration-200 group-hover:text-amber-200 md:p-5 md:text-xl'>
              {siteConfig('POST_TITLE_ICON') && (
                <NotionIcon icon={post.pageIcon} />
              )}
              {post.title}
            </h2>
          )}
        </div>
      )}

      {/* 内容信息区 */}
      <div
        className={`relative flex flex-1 flex-col justify-between ${
          featured ? 'p-5 md:p-7' : 'p-4 md:p-5'
        }`}
      >
        <div className='pointer-events-none'>
          {(featured || !showPageCover) && (
            <h2 className='replace font-display mb-3 break-words text-xl font-bold leading-snug text-white transition-colors duration-200 group-hover:text-amber-300 md:text-2xl'>
              {siteConfig('POST_TITLE_ICON') && (
                <NotionIcon icon={post.pageIcon} />
              )}
              {post.title}
            </h2>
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

        <div className='mt-4 border-t border-white/[0.07] pt-3'>
          {/* 元信息行（z-20 保证子链接独立可点击） */}
          <div className='relative z-20 flex items-center justify-between gap-2 text-xs text-slate-400'>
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
                href={`/category/${encodeURIComponent(post.category)}`}
                passHref
                onClick={e => {
                  if (!onCategorySelect) return
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                  e.preventDefault()
                  e.stopPropagation()
                  onCategorySelect(post.category)
                }}
                className='max-w-[45%] truncate transition-colors hover:text-amber-300'
              >
                <i className='far fa-folder mr-1 text-[11px] opacity-80' />
                {post.category}
              </SmartLink>
            )}
          </div>

          {/* 标签行（z-20 保证标签独立可点击；首页支持原位筛选不跳页） */}
          {visibleTags.length > 0 && (
            <div className='relative z-20 mt-2.5 flex flex-wrap items-center gap-1.5'>
              {visibleTags.map(tag => (
                <TagItemMini
                  key={tag.name}
                  tag={tag}
                  selected={Boolean(activeTag && activeTag === tag.name)}
                  onSelect={onTagSelect}
                />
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
