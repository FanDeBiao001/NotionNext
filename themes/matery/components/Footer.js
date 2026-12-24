import { BeiAnGongAn } from '@/components/BeiAnGongAn'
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

  return (
    <footer className='relative z-10 mt-10 w-full flex-shrink-0 border-t border-white/[0.08] bg-[#090a0e]/85 px-6 pt-10 pb-20 md:pb-10 text-center text-sm leading-7 text-slate-400 backdrop-blur-md'>
      <div className='mx-auto flex max-w-5xl flex-col items-center gap-2'>
        <div className='font-display text-base font-bold tracking-tight text-white'>
          {title}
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
