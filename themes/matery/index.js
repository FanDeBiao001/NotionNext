import Comment from '@/components/Comment'
import { AdSlot } from '@/components/GoogleAdsense'
import replaceSearchResult from '@/components/Mark'
import NotionPage from '@/components/NotionPage'
import ShareBar from '@/components/ShareBar'
import WWAds from '@/components/WWAds'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { isBrowser } from '@/lib/utils'
import dynamic from 'next/dynamic'
import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import Announcement from './components/Announcement'
import ArticleAdjacent from './components/ArticleAdjacent'
import ArticleCopyright from './components/ArticleCopyright'
import { ArticleInfo } from './components/ArticleInfo'
import { ArticleLock } from './components/ArticleLock'
import BlogListBar from './components/BlogListBar'
import BlogPostArchive from './components/BlogPostArchive'
import BlogPostListPage from './components/BlogPostListPage'
import BlogPostListScroll from './components/BlogPostListScroll'
import Card from './components/Card'
import CatalogWrapper from './components/CatalogWrapper'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import JumpToCommentButton from './components/JumpToCommentButton'
import PostHero from './components/PostHero'
import ReadingHome from './components/ReadingHome'
import RightFloatButtons from './components/RightFloatButtons'
import SearchNave from './components/SearchNav'
import TagItemMiddle from './components/TagItemMiddle'
import TopReadingProgress from './components/TopReadingProgress'
import CONFIG from './config'
import { Style } from './style'

import FestivalAtmosphere, {
  isValidFestivalId
} from '@/components/FestivalAtmosphere'

const AlgoliaSearchModal = dynamic(
  () => import('@/components/AlgoliaSearchModal'),
  { ssr: false }
)

const AmbientField = dynamic(
  () => import('@/components/HeroBackground/AmbientField'),
  { ssr: false }
)

const ShimejiPet = dynamic(() => import('@/components/ShimejiPet'), {
  ssr: false
})

const FESTIVAL_PAUSED_STORAGE_KEY = 'notionnext:festival-paused:v1'
const FESTIVAL_SYNC_TTL_MS = 5 * 60 * 1000
let sessionSyncedFestival = null
let sessionFestivalFetchedAt = 0

// 主题全局状态
const ThemeGlobalMatery = createContext()
export const useMateryGlobal = () => useContext(ThemeGlobalMatery)

/**
 * 基础布局
 * 采用左右两侧布局，移动端使用顶部导航栏
 * @param props
 * @returns {JSX.Element}
 * @constructor
 */
