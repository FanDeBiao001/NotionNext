import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { useRouter } from 'next/router'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import BlogPostCard from './BlogPostCard'
import BlogPostListEmpty from './BlogPostListEmpty'
import PaginationSimple from './PaginationSimple'
import PostSortTabs, {
  POST_SORT_LATEST,
  sortPostsByPublishDate,
  usePostSort
} from './PostSortTabs'

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect

/**
 * 文章列表分页 Bento 网格
 * - 首页支持原位分类 Tab 切换、卡片分类/标签原位筛选、原位翻页（均不跳页，带 FLIP 位移动画）
 * - 首页第 1 页第一篇以 Featured 横版卡片呈现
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
  const previousTabPositions = useRef(null)
  const { sortMode, changeSortMode } = usePostSort(postListRef)

  const POSTS_PER_PAGE =
    Number(siteConfig('POSTS_PER_PAGE', 12, NOTION_CONFIG)) || 12
  const isRootHome = router.pathname === '/'
  const isHomePostList = isRootHome || router.pathname === '/page/[page]'

  const urlCategory =
    isHomePostList && typeof router.query?.category === 'string'
      ? router.query.category
      : ''
  const urlTag =
    isHomePostList && typeof router.query?.tag === 'string'
      ? router.query.tag
      : ''
  const urlPage = isRootHome
    ? Math.max(1, Number(router.query?.page) || 1)
    : Math.max(1, Number(page) || 1)

  const [activeCategory, setActiveCategory] = useState(urlCategory)
  const [activeTag, setActiveTag] = useState(urlTag)
  const [activePage, setActivePage] = useState(urlPage)

  useEffect(() => {
    if (!router.isReady) return
    setActiveCategory(urlCategory)
    setActiveTag(urlTag)
    setActivePage(urlPage)
  }, [router.isReady, urlCategory, urlTag, urlPage])

  const capturePositions = useCallback(() => {
    const positions = new Map()
    postListRef.current?.querySelectorAll('[data-post-key]').forEach(el => {
      positions.set(el.dataset.postKey, el.getBoundingClientRect())
    })
    previousTabPositions.current = positions
  }, [])

  // 分类/标签/页码切换时的 FLIP 平滑动画
  useIsomorphicLayoutEffect(() => {
    const positions = previousTabPositions.current
    const list = postListRef.current
    previousTabPositions.current = null

    if (
      !positions ||
      !list ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    list.querySelectorAll('[data-post-key]').forEach(element => {
      if (typeof element.animate !== 'function') return
      const previous = positions.get(element.dataset.postKey)
      if (!previous) {
        element.animate(
          [
            { opacity: 0, transform: 'translateY(12px) scale(.98)' },
            { opacity: 1, transform: 'translateY(0) scale(1)' }
          ],
          { duration: 300, easing: 'cubic-bezier(.22, 1, .36, 1)' }
        )
        return
      }

      const current = element.getBoundingClientRect()
      const deltaX = previous.left - current.left
      const deltaY = previous.top - current.top
      if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) return

      element.animate(
        [
          { transform: `translate(${deltaX}px, ${deltaY}px)` },
          { transform: 'translate(0, 0)' }
        ],
        { duration: 380, easing: 'cubic-bezier(.22, 1, .36, 1)' }
      )
    })
  }, [activeCategory, activeTag, activePage])

  const syncHomeQuery = useCallback(
    ({ category, tag, pageNum, scrollToPosts = false }) => {
      const query = { ...router.query }
      if (category) query.category = category
      else delete query.category

      if (tag) query.tag = tag
      else delete query.tag

      if (pageNum && pageNum > 1) query.page = String(pageNum)
      else delete query.page

      const targetPathname =
        router.pathname === '/page/[page]' ? '/' : router.pathname

      void router.replace(
        { pathname: targetPathname, query },
        undefined,
        { shallow: targetPathname === router.pathname, scroll: false }
      )

      if (scrollToPosts && typeof window !== 'undefined') {
        const wrapper = document.getElementById('posts-wrapper')
        if (wrapper) {
          wrapper.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }
    },
    [router]
  )

  const changeCategory = useCallback(
    (nextCategory, scrollToPosts = false) => {
      if (nextCategory === activeCategory && !activeTag && activePage === 1) {
        return
      }
      capturePositions()
      setActiveCategory(nextCategory)
      setActiveTag('')
      setActivePage(1)
      syncHomeQuery({
        category: nextCategory,
        tag: '',
        pageNum: 1,
        scrollToPosts
      })
    },
    [activeCategory, activeTag, activePage, capturePositions, syncHomeQuery]
  )

  const changeTag = useCallback(
    (nextTag, scrollToPosts = false) => {
      const resolved = nextTag === activeTag ? '' : nextTag
      capturePositions()
      setActiveTag(resolved)
      setActivePage(1)
      syncHomeQuery({
        category: activeCategory,
        tag: resolved,
        pageNum: 1,
        scrollToPosts
      })
    },
    [activeCategory, activeTag, capturePositions, syncHomeQuery]
  )

  const changePage = useCallback(
    nextPage => {
      if (nextPage === activePage) return
      capturePositions()
      setActivePage(nextPage)
      syncHomeQuery({
        category: activeCategory,
        tag: activeTag,
        pageNum: nextPage,
        scrollToPosts: true
      })
    },
    [activeCategory, activeTag, activePage, capturePositions, syncHomeQuery]
  )

  const detailedPosts = useMemo(
    () => new Map(posts.map(post => [post.href || post.slug, post])),
    [posts]
  )

  const allHomePool = useMemo(() => {
    const base = allNavPages.length > 0 ? allNavPages : posts
    return base.map(post => ({
      ...post,
      ...(detailedPosts.get(post.href || post.slug) || {})
    }))
  }, [allNavPages, posts, detailedPosts])

  const { displayPosts, totalPage } = useMemo(() => {
    if (!isHomePostList) {
      const total = Math.max(
        1,
        Math.ceil((Number(postCount) || posts.length) / POSTS_PER_PAGE)
      )
      return { displayPosts: posts, totalPage: total }
    }

    const usePool =
      Boolean(activeCategory) ||
      Boolean(activeTag) ||
      sortMode === POST_SORT_LATEST ||
      (isRootHome && activePage > 1)

    if (!usePool) {
      const total = Math.max(
        1,
        Math.ceil((Number(postCount) || posts.length) / POSTS_PER_PAGE)
      )
      return { displayPosts: posts, totalPage: total }
    }

    let pool = allHomePool
    if (activeCategory) {
      pool = pool.filter(post => post?.category === activeCategory)
    }
    if (activeTag) {
      pool = pool.filter(
        post =>
          post?.tags?.includes(activeTag) ||
          post?.tagItems?.some(t => t.name === activeTag)
      )
    }
    if (sortMode === POST_SORT_LATEST) {
      pool = sortPostsByPublishDate(pool)
    }
    const total = Math.max(1, Math.ceil(pool.length / POSTS_PER_PAGE))
    const safePage = Math.min(activePage, total)
    return {
      displayPosts: pool.slice(
        POSTS_PER_PAGE * (safePage - 1),
        POSTS_PER_PAGE * safePage
      ),
      totalPage: total
    }
  }, [
    isHomePostList,
    isRootHome,
    activeCategory,
    activeTag,
    activePage,
    allHomePool,
    sortMode,
    POSTS_PER_PAGE,
    postCount,
    posts
  ])

  const showPagination = totalPage > 1
  const enableFeaturedFirst =
    isHomePostList &&
    activePage === 1 &&
    !activeCategory &&
    !activeTag &&
    displayPosts.length >= 3

  if (
    !displayPosts ||
    displayPosts.length === 0 ||
    (!activeCategory && !activeTag && activePage > totalPage)
  ) {
    return <BlogPostListEmpty />
  }

  return (
    <div id='posts-wrapper' className='w-full scroll-mt-24'>
      {isHomePostList ? (
        <>
          <PostSortTabs value={sortMode} onChange={changeSortMode} />
          {(categoryOptions?.length > 0 || activeTag) && (
            <div
              role='tablist'
              aria-label='分类与标签筛选'
              className='flex flex-wrap items-center gap-2 px-3 pt-2 pb-1'
            >
              <button
                type='button'
                role='tab'
                aria-selected={!activeCategory && !activeTag}
                onClick={() => changeCategory('')}
                className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                  !activeCategory && !activeTag
                    ? 'border-amber-400/55 bg-amber-400/18 text-amber-200 shadow-[0_0_16px_rgba(245,183,73,0.16)]'
                    : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-amber-300/40 hover:bg-amber-400/10 hover:text-amber-200'
                }`}
              >
                全部
              </button>
              {categoryOptions.map(cat => {
                const selected = activeCategory === cat.name
                return (
                  <button
                    key={cat.name}
                    type='button'
                    role='tab'
                    aria-selected={selected}
                    onClick={() => changeCategory(cat.name)}
                    className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                      selected
                        ? 'border-amber-400/55 bg-amber-400/18 text-amber-200 shadow-[0_0_16px_rgba(245,183,73,0.16)]'
                        : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-amber-300/40 hover:bg-amber-400/10 hover:text-amber-200'
                    }`}
                  >
                    <span>{cat.name}</span>
                    {cat.count ? (
                      <span className='ml-1 text-[11px] opacity-65'>
                        {cat.count}
                      </span>
                    ) : null}
                  </button>
                )
              })}

              {activeTag && (
                <button
                  type='button'
                  onClick={() => changeTag('')}
                  className='inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-amber-400/60 bg-amber-400/20 px-3 py-1.5 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-400/30'
                >
                  <i aria-hidden='true' className='fas fa-tag text-[10px]' />
                  <span>{activeTag}</span>
                  <i aria-hidden='true' className='fas fa-times text-[10px] opacity-80' />
                </button>
              )}
            </div>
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
        {displayPosts.map((post, index) => {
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
                activeTag={isHomePostList ? activeTag : ''}
                onCategorySelect={
                  isHomePostList ? cat => changeCategory(cat, true) : undefined
                }
                onTagSelect={
                  isHomePostList ? tag => changeTag(tag, true) : undefined
                }
              />
            </div>
          )
        })}
      </div>

      {showPagination && (
        <PaginationSimple
          page={activePage}
          totalPage={totalPage}
          sortMode={isHomePostList ? sortMode : undefined}
          onPageChange={isRootHome ? changePage : undefined}
        />
      )}
    </div>
  )
}

export default BlogPostListPage
