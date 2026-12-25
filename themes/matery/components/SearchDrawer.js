import Link from 'next/link'
import { useRouter } from 'next/router'
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import {
  clearSearchHistory,
  readSearchHistory,
  saveSearchHistory
} from '@/lib/content/searchHistory'

/**
 * Spotlight 风格即时搜索弹窗（无需跳转页面即可实时过滤文章，支持键盘 ↑↓ Enter 与 ⌘K）
 */
const SearchDrawer = ({ cRef, slot, posts = [] }) => {
  const inputRef = useRef(null)
  const dialogRef = useRef(null)
  const triggerRef = useRef(null)
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [history, setHistory] = useState([])
  const [message, setMessage] = useState('')
  const router = useRouter()

  const publishedPosts = useMemo(
    () =>
      (posts || []).filter(
        post =>
          post?.title &&
          !post.password &&
          (post.status === 'Published' || !post.status) &&
          (post.type === 'Post' || !post.type) &&
          typeof post.slug === 'string' &&
          !/^https?:/i.test(post.slug)
      ),
    [posts]
  )

  const recommended = useMemo(
    () => publishedPosts.slice(0, 3),
    [publishedPosts]
  )

  const trimmedQuery = query.trim()

  const liveResults = useMemo(() => {
    if (!trimmedQuery) return []
    const terms = trimmedQuery.toLowerCase().split(/\s+/).filter(Boolean)
    return publishedPosts
      .filter(post => {
        const haystack = [
          post.title,
          post.summary,
          post.category,
          ...(post.tags || []),
          ...(post.tagItems?.map(t => t.name) || [])
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return terms.every(t => haystack.includes(t))
      })
      .slice(0, 8)
  }, [publishedPosts, trimmedQuery])

  useEffect(() => {
    setActiveIndex(0)
  }, [trimmedQuery])

  useImperativeHandle(cRef, () => ({
    show: () => {
      triggerRef.current = document.activeElement
      setHistory(readSearchHistory())
      setMessage('')
      setIsOpen(true)
    }
  }))

  useEffect(() => {
    if (!isOpen) return
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 50)
    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        return
      }
      if (trimmedQuery && liveResults.length > 0) {
        if (event.key === 'ArrowDown') {
          event.preventDefault()
          setActiveIndex(i => (i + 1) % liveResults.length)
          return
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault()
          setActiveIndex(
            i => (i - 1 + liveResults.length) % liveResults.length
          )
          return
        }
        if (event.key === 'Enter' && document.activeElement === inputRef.current) {
          event.preventDefault()
          const target = liveResults[activeIndex] || liveResults[0]
          if (target) {
            setHistory(saveSearchHistory(trimmedQuery))
            setIsOpen(false)
            void router.push(target.href || `/${target.slug}`)
          }
          return
        }
      }
      if (event.key !== 'Tab') return
      const focusable = Array.from(
        dialogRef.current?.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled])'
        ) || []
      ).filter(el => el.getClientRects().length)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleKeyDown)
      if (triggerRef.current?.isConnected) triggerRef.current.focus()
    }
  }, [isOpen, trimmedQuery, liveResults, activeIndex, router])

  useEffect(() => {
    const closeSearch = () => setIsOpen(false)
    router.events.on('routeChangeComplete', closeSearch)
    return () => router.events.off('routeChangeComplete', closeSearch)
  }, [router.events])

  const openFullSearchPage = term => {
    const clean = (term || trimmedQuery).trim()
    if (!clean) return
    setHistory(saveSearchHistory(clean))
    setIsOpen(false)
    void router.push({ pathname: '/search', query: { s: clean } })
  }

  if (!isOpen) return null

  return (
    <div id='search-drawer-wrapper'>
      <div className='fixed inset-x-0 top-14 z-[90] px-4 md:top-20'>
        <div
          ref={dialogRef}
          role='dialog'
          aria-modal='true'
          aria-label='搜索文章'
          className='ios-glass mx-auto max-h-[calc(100dvh-6rem)] w-full max-w-2xl overflow-y-auto rounded-3xl p-4 text-slate-100 md:p-6'
        >
          {/* 顶部 Spotlight 输入栏 */}
          <div className='flex items-center gap-3 border-b border-white/10 pb-3.5'>
            <i
              aria-hidden='true'
              className='fas fa-search pl-1 text-base text-amber-300/90'
            />
            <input
              ref={inputRef}
              type='search'
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder='即时搜索标题、摘要、分类或标签...'
              aria-label='即时搜索文章'
              className='w-full bg-transparent text-base text-white placeholder:text-slate-400 focus:outline-none'
            />
            {query && (
              <button
                type='button'
                aria-label='清空输入'
                onClick={() => {
                  setQuery('')
                  inputRef.current?.focus()
                }}
                className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white/10 hover:text-white'
              >
                <i aria-hidden='true' className='fas fa-times text-xs' />
              </button>
            )}
            <button
              type='button'
              aria-label='关闭搜索'
              onClick={() => setIsOpen(false)}
              className='hidden shrink-0 rounded-lg border border-white/10 bg-white/[0.05] px-2 py-1 text-[11px] font-medium text-slate-400 transition-colors hover:text-white sm:inline-block'
            >
              ESC
            </button>
          </div>

          {/* 即时搜索结果（输入关键词时直接就地展示，无需跳页） */}
          {trimmedQuery ? (
            <section className='mt-4'>
              <div className='mb-2.5 flex items-center justify-between text-xs text-slate-400'>
                <span>
                  匹配结果（{liveResults.length}）
                </span>
                <button
                  type='button'
                  onClick={() => openFullSearchPage(trimmedQuery)}
                  className='text-amber-300/90 transition-colors hover:text-amber-200 hover:underline'
                >
                  全文深度搜索 →
                </button>
              </div>

              {liveResults.length > 0 ? (
                <ul className='space-y-1.5'>
                  {liveResults.map((post, idx) => {
                    const active = idx === activeIndex
                    return (
                      <li key={post.id || post.slug}>
                        <Link
                          href={post.href || `/${post.slug}`}
                          onClick={() => {
                            setHistory(saveSearchHistory(trimmedQuery))
                            setIsOpen(false)
                          }}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`group flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 transition-all duration-150 ${
                            active
                              ? 'border-amber-400/35 bg-amber-400/10'
                              : 'border-transparent bg-white/[0.03] hover:bg-white/[0.07]'
                          }`}
                        >
                          <div className='min-w-0 flex-1'>
                            <div
                              className={`truncate text-sm font-semibold ${
                                active ? 'text-amber-200' : 'text-slate-100'
                              }`}
                            >
                              {post.title}
                            </div>
                            {post.summary && (
                              <p className='mt-1 line-clamp-1 text-xs text-slate-400'>
                                {post.summary}
                              </p>
                            )}
                          </div>
                          <span className='shrink-0 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[11px] text-slate-300'>
                            {post.category || post.publishDay || '文章'}
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <div className='rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-8 text-center'>
                  <p className='text-sm text-slate-400'>
                    未在标题和摘要中找到「{trimmedQuery}」
                  </p>
                  <button
                    type='button'
                    onClick={() => openFullSearchPage(trimmedQuery)}
                    className='mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-4 py-1.5 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-400/25'
                  >
                    尝试搜索文章正文 →
                  </button>
                </div>
              )}
            </section>
          ) : (
            <>
              {/* 搜索历史（点击直接回填即时过滤，不强制跳页） */}
              {history.length > 0 && (
                <section aria-labelledby='search-history-title' className='mt-5'>
                  <div className='mb-2.5 flex items-center justify-between gap-3'>
                    <h3
                      id='search-history-title'
                      className='text-xs font-medium text-slate-400'
                    >
                      最近搜索
                    </h3>
                    <button
                      type='button'
                      onClick={() => {
                        if (clearSearchHistory()) {
                          setHistory([])
                          setMessage('搜索历史已清空')
                        } else setMessage('无法清空搜索历史，请检查浏览器设置')
                      }}
                      className='text-xs text-slate-400 hover:text-amber-300'
                    >
                      清空
                    </button>
                  </div>
                  <ul className='flex flex-wrap gap-2'>
                    {history.map(term => (
                      <li key={term}>
                        <button
                          type='button'
                          onClick={() => {
                            setQuery(term)
                            inputRef.current?.focus()
                          }}
                          className='max-w-full rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-left text-xs text-slate-300 transition-colors hover:border-amber-300/40 hover:bg-amber-400/10 hover:text-amber-200'
                        >
                          <span className='block max-w-[14rem] truncate'>
                            {term}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <p role='status' className='sr-only'>
                {message}
              </p>

              {/* 最近发布 */}
              {recommended.length > 0 && (
                <section
                  aria-labelledby='search-recommended-title'
                  className='mt-6'
                >
                  <div className='mb-2.5 flex items-baseline justify-between gap-3'>
                    <h3
                      id='search-recommended-title'
                      className='text-xs font-medium text-slate-400'
                    >
                      最近发布
                    </h3>
                    <Link
                      href='/archive'
                      className='text-xs text-slate-400 hover:text-amber-300'
                    >
                      查看全部 →
                    </Link>
                  </div>
                  <ul className='grid gap-2 sm:grid-cols-3'>
                    {recommended.map(post => (
                      <li key={post.id || post.slug}>
                        <Link
                          href={post.href || `/${post.slug}`}
                          onClick={() => setIsOpen(false)}
                          className='group flex h-full min-h-20 flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3.5 transition-all hover:border-amber-300/30 hover:bg-white/[0.07]'
                        >
                          <span className='line-clamp-2 text-xs font-medium leading-5 text-slate-100 group-hover:text-amber-200'>
                            {post.title}
                          </span>
                          <span className='mt-2 truncate text-[11px] text-slate-400'>
                            {post.category || post.publishDay || '文章'}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {slot}
            </>
          )}
        </div>
      </div>
      <div
        id='search-drawer-background'
        aria-hidden='true'
        onClick={() => setIsOpen(false)}
        className='fixed inset-0 z-[80] bg-black/65 backdrop-blur-sm'
      />
    </div>
  )
}

export default SearchDrawer
