'use client'

export const HERO_FESTIVAL_COPY = {
  christmas: {
    eyebrow: 'MERRY CHRISTMAS · 冬日飘雪',
    color: '#bae6fd',
    border: 'rgba(147, 197, 253, 0.3)',
    bg: 'rgba(125, 175, 255, 0.1)'
  },
  'new-year': {
    eyebrow: 'HAPPY NEW YEAR · 岁启新章',
    color: '#fde68a',
    border: 'rgba(251, 191, 36, 0.34)',
    bg: 'rgba(245, 183, 73, 0.12)'
  },
  'spring-festival': {
    eyebrow: '新春大吉 · 鎏金岁暖',
    color: '#fcd34d',
    border: 'rgba(239, 68, 68, 0.38)',
    bg: 'rgba(220, 38, 38, 0.14)'
  },
  halloween: {
    eyebrow: 'TRICK OR TREAT · 万圣奇夜',
    color: '#ddd6fe',
    border: 'rgba(167, 139, 250, 0.36)',
    bg: 'rgba(139, 92, 246, 0.14)'
  },
  'mid-autumn': {
    eyebrow: '花好月圆 · 但愿人长久',
    color: '#fef08a',
    border: 'rgba(252, 211, 77, 0.3)',
    bg: 'rgba(251, 191, 36, 0.1)'
  },
  sakura: {
    eyebrow: 'SPRING SAKURA · 樱花漫舞',
    color: '#fbcfe8',
    border: 'rgba(244, 114, 182, 0.34)',
    bg: 'rgba(244, 114, 182, 0.12)'
  },
  'coder-day': {
    eyebrow: '> HELLO, 1024 · CODE THE WORLD',
    color: '#6ee7b7',
    border: 'rgba(52, 211, 153, 0.34)',
    bg: 'rgba(16, 185, 129, 0.12)',
    mono: true
  }
}

/**
 * 标题上方的极简节日微标（非节日自动隐藏）
 */
export function HeroFestivalEyebrow({ festivalId }) {
  const meta = festivalId ? HERO_FESTIVAL_COPY[festivalId] : null
  if (!meta) return null

  return (
    <div
      data-hero-festival-eyebrow={festivalId}
      className='mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] select-none backdrop-blur-md md:mb-5 md:text-xs'
      style={{
        color: meta.color,
        border: `1px solid ${meta.border}`,
        background: meta.bg,
        fontFamily: meta.mono
          ? 'ui-monospace, SFMono-Regular, Menlo, monospace'
          : undefined
      }}
    >
      <span
        aria-hidden='true'
        className='inline-block h-1.5 w-1.5 rounded-full'
        style={{
          background: meta.color,
          boxShadow: `0 0 8px ${meta.color}`
        }}
      />
      <span>{meta.eyebrow}</span>
    </div>
  )
}

/**
 * 紧贴 Hero 主标题后方的专属节日背光与矢量装饰
 */
export function HeroFestivalBackdrop({ festivalId }) {
  if (!festivalId) return null

  return (
    <div
      aria-hidden='true'
      data-hero-festival-backdrop={festivalId}
      className='pointer-events-none select-none absolute inset-0 -z-10 flex items-center justify-center overflow-visible'
    >
      {/* 节日专属柔光背板 */}
      <div className={`hero-festival-aura hero-festival-aura-${festivalId}`} />

      {/* 圣诞：星芒微光 */}
      {festivalId === 'christmas' && (
        <svg
          viewBox='0 0 420 150'
          className='absolute h-[140px] w-[360px] opacity-80 md:h-[175px] md:w-[520px]'
          fill='none'
        >
          <path
            d='M62 34 L65 44 L75 47 L65 50 L62 60 L59 50 L49 47 L59 44 Z'
            fill='#bae6fd'
            className='hero-twinkle'
          />
          <path
            d='M356 26 L358 34 L366 36 L358 38 L356 46 L354 38 L346 36 L354 34 Z'
            fill='#fde68a'
            className='hero-twinkle-delay'
          />
          <path
            d='M328 112 L330 118 L336 120 L330 122 L328 128 L326 122 L320 120 L326 118 Z'
            fill='#e0f2fe'
            className='hero-twinkle'
          />
        </svg>
      )}

      {/* 春节：左右对称微摆红金雕花传统宫灯 */}
      {festivalId === 'spring-festival' && (
        <>
          <OrnateChineseLantern
            idPrefix='l'
            className='hero-lantern-sway absolute -left-10 -top-6 h-20 w-14 opacity-95 sm:-left-14 md:-left-20 md:-top-8 md:h-28 md:w-20'
          />
          <OrnateChineseLantern
            idPrefix='r'
            className='hero-lantern-sway-delay absolute -right-10 -top-6 h-20 w-14 opacity-95 sm:-right-14 md:-right-20 md:-top-8 md:h-28 md:w-20'
          />
        </>
      )}

      {/* 中秋：标题右上方一轮柔和满月光盘（错开字身以保证文字高对比度） */}
      {festivalId === 'mid-autumn' && (
        <div
          className='hero-moon-glow absolute -right-10 -top-14 h-16 w-16 rounded-full opacity-90 sm:-right-16 sm:-top-16 md:-right-24 md:-top-16 md:h-24 md:w-24'
          style={{
            background:
              'radial-gradient(circle at 36% 34%, #fffbeb 0%, #fef3c7 46%, #fde68a 78%, rgba(251, 191, 36, 0.85) 100%)',
            boxShadow:
              '0 0 32px rgba(254, 240, 138, 0.44), 0 0 84px rgba(251, 191, 36, 0.2)'
          }}
        />
      )}

      {/* 万圣：标题左上角极细暗紫蛛丝 */}
      {festivalId === 'halloween' && (
        <svg
          viewBox='0 0 96 96'
          className='absolute -left-6 -top-6 h-16 w-16 opacity-55 md:-left-10 md:-top-8 md:h-24 md:w-24'
          fill='none'
        >
          <path
            d='M6 6 L92 14 M6 6 L72 68 M6 6 L16 92 M6 6 L86 42 M6 6 L44 86'
            stroke='rgba(196, 181, 253, 0.5)'
            strokeWidth='1'
          />
          <path
            d='M26 8 Q22 22 9 26 M48 10 Q40 38 11 48 M70 12 Q56 54 13 70'
            stroke='rgba(196, 181, 253, 0.4)'
            strokeWidth='0.9'
          />
        </svg>
      )}

      {/* 1024 程序员节：极淡终端扫描点阵背光 */}
      {festivalId === 'coder-day' && (
        <div
          className='absolute h-28 w-[340px] rounded-full opacity-45 md:h-36 md:w-[540px]'
          style={{
            backgroundImage:
              'linear-gradient(rgba(52, 211, 153, 0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(52, 211, 153, 0.14) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
            maskImage:
              'radial-gradient(ellipse 68% 68% at 50% 50%, #000 30%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 68% 68% at 50% 50%, #000 30%, transparent 100%)'
          }}
        />
      )}
    </div>
  )
}

