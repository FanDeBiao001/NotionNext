import SmartLink from '@/components/SmartLink'

const CategoryGroup = ({ currentCategory, categories }) => {
  if (!categories) {
    return null
  }
  return (
    <div id='category-list' className='flex flex-wrap gap-1.5 px-1 pt-1'>
      {categories.map(category => {
        const selected = currentCategory === category.name
        return (
          <SmartLink
            key={category.name}
            href={`/category/${encodeURIComponent(category.name)}`}
            passHref
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-200 ${
              selected
                ? 'border-amber-400/55 bg-amber-400/20 text-amber-200'
                : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-amber-300/40 hover:bg-amber-400/10 hover:text-amber-200'
            }`}
          >
            <i
              aria-hidden='true'
              className={`fas ${selected ? 'fa-folder-open text-amber-300' : 'fa-folder opacity-75'} text-[10px]`}
            />
            <span>{category.name}</span>
            <span className='text-[11px] opacity-65'>({category.count})</span>
          </SmartLink>
        )
      })}
    </div>
  )
}

export default CategoryGroup
