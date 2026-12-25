import SmartLink from '@/components/SmartLink'

/**
 * 博客归档时间轴（Obsidian 琥珀节点风格）
 */
const BlogPostArchive = ({ posts = [], archiveTitle }) => {
  if (!posts || posts.length === 0) {
    return null
  }

  return (
    <section className='mb-10'>
      <div
        id={archiveTitle}
        className='font-display mb-4 flex items-center gap-3 pt-4 text-xl font-bold text-white md:text-2xl'
      >
        <span className='h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_12px_rgba(245,183,73,0.75)]' />
        <span>{archiveTitle}</span>
        <span className='rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs font-medium text-slate-400'>
          {posts.length} 篇
        </span>
      </div>

      <ul className='ml-1 space-y-1.5 border-l border-white/[0.1] pl-5'>
        {posts.map(post => (
          <li key={post.id} id={post?.publishDay} className='relative'>
            <span
              aria-hidden='true'
              className='absolute -left-[25px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border border-amber-400/60 bg-[#0b0c10]'
            />
            <SmartLink
              href={post?.href}
              className='group flex flex-wrap items-baseline justify-between gap-2 rounded-xl px-3.5 py-2.5 transition-all duration-200 hover:bg-white/[0.05]'
            >
              <span className='text-sm font-medium text-slate-200 transition-colors group-hover:text-amber-200 md:text-base'>
                {post.title}
              </span>
              <span className='shrink-0 font-mono text-xs text-slate-400'>
                {post.date?.start_date || post.publishDay}
              </span>
            </SmartLink>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default BlogPostArchive
