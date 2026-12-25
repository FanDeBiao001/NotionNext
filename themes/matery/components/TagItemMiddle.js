import SmartLink from '@/components/SmartLink'

const TagItemMiddle = ({ tag, selected = false }) => {
  return (
    <SmartLink
      key={tag?.name || tag}
      href={selected ? '/' : `/tag/${encodeURIComponent(tag.name)}`}
      passHref
      className={`inline-flex cursor-pointer items-center rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200 mr-2 mb-1.5 ${
        selected
          ? 'border-amber-400/60 bg-amber-400/20 text-amber-200 shadow-[0_0_16px_rgba(245,183,73,0.18)]'
          : 'border-white/10 bg-white/[0.05] text-slate-200 hover:border-amber-300/45 hover:bg-amber-400/12 hover:text-amber-200'
      }`}
    >
      <span>
        <i
          aria-hidden='true'
          className='fas fa-tag mr-1.5 text-[10px] opacity-75'
        />
        {tag.name}
        {tag.count ? (
          <span className='ml-1 text-[11px] opacity-65'>({tag.count})</span>
        ) : null}
      </span>
    </SmartLink>
  )
}

export default TagItemMiddle
