import Catalog from './Catalog'

/**
 * 文章右侧悬浮目录（作为独立 Flex 右栏参与居中排布，避免左右大块失衡留白）
 */
export default function CatalogWrapper({ post }) {
  if (post?.toc?.length > 0) {
    return (
      <aside
        id='toc-wrapper'
        aria-label='文章目录'
        className='hidden xl:block w-64 shrink-0 self-stretch'
      >
        <div className='sticky top-24 ios-glass rounded-2xl p-4'>
          <Catalog toc={post.toc} />
        </div>
      </aside>
    )
  }
  return null
}
