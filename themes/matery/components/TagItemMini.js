import SmartLink from '@/components/SmartLink'

const TagItemMini = ({ tag, selected = false, onSelect }) => {
  const handleClick = e => {
    if (!onSelect) return
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    e.stopPropagation()
    onSelect(tag.name)
  }

  return (
    <SmartLink
      key={tag?.name || tag}
      href={selected ? '/' : `/tag/${encodeURIComponent(tag.name)}`}
      passHref
      onClick={handleClick}
      className={`inline-flex cursor-pointer items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-all duration-200 ${
        selected
          ? 'border-amber-400/50 bg-amber-400/20 text-amber-200'
          : 'border-white/10 bg-white/[0.05] text-slate-300 hover:border-amber-300/40 hover:bg-amber-400/12 hover:text-amber-200'
      }`}
    >
      <span>
        {selected && <i className='mr-1 fa-tag' />}
        {tag.name + (tag.count ? ` (${tag.count})` : '')}
      </span>
    </SmartLink>
  )
}

export default TagItemMini
