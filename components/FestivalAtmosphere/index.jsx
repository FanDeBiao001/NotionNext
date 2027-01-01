'use client'

import dynamic from 'next/dynamic'
import { isValidFestivalId } from './meta'

export { FESTIVAL_UI_META, isValidFestivalId } from './meta'

const Snowfall = dynamic(
  () => import('@/components/HeroBackground/Snowfall'),
  { ssr: false }
)
const NewYearFireworks = dynamic(() => import('./NewYearFireworks'), {
  ssr: false
})
const SpringFestivalGlow = dynamic(() => import('./SpringFestivalGlow'), {
  ssr: false
})
const HalloweenMist = dynamic(() => import('./HalloweenMist'), { ssr: false })
const MidAutumnLanterns = dynamic(() => import('./MidAutumnLanterns'), {
  ssr: false
})
const SakuraPetals = dynamic(() => import('./SakuraPetals'), { ssr: false })
const CoderMatrix = dynamic(() => import('./CoderMatrix'), { ssr: false })

/**
 * 节日氛围统一调度器（纯哑渲染器）
 * - 只消费服务端下发的 festivalId，按需懒加载对应渲染器，未命中节日 0 KB 开销
 */
export default function FestivalAtmosphere({
  festivalId = null,
  edgeEffect = true,
  articleEdgeEffect = false,
  isArticlePage = false,
  paused = false
}) {
  if (!festivalId || paused || !isValidFestivalId(festivalId)) {
    return null
  }

  const enableEdge = edgeEffect && (!isArticlePage || articleEdgeEffect)

  switch (festivalId) {
    case 'christmas':
      return (
        <Snowfall
          enabled={true}
          enablePile={enableEdge}
          isArticlePage={isArticlePage}
          paused={paused}
        />
      )
    case 'new-year':
      return (
        <NewYearFireworks
          enableEdge={enableEdge}
          isArticlePage={isArticlePage}
          paused={paused}
        />
      )
    case 'spring-festival':
      return (
        <SpringFestivalGlow
          enableEdge={enableEdge}
          isArticlePage={isArticlePage}
          paused={paused}
        />
      )
    case 'halloween':
      return (
        <HalloweenMist
          enableEdge={enableEdge}
          isArticlePage={isArticlePage}
          paused={paused}
        />
      )
    case 'mid-autumn':
      return (
        <MidAutumnLanterns isArticlePage={isArticlePage} paused={paused} />
      )
    case 'sakura':
      return (
        <SakuraPetals
          enableEdge={enableEdge}
          isArticlePage={isArticlePage}
          paused={paused}
        />
      )
    case 'coder-day':
      return <CoderMatrix isArticlePage={isArticlePage} paused={paused} />
    default:
      return null
  }
}
