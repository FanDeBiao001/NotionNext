import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { useRouter } from 'next/router'
import { useRef } from 'react'
import BlogPostCard from './BlogPostCard'
import BlogPostListEmpty from './BlogPostListEmpty'
import PaginationSimple from './PaginationSimple'
import PostSortTabs, {
  POST_SORT_LATEST,
  sortPostsByPublishDate,
  usePostSort
} from './PostSortTabs'

/**
 * 文章列表分页 Bento 网格（首页第一篇以 Featured 横版卡片呈现）
 */
const BlogPostListPage = ({
  page = 1,
  posts = [],
  postCount,
  siteInfo,
  allNavPages = [],
  categoryOptions = []
}) => {
  const { NOTION_CONFIG } = useGlobal()
  const router = useRouter()
  const postListRef = useRef(null)
  const { sortMode, changeSortMode } = usePostSort(postListRef)
  const POSTS_PER_PAGE =
    Number(siteConfig('POSTS_PER_PAGE', 12, NOTION_CONFIG)) || 12
  const currentPage = Number(page) || 1
  const isHomePostList =
    router.pathname === '/' || router.pathname === '/page/[page]'
  const effectivePostCount =
    isHomePostList && sortMode === POST_SORT_LATEST && allNavPages.length > 0
      ? allNavPages.length
      : Number(postCount) || posts.length
  const totalPage = Math.max(1, Math.ceil(effectivePostCount / POSTS_PER_PAGE))
  const showPagination = totalPage > 1
  const detailedPosts = new Map(
    posts.map(post => [post.href || post.slug, post])
  )
  const sortedPosts =
    isHomePostList && sortMode === POST_SORT_LATEST
      ? sortPostsByPublishDate(allNavPages.length > 0 ? allNavPages : posts)
          .slice(POSTS_PER_PAGE * (currentPage - 1), POSTS_PER_PAGE * currentPage)
          .map(post => ({
            ...post,
            ...(detailedPosts.get(post.href || post.slug) || {})
          }))
      : posts

  const enableFeaturedFirst =
    isHomePostList && currentPage === 1 && sortedPosts.length >= 3

  if (!sortedPosts || sortedPosts.length === 0 || currentPage > totalPage) {
    return <BlogPostListEmpty />
  }

  return (
    <div id='posts-wrapper' className='w-full scroll-mt-24'>
      {isHomePostList ? (
        <>
          <PostSortTabs value={sortMode} onChange={changeSortMode} />
          {categoryOptions?.length > 0 && (
            <nav
              aria-label='分类快捷筛选'
              className='flex items-center gap-2 overflow-x-auto px-3 pt-2 pb-1 scroll-hidden'
            >
              <SmartLink
                href='/'
                className='shrink-0 rounded-full border border-amber-400/45 bg-amber-400/15 px-3.5 py-1 text-xs font-medium text-amber-200 transition-colors'
              >
                全部
              </SmartLink>
              {categoryOptions.map(cat => (
                <SmartLink
                  key={cat.name}
                  href={`/category/${encodeURIComponent(cat.name)}`}
                  className='shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-amber-300/40 hover:bg-amber-400/10 hover:text-amber-200'
                >
                  <span>{cat.name}</span>
                  {cat.count ? (
                    <span className='ml-1 text-[11px] opacity-60'>
                      {cat.count}
                    </span>
                  ) : null}
                </SmartLink>
              ))}
            </nav>
          )}
        </>
      ) : (
        <div className='pt-6' />
      )}
      {/* Bento 文章网格 */}
      <div
        ref={postListRef}
        className='grid grid-cols-1 gap-5 px-3 pt-3 pb-10 md:grid-cols-2 md:gap-6 xl:grid-cols-3'
      >
        {sortedPosts.map((post, index) => {
          const postKey = post.id || post.short_id || post.href
          const isFeatured = enableFeaturedFirst && index === 0
          return (
            <div
              key={postKey}
              data-post-key={postKey}
              className={`will-change-transform ${
                isFeatured ? 'md:col-span-2 xl:col-span-3' : ''
              }`}
            >
              <BlogPostCard
                index={index}
                post={post}
                siteInfo={siteInfo}
                featured={isFeatured}
              />
            </div>
          )
        })}
      </div>
      {showPagination && (
        <PaginationSimple
          page={page}
          totalPage={totalPage}
          sortMode={isHomePostList ? sortMode : undefined}
        />
      )}
    </div>
  )
}

export default BlogPostListPage
