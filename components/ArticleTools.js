import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { readLibrary, saveReading } from '@/lib/content/reading'

export default function ArticleTools({ post }) {
  const router = useRouter()
  const path = router.asPath?.split(/[?#]/)[0] || `/${post.slug}`
  const [saved, setSaved] = useState(false)
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (post.password) return
    const old = readLibrary().find(item => item.path === path)
    setSaved(Boolean(old?.saved))
    setProgress(old?.progress || 0)
    const entry = { path, title: post.title }
    saveReading(entry)
    let timer
    const persist = () => {
      const root = document.getElementById('notion-article')
      if (!root) return
      const start = root.getBoundingClientRect().top + window.scrollY
      const length = Math.max(1, root.scrollHeight - window.innerHeight)
      saveReading({
        ...entry,
        progress: Math.min(1, Math.max(0, (window.scrollY - start) / length))
      })
    }
    const scroll = () => {
      clearTimeout(timer)
      timer = setTimeout(persist, 400)
    }
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', scroll)
    }
  }, [path, post.title, post.password])

  const resume = () => {
    const root = document.getElementById('notion-article')
    if (root)
      window.scrollTo({
        top:
          root.getBoundingClientRect().top +
          window.scrollY +
          progress * Math.max(1, root.scrollHeight - window.innerHeight),
        behavior: 'smooth'
      })
  }

  return (
    <aside
      aria-label='阅读工具'
      className='mb-7 mt-2 space-y-3 border-y border-white/[0.08] py-3.5 text-xs text-slate-300'
    >
      {!post.password && (
        <div className='flex flex-wrap items-center gap-2.5'>
          <button
            type='button'
            aria-pressed={saved}
            onClick={() => {
              if (saveReading({ path, title: post.title, saved: !saved }))
                setSaved(!saved)
              else setMessage('浏览器无法保存记录，请检查存储设置。')
            }}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-medium transition-all duration-200 ${
              saved
                ? 'border-amber-400/50 bg-amber-400/15 text-amber-200 shadow-[0_0_16px_rgba(245,183,73,0.16)]'
                : 'border-white/12 bg-white/[0.05] text-slate-200 hover:border-amber-300/40 hover:bg-amber-400/10 hover:text-amber-200'
            }`}
          >
            <i
              aria-hidden='true'
              className={`${saved ? 'fas' : 'far'} fa-bookmark text-[11px]`}
            />
            <span>{saved ? '已收藏' : '收藏文章'}</span>
          </button>

          {progress > 0.02 && progress < 0.98 && (
            <button
              type='button'
              onClick={resume}
              className='inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 font-medium text-slate-200 transition-colors hover:border-amber-300/40 hover:bg-amber-400/10 hover:text-amber-200'
            >
              <i aria-hidden='true' className='fas fa-history text-[11px]' />
              <span>继续阅读（{Math.round(progress * 100)}%）</span>
            </button>
          )}

          <Link
            href='/library'
            className='inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-medium text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.08] hover:text-white'
          >
            <i aria-hidden='true' className='fas fa-book-open text-[11px] opacity-80' />
            <span>我的阅读记录</span>
          </Link>

          {message && (
            <span role='status' className='text-rose-300'>
              {message}
            </span>
          )}
        </div>
      )}

      {post.seriesCollection && (
        <details className='rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2'>
          <summary className='cursor-pointer py-1 font-medium text-slate-200 hover:text-amber-200'>
            系列：{post.seriesCollection.name}
          </summary>
          <ol className='mt-2 list-decimal space-y-1.5 pl-5 text-slate-300'>
            {post.seriesCollection.posts.map(item => (
              <li key={item.id}>
                <Link
                  aria-current={item.id === post.id ? 'page' : undefined}
                  className={`transition-colors hover:text-amber-300 ${
                    item.id === post.id ? 'font-semibold text-amber-300' : ''
                  }`}
                  href={`/${item.slug}`}
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ol>
        </details>
      )}

      {post.translations?.length > 0 && (
        <nav aria-label='文章语言' className='flex flex-wrap gap-2'>
          {post.translations.map(item => (
            <Link
              key={item.locale}
              locale={item.locale}
              href={`/${item.slug}`}
              className='rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-slate-300 transition-colors hover:border-amber-300/40 hover:text-amber-200'
            >
              {item.locale}
              {item.pending ? '（译文待更新）' : ''}
            </Link>
          ))}
        </nav>
      )}
    </aside>
  )
}
