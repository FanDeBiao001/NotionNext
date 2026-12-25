import SideBarDrawer from '@/components/SideBarDrawer'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { useEffect, useRef, useState } from 'react'
import CONFIG from '../config'
import CategoryGroup from './CategoryGroup'
import Logo from './Logo'
import { MenuListTop } from './MenuListTop'
import SearchButton from './SearchButton'
import SearchDrawer from './SearchDrawer'
import SideBar from './SideBar'
import TagGroups from './TagGroups'

/**
 * 顶部悬浮 iOS 毛玻璃胶囊导航（右侧统一对齐菜单与搜索 + Linkeo 方向感知自动隐藏 + ⌘K 唤起搜索）
 */
const Header = props => {
  const { tags, currentTag, categories, currentCategory } = props
  const { locale } = useGlobal()
  const searchDrawer = useRef()
  const showSearchButton = siteConfig('MATERY_MENU_SEARCH', false, CONFIG)
  const router = useRouter()

  const [isOpen, changeShow] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    let deltaAccum = 0
    let rafId = null

    const update = () => {
      rafId = null
      const y = window.scrollY
      const dy = y - lastY
      lastY = y

      setScrolled(y > 28)

      if (y < 48) {
        deltaAccum = 0
        setHidden(false)
        return
      }

      if ((dy > 0 && deltaAccum < 0) || (dy < 0 && deltaAccum > 0)) {
        deltaAccum = 0
      }
      deltaAccum += dy

      if (deltaAccum > 36 && y > 110) {
        setHidden(true)
        deltaAccum = 0
      } else if (deltaAccum < -14) {
        setHidden(false)
        deltaAccum = 0
      }
    }

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update)
    }

    const onPointerMove = e => {
      if (e.clientY <= 38) {
        setHidden(false)
      }
    }

    const onKeyDown = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setHidden(false)
        searchDrawer.current?.show()
      }
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('keydown', onKeyDown)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [router.asPath])

  const toggleMenuOpen = () => changeShow(true)
  const openMenuFromTouch = event => {
    event.preventDefault()
    changeShow(true)
  }
  const toggleMenuClose = () => changeShow(false)

  const searchDrawerSlot = (
    <>
      {categories && (
        <section className='mt-6'>
          <div className='text-xs flex flex-nowrap justify-between font-medium px-1 text-slate-400'>
            <div className='text-slate-300'>
              <i className='mr-2 fas fa-th-list text-amber-300/80' />
              {locale.COMMON.CATEGORY}
            </div>
            <SmartLink
              href={'/category'}
              passHref
              className='mb-2 text-slate-400 hover:text-amber-300 hover:underline cursor-pointer transition-colors'
            >
              {locale.COMMON.MORE} <i className='fas fa-angle-double-right' />
            </SmartLink>
          </div>
          <CategoryGroup
            currentCategory={currentCategory}
            categories={categories}
          />
        </section>
      )}

      {tags && (
        <section className='mt-4'>
          <div className='text-xs py-1.5 px-1 flex flex-nowrap justify-between font-medium text-slate-300'>
            <div className='text-slate-300'>
              <i className='mr-2 fas fa-tag text-amber-300/80' />
              {locale.COMMON.TAGS}
            </div>
            <SmartLink
              href={'/tag'}
              passHref
              className='text-slate-400 hover:text-amber-300 hover:underline cursor-pointer transition-colors'
            >
              {locale.COMMON.MORE} <i className='fas fa-angle-double-right' />
            </SmartLink>
          </div>
          <div className='p-1'>
            <TagGroups tags={tags} currentTag={currentTag} />
          </div>
        </section>
      )}
    </>
  )

  const searchablePosts =
    props.allNavPages?.length > 0
      ? props.allNavPages
      : props.latestPosts || []

  return (
    <div id='top-nav'>
      <SearchDrawer
        cRef={searchDrawer}
        slot={searchDrawerSlot}
        posts={searchablePosts}
      />
      {/* 悬浮 iOS 胶囊顶栏 */}
      <header
        id='sticky-nav'
        data-hidden={hidden && !isOpen ? 'true' : 'false'}
        className={`fixed inset-x-0 top-0 z-30 px-3 pt-3 md:px-6 md:pt-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          hidden && !isOpen ? '-translate-y-[120%]' : 'translate-y-0'
        }`}
      >
        <div
          className={`mx-auto flex max-w-6xl items-center justify-between rounded-full px-3 py-1.5 md:px-5 md:py-2 transition-all duration-300 ${
            scrolled
              ? 'ios-glass-pill'
              : 'border border-white/[0.08] bg-[#101218]/45 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
          }`}
        >
          {/* 左侧：移动端菜单按钮 + Logo */}
          <div className='flex items-center gap-1'>
            <button
              type='button'
              onClick={toggleMenuOpen}
              onTouchEnd={openMenuFromTouch}
              aria-label={isOpen ? '关闭菜单' : '打开菜单'}
              aria-controls='sidebar-drawer'
              aria-expanded={isOpen}
              className='flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-slate-200 transition-colors hover:bg-white/10 lg:hidden'
            >
              {isOpen ? (
                <i className='fas fa-times' />
              ) : (
                <i className='fas fa-bars' />
              )}
            </button>
            <Logo {...props} />
          </div>

          {/* 右侧：导航菜单与搜索按钮统一靠右对齐 */}
          <div className='ml-auto flex items-center justify-end gap-1.5 md:gap-2'>
            <div className='hidden lg:flex items-center'>
              <MenuListTop {...props} />
            </div>
            {showSearchButton && (
              <div className='flex items-center'>
                <SearchButton onSearch={() => searchDrawer.current?.show()} />
              </div>
            )}
          </div>
        </div>
      </header>

      <SideBarDrawer isOpen={isOpen} onClose={toggleMenuClose}>
        <SideBar {...props} onClose={toggleMenuClose} />
      </SideBarDrawer>
    </div>
  )
}

export default Header
