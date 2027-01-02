import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'

export default function ProtectedArticle({ post, locale, onUnlock }) {
  const router = useRouter()
  const inputRef = useRef(null)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [checkingSession, setCheckingSession] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const staticExport = process.env.EXPORT === 'true'

  const request = async (value, { silent = false } = {}) => {
    if (silent) {
      setCheckingSession(true)
    } else {
      setSubmitting(true)
      setMessage('')
    }

    try {
      const response = await fetch('/api/article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: post.slug || post.id,
          locale,
          password: value
        })
      })
      const data = await response.json()
      if (!response.ok) {
        if (!silent && value) {
          setMessage(data.message || '密码不正确，请重试。')
          requestAnimationFrame(() => {
            inputRef.current?.focus()
            inputRef.current?.select()
          })
        }
        return
      }
      setPassword('')
      onUnlock(data.post)
    } catch {
      if (!silent) {
        setMessage('网络请求失败，请稍后重试。')
      }
    } finally {
      if (silent) {
        setCheckingSession(false)
      } else {
        setSubmitting(false)
      }
    }
  }

  useEffect(() => {
    if (!staticExport) {
      void request(undefined, { silent: true })
    }
  }, [post.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (staticExport || typeof window === 'undefined') return
    if (!window.matchMedia('(pointer: coarse)').matches) {
      inputRef.current?.focus()
    }
  }, [post.id, staticExport])

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back()
    } else {
      void router.push('/')
    }
  }

  return (
    <div className='mx-auto my-12 flex w-full max-w-xl items-center justify-center px-4 sm:my-20'>
      <section
        aria-labelledby='protected-article-title'
        className='ios-glass relative w-full overflow-hidden rounded-3xl p-7 text-slate-100 sm:p-9'
        style={{
          background:
            'radial-gradient(460px 180px at 50% 0%, rgba(var(--obs-top-glow-rgb, 245, 183, 73), 0.14), transparent 72%), linear-gradient(155deg, rgba(26, 29, 40, 0.84) 0%, rgba(12, 14, 21, 0.92) 100%)',
          border: '1px solid rgba(var(--obs-top-glow-rgb, 255, 255, 255), 0.2)',
          boxShadow:
            '0 24px 64px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
          backdropFilter: 'blur(20px) saturate(165%)',
          WebkitBackdropFilter: 'blur(20px) saturate(165%)'
        }}
      >
        {/* 顶部节日/主题微光装饰细线 */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-x-[12%] top-0 h-[1.5px]'
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(var(--obs-top-glow-rgb, 245, 183, 73), 0.7) 35%, rgba(var(--obs-bottom-glow-rgb, 245, 183, 73), 0.65) 65%, transparent)'
          }}
        />

        {/* 加密状态徽章 + 安全元信息 */}
        <div className='mb-5 flex flex-wrap items-center gap-2'>
          <span
            className='inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium'
            style={{
              color: 'var(--obs-accent, #f5b749)',
              background: 'rgba(var(--obs-top-glow-rgb, 245, 183, 73), 0.12)',
              border: '1px solid rgba(var(--obs-top-glow-rgb, 245, 183, 73), 0.26)'
            }}
          >
            <svg
              aria-hidden='true'
              viewBox='0 0 20 20'
              className='h-3.5 w-3.5'
              fill='currentColor'
            >
              <path
                fillRule='evenodd'
                d='M10 2a4 4 0 00-4 4v2H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-1V6a4 4 0 00-4-4zm2 6V6a2 2 0 10-4 0v2h4z'
                clipRule='evenodd'
              />
            </svg>
            <span>加密文章</span>
          </span>
          {post?.category && (
            <span className='rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-300'>
              {post.category}
            </span>
          )}
          {post?.publishDay && (
            <span className='text-xs text-slate-400'>{post.publishDay}</span>
          )}
        </div>

        {/* 标题与引导文案 */}
        <h1
          id='protected-article-title'
          className='font-display mb-3 text-2xl font-bold leading-snug tracking-tight text-white sm:text-[1.65rem]'
        >
          {post.title}
        </h1>
        <p className='mb-6 text-sm leading-relaxed text-slate-300/90'>
          {staticExport
            ? '当前站点为静态导出，无法验证文章密码。请联系站长访问原文。'
            : '这篇文章已设置访问密码，请输入密码后解锁阅读。'}
        </p>

        {!staticExport && (
          <form
            onSubmit={e => {
              e.preventDefault()
              if (!password.trim() || submitting) return
              void request(password)
            }}
          >
            <label
              htmlFor='article-password'
              className='mb-2 block text-xs font-medium tracking-wide text-slate-300'
            >
              访问密码
            </label>

            <div className='flex flex-col gap-2.5 sm:flex-row sm:items-center'>
              <div className='relative flex min-w-0 flex-1 items-center rounded-2xl border border-white/15 bg-[#090b11]/80 transition-colors focus-within:border-amber-300/60 focus-within:ring-2 focus-within:ring-amber-300/15'>
                <input
                  ref={inputRef}
                  id='article-password'
                  aria-describedby='article-password-error'
                  aria-invalid={Boolean(message)}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete='current-password'
                  placeholder='请输入访问密码…'
                  required
                  maxLength={1024}
                  value={password}
                  onChange={e => {
                    setPassword(e.target.value)
                    if (message) setMessage('')
                  }}
                  className='min-w-0 flex-1 bg-transparent py-3 pl-4 pr-10 text-sm text-white placeholder:text-slate-500 focus:outline-none'
                />
                <button
                  type='button'
                  aria-label={showPassword ? '隐藏密码' : '显示密码'}
                  title={showPassword ? '隐藏密码' : '显示密码'}
                  onClick={() => setShowPassword(prev => !prev)}
                  className='absolute right-2.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-slate-200'
                >
                  {showPassword ? (
                    <svg
                      aria-hidden='true'
                      viewBox='0 0 24 24'
                      className='h-4 w-4'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='1.8'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    >
                      <path d='M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94' />
                      <path d='M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19' />
                      <line x1='1' y1='1' x2='23' y2='23' />
                    </svg>
                  ) : (
                    <svg
                      aria-hidden='true'
                      viewBox='0 0 24 24'
                      className='h-4 w-4'
                      fill='none'
                      stroke='currentColor'
                      strokeWidth='1.8'
                      strokeLinecap='round'
                      strokeLinejoin='round'
                    >
                      <path d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z' />
                      <circle cx='12' cy='12' r='3' />
                    </svg>
                  )}
                </button>
              </div>

              <button
                type='submit'
                disabled={submitting || !password.trim()}
                className='inline-flex min-h-[46px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold text-[#0b0c10] transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50'
                style={{
                  background:
                    'linear-gradient(135deg, var(--obs-accent, #f5b749), #fde68a)',
                  boxShadow:
                    '0 8px 24px rgba(var(--obs-bottom-glow-rgb, 245, 183, 73), 0.28)'
                }}
              >
                {submitting ? (
                  <>
                    <svg
                      aria-hidden='true'
                      viewBox='0 0 24 24'
                      className='h-4 w-4 animate-spin'
                      fill='none'
                    >
                      <circle
                        cx='12'
                        cy='12'
                        r='9'
                        stroke='currentColor'
                        strokeWidth='2.5'
                        strokeOpacity='0.25'
                      />
                      <path
                        d='M21 12a9 9 0 00-9-9'
                        stroke='currentColor'
                        strokeWidth='2.5'
                        strokeLinecap='round'
                      />
                    </svg>
                    <span>验证中…</span>
                  </>
                ) : (
                  <>
                    <svg
                      aria-hidden='true'
                      viewBox='0 0 20 20'
                      className='h-4 w-4'
                      fill='currentColor'
                    >
                      <path
                        fillRule='evenodd'
                        d='M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z'
                        clipRule='evenodd'
                      />
                    </svg>
                    <span>解锁阅读</span>
                  </>
                )}
              </button>
            </div>

            <div
              id='article-password-error'
              role='status'
              className='mt-3 min-h-[1.25rem]'
            >
              {message ? (
                <p className='inline-flex items-center gap-1.5 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-200'>
                  <svg
                    aria-hidden='true'
                    viewBox='0 0 20 20'
                    className='h-3.5 w-3.5 shrink-0 text-rose-300'
                    fill='currentColor'
                  >
                    <path
                      fillRule='evenodd'
                      d='M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z'
                      clipRule='evenodd'
                    />
                  </svg>
                  <span>{message}</span>
                </p>
              ) : checkingSession ? (
                <p className='text-xs text-slate-400'>正在检查访问状态…</p>
              ) : null}
            </div>
          </form>
        )}

        {/* 底部返回出口 */}
        <div className='mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs text-slate-400'>
          <button
            type='button'
            onClick={handleBack}
            className='inline-flex cursor-pointer items-center gap-1.5 text-slate-300/80 transition-colors hover:text-white'
          >
            <svg
              aria-hidden='true'
              viewBox='0 0 20 20'
              className='h-3.5 w-3.5'
              fill='currentColor'
            >
              <path
                fillRule='evenodd'
                d='M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z'
                clipRule='evenodd'
              />
            </svg>
            <span>返回上一页</span>
          </button>
          <SmartLink
            href='/'
            className='inline-flex items-center gap-1 text-slate-300/80 transition-colors hover:text-white'
          >
            <span>回到首页</span>
          </SmartLink>
        </div>
      </section>
    </div>
  )
}
