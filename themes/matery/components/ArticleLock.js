import { useGlobal } from '@/lib/global'
import { useEffect, useRef } from 'react'

/**
 * 加密文章校验组件（Obsidian iOS 毛玻璃风格）
 */
export const ArticleLock = props => {
  const { validPassword } = props
  const { locale } = useGlobal()
  const submitPassword = () => {
    const p = document.getElementById('password')
    if (!validPassword(p?.value)) {
      const tips = document.getElementById('tips')
      if (tips) {
        tips.innerHTML = ''
        tips.innerHTML = `<div class='text-rose-300 text-xs mt-2'>${locale.COMMON.PASSWORD_ERROR}</div>`
      }
    }
  }

  const passwordInputRef = useRef(null)
  useEffect(() => {
    passwordInputRef.current?.focus()
  }, [])

  return (
    <div
      id='article-wrapper'
      className='flex h-96 w-full items-center justify-center px-4'
    >
      <div className='w-full max-w-md space-y-4 text-center text-slate-200'>
        <div className='font-display text-base font-bold text-white'>
          {locale.COMMON.ARTICLE_LOCK_TIPS}
        </div>
        <div className='flex overflow-hidden rounded-full border border-white/15 bg-[#0c0e14]/75 p-1 focus-within:border-amber-400/60'>
          <input
            id='password'
            type='password'
            onKeyDown={e => {
              if (e.key === 'Enter') {
                submitPassword()
              }
            }}
            ref={passwordInputRef}
            placeholder='请输入访问密码...'
            className='min-w-0 flex-1 bg-transparent px-4 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none'
          />
          <button
            type='button'
            onClick={submitPassword}
            className='inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-2 text-xs font-semibold text-[#121214] transition-all hover:brightness-105'
          >
            <i aria-hidden='true' className='fas fa-key text-[11px]' />
            <span>{locale.COMMON.SUBMIT}</span>
          </button>
        </div>
        <div id='tips' />
      </div>
    </div>
  )
}