const LayoutBase = props => {
  const { children, post, festivalConfig } = props
  const { fullWidth } = useGlobal()
  const router = useRouter()
  const [petReady, setPetReady] = useState(false)
  const [festivalPaused, setFestivalPaused] = useState(false)
  const [serverFestival, setServerFestival] = useState(
    () => sessionSyncedFestival || festivalConfig || null
  )

  const isArticlePage = Boolean(post)

  useEffect(() => {
    if (!sessionSyncedFestival && festivalConfig) {
      setServerFestival(festivalConfig)
    }
  }, [festivalConfig])

  // 首屏渲染稳定后再延迟挂载桌宠与节日氛围，并在空闲时静默同步一次服务端下发配置
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      if (
        window.localStorage.getItem(FESTIVAL_PAUSED_STORAGE_KEY) === 'true'
      ) {
        setFestivalPaused(true)
      }
    } catch {
      // 忽略隐私模式或禁用存储异常
    }

    let cancelled = false
    const onIdle = () => {
      if (cancelled) return
      setPetReady(true)

      if (Date.now() - sessionFestivalFetchedAt >= FESTIVAL_SYNC_TTL_MS) {
        sessionFestivalFetchedAt = Date.now()
        fetch('/api/festival', { credentials: 'same-origin' })
          .then(res => (res.ok ? res.json() : null))
          .then(payload => {
            if (!cancelled && payload?.ok && payload?.festival) {
              sessionSyncedFestival = payload.festival
              setServerFestival(payload.festival)
            }
          })
          .catch(() => {
            // 静态导出或离线时静默保留 SSR 注入配置
          })
      }
    }

    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(onIdle, { timeout: 1200 })
      return () => {
        cancelled = true
        window.cancelIdleCallback(id)
      }
    }
    const timer = window.setTimeout(onIdle, 700)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [])

  const handleToggleFestival = () => {
    setFestivalPaused(prev => {
      const next = !prev
      try {
        window.localStorage.setItem(FESTIVAL_PAUSED_STORAGE_KEY, String(next))
      } catch {
        // 忽略存储不可用异常
      }
      return next
    })
  }

  // 解析最终生效节日：默认完全听从服务端下发，仅在允许预览时支持 ?festival=xxx 临时覆盖
  const previewParam =
    router.isReady && typeof router.query?.festival === 'string'
      ? router.query.festival.trim().toLowerCase()
      : null
  const allowPreview = serverFestival?.allowPreview !== false
  let activeFestivalId = serverFestival?.id || null
  if (allowPreview && previewParam) {
    if (previewParam === 'off' || previewParam === 'none') {
      activeFestivalId = null
    } else if (isValidFestivalId(previewParam)) {
      activeFestivalId = previewParam
    }
  }
  const festivalEdgeEffect = serverFestival?.edgeEffect !== false
  const festivalArticleEdgeEffect = serverFestival?.articleEdgeEffect !== false
  const containerSlot =
    router.route === '/' ? (
      <Announcement {...props} />
    ) : (
      <BlogListBar {...props} />
    )
  const headerSlot =
    siteConfig('MATERY_HOME_BANNER_ENABLE', null, CONFIG) &&
    router.route === '/' ? (
      <Hero {...props} activeFestivalId={activeFestivalId} />
    ) : post && !fullWidth ? (
      <PostHero {...props} />
    ) : null

  const floatRightBottom = post ? <JumpToCommentButton /> : null

  // Algolia搜索框
  const searchModal = useRef(null)

  return (
    <ThemeGlobalMatery.Provider value={{ searchModal }}>
      <div
        id='theme-matery'
        data-festival={activeFestivalId || undefined}
        data-festival-paused={festivalPaused ? 'true' : undefined}
        className={`${siteConfig('FONT_STYLE')} min-h-screen w-full scroll-smooth bg-[#0b0c10] text-[#f4f4f6]`}
      >
        <Style />

        {/* 轻量 Obsidian 环境光场 + 鼠标柔和微光 */}
        <AmbientField interactive={true} />

        {/* 首屏空闲后按服务端下发配置懒加载节日氛围特效 */}
        {petReady && activeFestivalId && (
          <FestivalAtmosphere
            festivalId={activeFestivalId}
            edgeEffect={festivalEdgeEffect}
            articleEdgeEffect={festivalArticleEdgeEffect}
            isArticlePage={isArticlePage}
            paused={festivalPaused}
          />
        )}

        <div className='relative z-10 min-h-screen flex flex-col justify-between w-full'>
          {/* 文章页顶部 2px 琥珀阅读进度条（移动端/桌面端通用） */}
          {post && !fullWidth && <TopReadingProgress />}

          {/* 顶部导航栏 */}
          <Header {...props} />

          {/* 顶部嵌入 */}
          {headerSlot}

          <main
            id='wrapper'
            className={`${headerSlot ? '' : 'pt-20 md:pt-24'} flex-1 w-full pb-12 md:px-6 lg:px-10 xl:px-14 relative`}
          >
            {/* 嵌入区域 */}
            <div
              id='container-slot'
              className={`w-full ${fullWidth ? '' : post ? 'max-w-7xl' : 'max-w-6xl'} px-3 mx-auto lg:flex lg:space-x-4 justify-center relative z-10`}
            >
              {containerSlot}
            </div>

            <div
              id='container-inner'
              className={`w-full min-h-fit ${fullWidth ? '' : post ? 'max-w-7xl' : 'max-w-6xl'} mx-auto lg:flex lg:space-x-4 justify-center relative z-10`}
            >
              {children}
            </div>
          </main>

          {/* 右下角悬浮 */}
          <RightFloatButtons
            {...props}
            floatRightBottom={floatRightBottom}
            festivalId={activeFestivalId}
            festivalPaused={festivalPaused}
            onToggleFestival={handleToggleFestival}
          />

          {/* 全文搜索 */}
          <AlgoliaSearchModal cRef={searchModal} {...props} />

          {/* 页脚 */}
          <Footer title={siteConfig('TITLE')} />
        </div>

        {/* 首屏空闲后再挂载桌宠 */}
        {petReady && <ShimejiPet isArticlePage={Boolean(post)} />}
      </div>
    </ThemeGlobalMatery.Provider>
  )
}

