import SmartLink from '@/components/SmartLink'
import { useGlobal } from '@/lib/global'
import TagItemMiddle from './TagItemMiddle'

export default function BlogListBar(props) {
  const { category, categoryOptions, tag, tagOptions } = props
  const { locale } = useGlobal()

  if (category) {
    return (
      <div className='ios-glass mt-2 mb-4 w-full rounded-2xl px-4 py-3.5 md:px-6'>
        <div className='flex flex-wrap items-center justify-center gap-2'>
          <SmartLink
            href='/'
            className='inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-all duration-200 hover:border-amber-300/40 hover:bg-amber-400/10 hover:text-amber-200'
          >
            <i aria-hidden='true' className='fas fa-home text-[10px]' />
            <span>全部</span>
          </SmartLink>
          {categoryOptions?.map(e => {
            const selected = e.name === category
            return (
              <SmartLink
                key={e.name}
                href={`/category/${encodeURIComponent(e.name)}`}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                  selected
                    ? 'border-amber-400/60 bg-amber-400/20 text-amber-200 shadow-[0_0_16px_rgba(245,183,73,0.18)]'
                    : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-amber-300/40 hover:bg-amber-400/10 hover:text-amber-200'
                }`}
              >
                <i
                  aria-hidden='true'
                  className={`fas ${selected ? 'fa-folder-open text-amber-300' : 'fa-folder opacity-75'} text-[11px]`}
                />
                <span>{e.name}</span>
                <span className='text-[11px] opacity-65'>({e.count})</span>
              </SmartLink>
            )
          })}
        </div>
      </div>
    )
  } else if (tag) {
    return (
      <div className='ios-glass mt-2 mb-4 w-full rounded-2xl px-4 py-4 md:px-6'>
        <div className='font-display mb-3 text-center text-base font-bold text-white'>
          <i aria-hidden='true' className='fas fa-tags mr-2 text-amber-300' />
          {locale.COMMON.TAGS}
        </div>
        <div
          id='tags-list'
          className='flex flex-wrap items-center justify-center gap-1'
        >
          {tagOptions?.map(e => {
            const selected = tag === e.name
            return (
              <TagItemMiddle
                key={e.id || e.name}
                tag={e}
                selected={selected}
              />
            )
          })}
        </div>
      </div>
    )
  }
  return null
}
