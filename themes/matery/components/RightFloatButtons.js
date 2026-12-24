import JumpToTopButton from './JumpToTopButton'
import SocialButton from './SocialButton'

/**
 * 右下角悬浮按钮（无外层空壳，顶部滚动为 0 时不出现空白占位圈）
 */
export default function RightFloatButtons(props) {
  const { floatRightBottom } = props
  return (
    <div className='matery-home-float-buttons fixed bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] right-3 z-30 flex items-center justify-end gap-2 md:bottom-5 md:right-4 md:flex-col md:gap-2'>
      <JumpToTopButton />
      <div className='hidden md:block'>
        <SocialButton />
      </div>
      {floatRightBottom && (
        <div className='hidden md:block'>{floatRightBottom}</div>
      )}
    </div>
  )
}
