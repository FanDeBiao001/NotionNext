import { FESTIVAL_UI_META } from '@/components/FestivalAtmosphere/meta'
import JumpToTopButton from './JumpToTopButton'
import SocialButton from './SocialButton'

/**
 * 右下角悬浮按钮（无外层空壳，顶部滚动为 0 时不出现空白占位圈）
 */
export default function RightFloatButtons(props) {
  const { floatRightBottom, festivalId, festivalPaused, onToggleFestival } =
    props
  const festivalMeta = festivalId ? FESTIVAL_UI_META[festivalId] : null

  return (
    <div className='matery-home-float-buttons fixed bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] right-3 z-30 flex items-center justify-end gap-2 md:bottom-5 md:right-4 md:flex-col md:gap-2'>
      <JumpToTopButton />
      {festivalMeta && typeof onToggleFestival === 'function' && (
        <button
          type='button'
          aria-label={
            festivalPaused
              ? `开启${festivalMeta.label}效果`
              : `暂停${festivalMeta.label}效果`
          }
          title={
            festivalPaused
              ? `开启${festivalMeta.label}效果`
              : `暂停${festivalMeta.label}效果`
          }
          onClick={onToggleFestival}
          style={
            festivalPaused ? undefined : { color: festivalMeta.accentColor }
          }
          className={`ios-glass-pill flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-sm transition-all duration-200 hover:scale-105 ${
            festivalPaused
              ? 'text-slate-400/70 opacity-70 hover:text-slate-200'
              : 'hover:text-white'
          }`}
        >
          <i aria-hidden='true' className={festivalMeta.iconClass} />
        </button>
      )}
      <div className='hidden md:block'>
        <SocialButton />
      </div>
      {floatRightBottom && (
        <div className='hidden md:block'>{floatRightBottom}</div>
      )}
    </div>
  )
}