/**
 * 附着在主标题边缘的精致迷你饰件（圣诞帽 / 樱花花瓣缀 / 1024 光标）
 */
export function HeroTitleOrnament({ festivalId }) {
  if (festivalId === 'christmas') {
    return (
      <svg
        aria-hidden='true'
        viewBox='0 0 56 44'
        className='hero-santa-hat pointer-events-none select-none absolute -left-3 -top-6 h-9 w-11 sm:-left-4 sm:-top-7 sm:h-11 sm:w-14 md:-left-5 md:-top-9 md:h-14 md:w-16'
        fill='none'
      >
        {/* 红帽身 */}
        <path
          d='M8 31 C11 14 25 6 44 13 C38 19 36 24 37 31 Z'
          fill='#dc2626'
          stroke='rgba(254, 202, 202, 0.35)'
          strokeWidth='1'
        />
        {/* 白色毛绒帽檐 */}
        <rect x='5' y='28' width='35' height='8.5' rx='4.25' fill='#f8fafc' />
        {/* 帽尾毛球 */}
        <circle cx='46.5' cy='15.5' r='5' fill='#f8fafc' />
      </svg>
    )
  }

  if (festivalId === 'sakura') {
    return (
      <>
        <svg
          aria-hidden='true'
          viewBox='0 0 32 32'
          className='hero-sakura-bloom pointer-events-none select-none absolute -left-4 -top-4 h-7 w-7 opacity-90 md:-left-6 md:-top-5 md:h-9 md:w-9'
          fill='none'
        >
          {[0, 72, 144, 216, 288].map(deg => (
            <path
              key={deg}
              d='M16 14 C12 9 12 3 15 2 L16 4.5 L17 2 C20 3 20 9 16 14 Z'
              fill='#fbcfe8'
              transform={`rotate(${deg} 16 16)`}
            />
          ))}
          <circle cx='16' cy='16' r='2.2' fill='#fde047' />
        </svg>
        <svg
          aria-hidden='true'
          viewBox='0 0 32 32'
          className='hero-sakura-bloom-delay pointer-events-none select-none absolute -bottom-2 -right-4 h-6 w-6 opacity-85 md:-right-6 md:h-8 md:w-8'
          fill='none'
        >
          {[0, 72, 144, 216, 288].map(deg => (
            <path
              key={deg}
              d='M16 14 C12 9 12 3 15 2 L16 4.5 L17 2 C20 3 20 9 16 14 Z'
              fill='#f9a8d4'
              transform={`rotate(${deg} 16 16)`}
            />
          ))}
          <circle cx='16' cy='16' r='2' fill='#fde047' />
        </svg>
      </>
    )
  }

  return null
}

/**
 * 精致红金传统雕花宫灯 SVG（中国结、翘角金冠、多瓣灯骨、金菱纹与红金流苏）
 */