/**
 * 首页
 * 首页就是一个文章列表，但是嵌入了Hero大图和公告
 * @param {*} props
 * @returns
 */
const LayoutIndex = props => {
  if (siteConfig('MATERY_HOME_READING_LAYOUT', null, CONFIG)) {
    return <ReadingHome {...props} />
  }
  return <LayoutPostList {...props} />
}

/**
 * 博客列表
 * @param {*} props
 * @returns
 */
const LayoutPostList = props => {
  return (
    <>
      {siteConfig('POST_LIST_STYLE') === 'page' ? (
        <BlogPostListPage {...props} />
      ) : (
        <BlogPostListScroll {...props} />
      )}
    </>
  )
}

/**
 * 搜搜
 * @param {*} props
 * @returns
 */
const LayoutSearch = props => {
  const { keyword } = props
  const router = useRouter()
  const currentSearch = keyword || router?.query?.s

  useEffect(() => {
    if (currentSearch) {
      replaceSearchResult({
        doms: document.getElementsByClassName('replace'),
        search: keyword,
        target: {
          element: 'span',
          className: 'text-red-500 border-b border-dashed'
        }
      })
    }
  })
  return (
    <>
      {!currentSearch ? (
        <SearchNave {...props} />
      ) : (
        <div>
          {siteConfig('POST_LIST_STYLE') === 'page' ? (
            <BlogPostListPage {...props} />
          ) : (
            <BlogPostListScroll {...props} />
          )}
        </div>
      )}
    </>
  )
}

/**
 * 归档
 * @param {*} props
 * @returns
 */
const LayoutArchive = props => {
  const { archivePosts } = props
  return (
    <div id='inner-wrapper' className='mx-auto w-full max-w-4xl px-3'>
      <div className='ios-glass mt-4 mb-10 rounded-3xl p-6 md:p-10'>
        {Object.keys(archivePosts).map(archiveTitle => (
          <BlogPostArchive
            key={archiveTitle}
            posts={archivePosts[archiveTitle]}
            archiveTitle={archiveTitle}
          />
        ))}
      </div>
    </div>
  )
}

/**
 * 文章详情页
 * @param {*} props
 * @returns
 */
