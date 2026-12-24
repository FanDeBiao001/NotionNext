import SmartLink from '@/components/SmartLink'
import { useState } from 'react'

/**
 * Linkeo 风格滚轮翻转文字
 */
function RollingLabel({ text }) {
  const chars = Array.from(String(text || ''))
  return (
    <span className='nav-roll' aria-label={text}>
      {chars.map((ch, idx) => (
        <span
          key={`${ch}-${idx}`}
          className='nav-letter'
          style={{ '--i': idx }}
          aria-hidden='true'
        >
          <span>{ch === ' ' ? '\u00A0' : ch}</span>
          <span>{ch === ' ' ? '\u00A0' : ch}</span>
        </span>
      ))}
    </span>
  )
}

/**
 * 顶部导航菜单项（支持 iOS 毛玻璃二级下拉与滚轮翻转字效）
 */
export const MenuItemDrop = ({ link }) => {
  const [show, changeShow] = useState(false)
  const hasSubMenu = link?.subMenus?.length > 0

  if (!link || !link.show) {
    return null
  }

  return (
    <div
      className='relative'
      onMouseEnter={() => changeShow(true)}
      onMouseLeave={() => changeShow(false)}
    >
      {!hasSubMenu && (
        <SmartLink
          href={link?.href}
          target={link?.target}
          className='group inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium text-slate-200/90 no-underline transition-colors duration-200 hover:bg-white/[0.08] hover:text-white'
        >
          {link?.icon && (
            <i className={`${link?.icon} text-xs opacity-75 group-hover:text-amber-300 transition-colors`} />
          )}
          <RollingLabel text={link?.name} />
        </SmartLink>
      )}

      {hasSubMenu && (
        <div className='group relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium text-slate-200/90 no-underline transition-colors duration-200 hover:bg-white/[0.08] hover:text-white'>
          {link?.icon && (
            <i className={`${link?.icon} text-xs opacity-75 group-hover:text-amber-300 transition-colors`} />
          )}
          <RollingLabel text={link?.name} />
          <i
            className={`ml-0.5 fa fa-angle-down text-xs opacity-70 transition-transform duration-300 ${
              show ? 'rotate-180 text-amber-300' : 'rotate-0'
            }`}
          />
          {show && (
            <div className='absolute -bottom-3 left-0 z-30 h-3 w-full bg-transparent' />
          )}
        </div>
      )}

      {/* iOS 暗色毛玻璃二级菜单 */}
      {hasSubMenu && (
        <ul
          className={`ios-glass absolute left-1/2 z-40 mt-2 min-w-[150px] -translate-x-1/2 overflow-hidden rounded-2xl p-1.5 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            show
              ? 'visible translate-y-0 opacity-100 pointer-events-auto'
              : 'invisible -translate-y-1.5 opacity-0 pointer-events-none'
          }`}
        >
          {link.subMenus.map((sLink, index) => (
            <li key={index}>
              <SmartLink
                href={sLink.href}
                target={link?.target}
                className='flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-200 transition-colors duration-150 hover:bg-white/10 hover:text-amber-300'
              >
                {sLink?.icon && (
                  <i className={`${sLink.icon} w-4 text-center text-xs opacity-80`} />
                )}
                <span className='whitespace-nowrap font-normal'>
                  {sLink.title}
                </span>
              </SmartLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