function OrnateChineseLantern({ idPrefix, className }) {
  const auraId = `palaceAura_${idPrefix}`
  const bodyId = `palaceBody_${idPrefix}`
  const goldId = `palaceGold_${idPrefix}`

  return (
    <svg viewBox='0 0 80 124' className={className} fill='none'>
      <defs>
        <radialGradient id={auraId} cx='50%' cy='46%' r='50%'>
          <stop offset='0%' stopColor='#fbbf24' stopOpacity='0.42' />
          <stop offset='55%' stopColor='#dc2626' stopOpacity='0.18' />
          <stop offset='100%' stopColor='#dc2626' stopOpacity='0' />
        </radialGradient>
        <radialGradient id={bodyId} cx='50%' cy='44%' r='56%'>
          <stop offset='0%' stopColor='#fef08a' stopOpacity='0.96' />
          <stop offset='34%' stopColor='#f97316' stopOpacity='0.94' />
          <stop offset='72%' stopColor='#dc2626' stopOpacity='0.96' />
          <stop offset='100%' stopColor='#7f1d1d' stopOpacity='0.98' />
        </radialGradient>
        <linearGradient id={goldId} x1='0%' y1='0%' x2='100%' y2='0%'>
          <stop offset='0%' stopColor='#b45309' />
          <stop offset='35%' stopColor='#fcd34d' />
          <stop offset='55%' stopColor='#fef9c3' />
          <stop offset='80%' stopColor='#f59e0b' />
          <stop offset='100%' stopColor='#92400e' />
        </linearGradient>
      </defs>

      {/* 灯笼暖光外晕 */}
      <circle cx='40' cy='56' r='36' fill={`url(#${auraId})`} />

      {/* 顶绳与中国结挂环 */}
      <line x1='40' y1='0' x2='40' y2='14' stroke={`url(#${goldId})`} strokeWidth='1.8' />
      <circle cx='40' cy='15' r='3.5' stroke='#fcd34d' strokeWidth='1.4' fill='#991b1b' />
      <path
        d='M35 19 L40 15 L45 19 L40 23 Z'
        fill='#dc2626'
        stroke='#fcd34d'
        strokeWidth='1'
      />

      {/* 翘角金雕宫灯顶冠 */}
      <path
        d='M21 29 Q28 24 40 24 Q52 24 59 29 L55 33 L25 33 Z'
        fill={`url(#${goldId})`}
      />
      <path
        d='M17 28 Q21 25 26 28 M63 28 Q59 25 54 28'
        stroke='#fde68a'
        strokeWidth='1.5'
        strokeLinecap='round'
      />
      <rect x='26' y='32' width='28' height='3.2' rx='1.4' fill='#92400e' />

      {/* 饱满六瓣红金丝绸灯身 */}
      <path
        d='M25 35 C12 43 12 69 25 77 L55 77 C68 69 68 43 55 35 Z'
        fill={`url(#${bodyId})`}
        stroke='#fcd34d'
        strokeWidth='1.35'
      />

      {/* 立体弧形灯骨 */}
      <path
        d='M32 35 C22 46 22 66 32 77 M48 35 C58 46 58 66 48 77 M40 35 L40 77'
        stroke='rgba(254, 240, 138, 0.52)'
        strokeWidth='1'
      />

      {/* 灯身中央金丝菱形福牌 */}
      <path
        d='M40 45 L50 56 L40 67 L30 56 Z'
        fill='rgba(153, 27, 27, 0.72)'
        stroke='#fde68a'
        strokeWidth='1.2'
      />
      <path
        d='M40 49.5 L45.5 56 L40 62.5 L34.5 56 Z'
        fill='none'
        stroke='rgba(254, 240, 138, 0.75)'
        strokeWidth='0.8'
      />
      <circle cx='40' cy='56' r='2.1' fill='#fef08a' />

      {/* 雕花金底座与翘角 */}
      <rect x='26' y='77' width='28' height='3.2' rx='1.4' fill='#92400e' />
      <path
        d='M24 80 L56 80 L52 85 L28 85 Z'
        fill={`url(#${goldId})`}
      />
      <path
        d='M21 82 Q24 84 28 82 M59 82 Q56 84 52 82'
        stroke='#fde68a'
        strokeWidth='1.3'
        strokeLinecap='round'
      />

      {/* 底部盘长结 + 金珠 + 多缕飘逸流苏 */}
      <path
        d='M36 88 L40 85 L44 88 L40 92 Z'
        fill='#dc2626'
        stroke='#fcd34d'
        strokeWidth='1'
      />
      <circle cx='40' cy='94.5' r='2.6' fill={`url(#${goldId})`} />
      <path
        d='M40 97 L40 119 M37.5 97 C36 105 35.5 112 35 117 M42.5 97 C44 105 44.5 112 45 117 M38.8 97 L37.6 118 M41.2 97 L42.4 118'
        stroke='#ef4444'
        strokeWidth='1.35'
        strokeLinecap='round'
      />
      <path
        d='M40 97 L40 118'
        stroke='#fde68a'
        strokeWidth='0.9'
        strokeLinecap='round'
        opacity='0.8'
      />
    </svg>
  )
}