const LayoutSlug = props => {
  const { post, lock, validPassword } = props
  const { fullWidth } = useGlobal()
  const router = useRouter()
  const waiting404 = siteConfig('POST_WAITING_TIME_FOR_404') * 1000
  useEffect(() => {
    // 404
    if (!post) {
      setTimeout(() => {
        if (isBrowser) {
          const article = document.querySelector(
            '#article-wrapper #notion-article'
          )
          if (!article) {
            router.push('/404').then(() => {
              console.warn('找不到页面', router.asPath)
            })
          }
        }
      }, waiting404)
    }
  }, [post])
  return (
    <div
      id='inner-wrapper'
      className={`mx-auto flex w-full items-stretch justify-center gap-6 px-2 sm:px-3 ${
        fullWidth ? '' : 'max-w-7xl'
      }`}
    >
      {/* 主内容区（拓宽阅读栏至 920px，与右侧目录整体居中平衡留白） */}
      <div
        className={`w-full min-w-0 flex-1 ${
          fullWidth ? '' : 'max-w-[920px]'
        }`}
      >
        {/* 文章主体 */}
        <div
          className={`${fullWidth ? '' : '-mt-32'} ios-glass rounded-3xl transition-all duration-300 lg:py-6`}
        >
          {lock && <ArticleLock validPassword={validPassword} />}

          {!lock && post && (
            <div className='overflow-x-auto md:w-full px-4 sm:px-6 lg:px-10'>
              {/* 文章信息 */}
              {post?.type && post?.type === 'Post' && (
                <div className='pt-4 pb-1'>
                  <ArticleInfo post={post} />
                </div>
              )}

              <div className='subpixel-antialiased'>
                <article id='article-wrapper'>
                  {/* Notion文章主体 */}
                  <section className='mx-auto w-full justify-center'>
                    <WWAds orientation='horizontal' />
                    {post && <NotionPage post={post} />}
                    <AdSlot />
                  </section>

                  {/* 分享 */}
                  <ShareBar post={post} compact />

                  {/* 版权说明 */}
                  {post?.type === 'Post' && <ArticleCopyright {...props} />}
                </article>

                <hr className='my-6 border-white/10 border-dashed' />

                {/* 评论互动 */}
                <div>
                  <WWAds orientation='horizontal' />
                  <div className='matery-comment-shell my-6 px-4 md:px-7 py-6'>
                    <Comment frontMatter={post} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 底部文章推荐 */}
        {post?.type === 'Post' && <ArticleAdjacent {...props} />}

        {/* 底部公告 */}
        <Announcement {...props} />
      </div>

      {/* 右侧文章目录 */}
      {!fullWidth && <CatalogWrapper post={post} />}
    </div>
  )
}

/**
 * 404
 * @param {*} props
 * @returns
 */
const Layout404 = props => {
  const router = useRouter()
  useEffect(() => {
    // 延时3秒如果加载失败就返回首页
    setTimeout(() => {
      const article =
        typeof document !== 'undefined' &&
        document.querySelector('#article-wrapper #notion-article')
      if (!article) {
        router.push('/').then(() => {
          // console.log('找不到页面', router.asPath)
        })
      }
    }, 3000)
  })
  return (
    <>
      <div className='text-black w-full h-screen text-center justify-center content-center items-center flex flex-col'>
        <div className='dark:text-gray-200'>
          <h2 className='inline-block border-r-2 border-gray-600 mr-2 px-3 py-2 align-top'>
            404
          </h2>
          <div className='inline-block text-left h-32 leading-10 items-center'>
            <h2 className='m-0 p-0'>页面未找到</h2>
          </div>
        </div>
      </div>
    </>
  )
}

/**
 * 分类列表
 * @param {*} props
 * @returns
 */
const LayoutCategoryIndex = props => {
  const { categoryOptions } = props

  return (
    <div id='inner-wrapper' className='mx-auto w-full max-w-4xl px-3'>
      <div className='ios-glass mt-4 mb-10 rounded-3xl p-6 md:p-10'>
        <h1 className='font-display mb-6 text-center text-2xl font-bold text-white'>
          <i aria-hidden='true' className='fas fa-folder-open mr-2 text-amber-300' />
          全部分类
        </h1>
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3'>
          {categoryOptions?.map(e => (
            <SmartLink
              key={e.name}
              href={`/category/${encodeURIComponent(e.name)}`}
              className='group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm font-medium text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300/45 hover:bg-amber-400/10 hover:text-amber-200'
            >
              <span className='flex items-center gap-2.5 truncate'>
                <i
                  aria-hidden='true'
                  className='fas fa-folder text-amber-300/80 transition-transform group-hover:scale-110'
                />
                <span className='truncate'>{e.name}</span>
              </span>
              <span className='rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-xs text-slate-400 group-hover:text-amber-200'>
                {e.count}
              </span>
            </SmartLink>
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * 标签列表
 * @param {*} props
 * @returns
 */
const LayoutTagIndex = props => {
  const { tagOptions } = props
  const { locale } = useGlobal()
  return (
    <div id='inner-wrapper' className='mx-auto w-full max-w-4xl px-3'>
      <div className='ios-glass mt-4 mb-10 rounded-3xl p-6 md:p-10'>
        <h1 className='font-display mb-6 text-center text-2xl font-bold text-white'>
          <i aria-hidden='true' className='fas fa-tags mr-2 text-amber-300' />
          {locale.COMMON.TAGS}
        </h1>

        <div
          id='tags-list'
          className='flex flex-wrap justify-center gap-1 pb-2'
        >
          {tagOptions.map(tag => (
            <TagItemMiddle key={tag.name} tag={tag} />
          ))}
        </div>
      </div>
    </div>
  )
}

export {
  Layout404,
  LayoutArchive,
  LayoutBase,
  LayoutCategoryIndex,
  LayoutIndex,
  LayoutPostList,
  LayoutSearch,
  LayoutSlug,
  LayoutTagIndex,
  CONFIG as THEME_CONFIG
}
