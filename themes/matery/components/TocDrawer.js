import Catalog from './Catalog'
import { useImperativeHandle, useState } from 'react'

/**
 * 移动端目录抽屉栏（Obsidian iOS 毛玻璃）
 */
const TocDrawer = ({ post, cRef }) => {
  useImperativeHandle(cRef, () => {
    return {
      handleSwitchVisible: () => switchVisible()
    }
  })
  const [showDrawer, switchShowDrawer] = useState(false)
  const switchVisible = () => {
    switchShowDrawer(prev => !prev)
  }
  return (
    <>
      <div className='fixed top-0 right-0 z-40'>
        <div
          className={`ios-glass fixed right-4 bottom-20 w-64 rounded-2xl p-3 text-slate-200 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            showDrawer
              ? 'visible translate-x-0 opacity-100 pointer-events-auto'
              : 'invisible translate-x-6 opacity-0 pointer-events-none'
          }`}
        >
          {post && <Catalog toc={post.toc} />}
        </div>
      </div>
      <div
        id='right-drawer-background'
        className={`${showDrawer ? 'block' : 'hidden'} fixed inset-0 z-30 bg-black/40 backdrop-blur-[2px]`}
        onClick={switchVisible}
      />
    </>
  )
}
export default TocDrawer
