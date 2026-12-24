import Catalog from './Catalog'

/**
 * 文章右侧悬浮目录（适配 1280px+ 视口，不右溢出且不与右下角浮标重叠）
 */
export default function CatalogWrapper({ post }) {
  if (post?.toc?.length > 0) {
    return (
      <div
        id='toc-wrapper'
        className='pointer-events-none absolute top-0 z-10 hidden h-full w-full xl:block lg:max-w-3xl 2xl:max-w-4xl'
      >
        <div className='relative h-full'>
          <div className='pointer-events-auto float-right mt-4 h-full w-52 -mr-56 2xl:-mr-68 2xl:w-60'>
            <div className='sticky top-24 ios-glass rounded-2xl p-3'>
              <Catalog toc={post.toc} />
            </div>
          </div>
        </div>
      </div>
    )
  }
  return null
}
