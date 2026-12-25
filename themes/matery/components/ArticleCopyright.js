import { useGlobal } from '@/lib/global'
import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import CONFIG from '../config'
import { siteConfig } from '@/lib/config'
import NotByAI from '@/components/NotByAI'
import { resolveArticleCopyrightText } from '@/lib/utils/articleCopyright'

export default function ArticleCopyright({ post }) {
  const router = useRouter()
  const [path, setPath] = useState(siteConfig('LINK') + router.asPath)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setPath(window.location.href)
  }, [router.asPath])

  const { locale } = useGlobal()
  const copyrightText = resolveArticleCopyrightText({
    post,
    locale,
    mode: siteConfig('MATERY_ARTICLE_COPYRIGHT', null, CONFIG)
  })

  if (!copyrightText) {
    return null
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(path)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  return (
    <section className='mt-8'>
      <div className='rounded-2xl border border-white/[0.09] border-l-2 border-l-amber-400/80 bg-white/[0.03] px-5 py-4 text-xs leading-7 text-slate-300'>
        <div className='flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/[0.06]'>
          <span className='font-medium text-slate-200'>
            <i aria-hidden='true' className='fas fa-feather-alt mr-1.5 text-amber-300/90' />
            版权与转载声明
          </span>
          <button
            type='button'
            onClick={() => void handleCopy()}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-medium transition-colors ${
              copied
                ? 'border-emerald-400/40 bg-emerald-400/15 text-emerald-200'
                : 'border-white/10 bg-white/[0.05] text-slate-300 hover:border-amber-300/40 hover:text-amber-200'
            }`}
          >
            <i
              aria-hidden='true'
              className={`fas ${copied ? 'fa-check' : 'fa-link'} text-[10px]`}
            />
            <span>{copied ? '已复制链接' : '复制链接'}</span>
          </button>
        </div>

        <ul className='mt-2.5 space-y-1 text-slate-400'>
          <li>
            <strong className='mr-2 font-medium text-slate-300'>
              {locale.COMMON.AUTHOR}:
            </strong>
            <SmartLink
              href={'/about'}
              className='text-slate-200 transition-colors hover:text-amber-300'
            >
              {siteConfig('AUTHOR')}
            </SmartLink>
          </li>
          <li className='truncate'>
            <strong className='mr-2 font-medium text-slate-300'>
              {locale.COMMON.URL}:
            </strong>
            <a
              className='text-slate-300 transition-colors hover:text-amber-300'
              href={path}
            >
              {path}
            </a>
          </li>
          <li>
            <strong className='mr-2 font-medium text-slate-300'>
              {locale.COMMON.COPYRIGHT}:
            </strong>
            <span>{copyrightText}</span>
          </li>
          {siteConfig('MATERY_ARTICLE_NOT_BY_AI', false, CONFIG) && (
            <li className='pt-1'>
              <NotByAI />
            </li>
          )}
        </ul>
      </div>
    </section>
  )
}
