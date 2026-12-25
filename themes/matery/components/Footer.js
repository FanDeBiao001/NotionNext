import { BeiAnGongAn } from '@/components/BeiAnGongAn'
import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'

const Footer = ({ title }) => {
  const d = new Date()
  const currentYear = d.getFullYear()
  const copyrightDate = (function () {
    if (
      Number.isInteger(siteConfig('SINCE')) &&
      siteConfig('SINCE') < currentYear
    ) {
      return siteConfig('SINCE') + '-' + currentYear
    }
    return currentYear
  })()

  const enableRss = siteConfig('ENABLE_RSS')
  const githubUrl = siteConfig('CONTACT_GITHUB')

  return (
    <footer className='relative z-10 mt-10 w-full flex-shrink-0 border-t border-white/[0.08] bg-[#090a0e]/85 px-6 pt-10 pb-20 md:pb-10 text-center text-sm leading-7 text-slate-400 backdrop-blur-md'>
      <div className='mx-auto flex max-w-5xl flex-col items-center gap-3'>
        <div className='font-display text-base font-bold tracking-tight text-white'>
          {title}
        </div>

        {/* 快捷导航与 RSS 订阅胶囊 */}
        <div className='flex flex-wrap items-center justify-center gap-2 text-xs'>
          <SmartLink
            href='/archive'
            className='inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-slate-300 transition-colors hover:border-amber-300/40 hover:text-amber-200'
          >
            <i aria-hidden='true' className='fas fa-archive text-[10px]' />
            <span>文章归档</span>
          </SmartLink>
          <SmartLink
            href='/category'
            className='inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-slate-300 transition-colors hover:border-amber-300/40 hover:text-amber-200'
          >
            <i aria-hidden='true' className='fas fa-folder text-[10px]' />
            <span>分类目录</span>
          </SmartLink>
          <SmartLink
            href='/tag'
            className='inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-slate-300 transition-colors hover:border-amber-300/40 hover:text-amber-200'
          >
            <i aria-hidden='true' className='fas fa-tags text-[10px]' />
            <span>标签云</span>
          </SmartLink>
          {enableRss && (
            <a
              href='/rss/feed.xml'
              target='_blank'
              rel='noreferrer'
              className='inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-amber-200 transition-colors hover:border-amber-300/50 hover:bg-amber-400/20'
            >
              <i aria-hidden='true' className='fas fa-rss text-[10px]' />
              <span>RSS 订阅</span>
            </a>
          )}
          {githubUrl && (
            <a
              href={githubUrl}
              target='_blank'
              rel='noreferrer'
              className='inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-slate-300 transition-colors hover:border-amber-300/40 hover:text-amber-200'
            >
              <i aria-hidden='true' className='fab fa-github text-[11px]' />
              <span>GitHub</span>
            </a>
          )}
        </div>

        <div className='flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-400'>
          <span>
            <i className='fas fa-copyright mr-1' />
            {copyrightDate}{' '}
            <a
              href={siteConfig('LINK')}
              className='font-medium text-slate-200 transition-colors hover:text-amber-300'
            >
              {siteConfig('AUTHOR')}
            </a>
          </span>
          {siteConfig('BEI_AN') && (
            <a
              href={siteConfig('BEI_AN_LINK')}
              className='transition-colors hover:text-amber-300'
            >
              <i className='fas fa-shield-alt mr-1' />
              {siteConfig('BEI_AN')}
            </a>
          )}
          <BeiAnGongAn />
          <span className='hidden busuanzi_container_site_pv'>
            <i className='fas fa-eye mr-1 text-amber-300/80' />
            <span className='busuanzi_value_site_pv' />
          </span>
          <span className='hidden busuanzi_container_site_uv'>
            <i className='fas fa-users mr-1 text-amber-300/80' />
            <span className='busuanzi_value_site_uv' />
          </span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
