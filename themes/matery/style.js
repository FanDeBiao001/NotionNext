/* eslint-disable react/no-unknown-property */
/**
 * Matery 主题全局样式 — Obsidian 暗黑编辑风 × iOS Liquid Glass × Linkeo 物理微交互
 * 性能原则：
 * 1. 所有 backdrop-filter 仅用于有界浮层（导航胶囊、卡片、TOC、弹窗），严禁全屏叠加多层 blur
 * 2. 动效仅驱动 transform / opacity，完整兼容 prefers-reduced-motion
 */
const Style = () => {
  return (
    <style jsx global>{`
      :root {
        --obs-bg: #0b0c10;
        --obs-surface: rgba(20, 22, 29, 0.66);
        --obs-surface-strong: rgba(18, 20, 26, 0.82);
        --obs-border: rgba(255, 255, 255, 0.1);
        --obs-border-hover: rgba(245, 183, 73, 0.38);
        --obs-specular: inset 0 1px 0 rgba(255, 255, 255, 0.14);
        --obs-text: #f4f4f6;
        --obs-text-muted: #989ba8;
        --obs-accent: #f5b749;
        --obs-accent-soft: rgba(245, 183, 73, 0.16);
        --obs-mist: #6e8bff;
        --obs-top-glow-rgb: 110, 139, 255;
        --obs-bottom-glow-rgb: 245, 183, 73;
        --spring-out: cubic-bezier(0.22, 1, 0.36, 1);
        --spring-snap: cubic-bezier(0.22, 0.72, 0.27, 1);
      }

      /* ====== 节日氛围 CSS 变量覆盖（仅微调光场与高亮色，不破坏暗黑正文对比度） ====== */
      #theme-matery[data-festival='christmas'] {
        --obs-top-glow-rgb: 125, 175, 255;
        --obs-bottom-glow-rgb: 203, 213, 225;
        --obs-border-hover: rgba(147, 197, 253, 0.42);
      }

      #theme-matery[data-festival='new-year'] {
        --obs-top-glow-rgb: 245, 196, 81;
        --obs-bottom-glow-rgb: 147, 197, 253;
        --obs-accent: #fbbf24;
        --obs-border-hover: rgba(251, 191, 36, 0.45);
      }

      #theme-matery[data-festival='spring-festival'] {
        --obs-top-glow-rgb: 220, 58, 58;
        --obs-bottom-glow-rgb: 245, 183, 73;
        --obs-accent: #f59e0b;
        --obs-border-hover: rgba(245, 158, 11, 0.46);
      }

      #theme-matery[data-festival='halloween'] {
        --obs-top-glow-rgb: 139, 92, 246;
        --obs-bottom-glow-rgb: 249, 115, 22;
        --obs-accent: #a78bfa;
        --obs-border-hover: rgba(167, 139, 250, 0.45);
      }

      #theme-matery[data-festival='mid-autumn'] {
        --obs-top-glow-rgb: 226, 232, 240;
        --obs-bottom-glow-rgb: 251, 191, 36;
        --obs-accent: #fcd34d;
        --obs-border-hover: rgba(252, 211, 77, 0.42);
      }

      #theme-matery[data-festival='sakura'] {
        --obs-top-glow-rgb: 244, 114, 182;
        --obs-bottom-glow-rgb: 167, 139, 250;
        --obs-accent: #f472b6;
        --obs-border-hover: rgba(244, 114, 182, 0.42);
      }

      #theme-matery[data-festival='coder-day'] {
        --obs-top-glow-rgb: 16, 185, 129;
        --obs-bottom-glow-rgb: 6, 182, 212;
        --obs-accent: #34d399;
        --obs-border-hover: rgba(52, 211, 153, 0.45);
      }

      body {
        background-color: var(--obs-bg);
        color: var(--obs-text);
        -webkit-font-smoothing: antialiased;
        text-rendering: optimizeLegibility;
      }

      .dark body {
        background-color: var(--obs-bg);
      }

      /* 展示级标题字体（Linkeo 风格紧凑字距） */
      #theme-matery .font-display {
        font-family: 'Bricolage Grotesque', 'PingFang SC', 'Noto Sans SC',
          system-ui, sans-serif;
        letter-spacing: -0.035em;
      }

      /* ====== 轻量 Obsidian 环境光场 ====== */
      .obsidian-ambient-field {
        background: radial-gradient(
            1200px 680px at 50% -10%,
            rgba(var(--obs-top-glow-rgb), 0.16),
            transparent 65%
          ),
          linear-gradient(180deg, #0b0c10 0%, #0d0f15 55%, #090a0e 100%);
        --mx: 50vw;
        --my: 35vh;
        transition: background 500ms ease;
      }

      .obsidian-dot-grid {
        opacity: 0.28;
        background-image: radial-gradient(
          rgba(255, 255, 255, 0.18) 1px,
          transparent 1px
        );
        background-size: 28px 28px;
        mask-image: radial-gradient(
          ellipse 80% 65% at 50% 25%,
          #000 35%,
          transparent 100%
        );
        -webkit-mask-image: radial-gradient(
          ellipse 80% 65% at 50% 25%,
          #000 35%,
          transparent 100%
        );
      }

      .obsidian-orb {
        position: absolute;
        border-radius: 9999px;
        filter: blur(80px);
        opacity: 0.42;
        will-change: transform;
      }

      .obsidian-orb-top {
        width: 44rem;
        height: 26rem;
        top: -10rem;
        left: 12%;
        background: radial-gradient(
          circle,
          rgba(var(--obs-top-glow-rgb), 0.28) 0%,
          rgba(var(--obs-top-glow-rgb), 0) 72%
        );
      }

      .obsidian-orb-amber {
        width: 34rem;
        height: 28rem;
        bottom: -8rem;
        right: 6%;
        background: radial-gradient(
          circle,
          rgba(var(--obs-bottom-glow-rgb), 0.18) 0%,
          rgba(var(--obs-bottom-glow-rgb), 0) 72%
        );
      }

      .obsidian-cursor-glow {
        position: absolute;
        inset: 0;
        background: radial-gradient(
          520px circle at var(--mx) var(--my),
          rgba(var(--obs-top-glow-rgb), 0.09),
          rgba(var(--obs-bottom-glow-rgb), 0.05) 38%,
          transparent 70%
        );
        transition: opacity 300ms ease;
      }

      /* ====== iOS Liquid Glass 通用材质 ====== */
      #theme-matery .ios-glass {
        background: linear-gradient(
          155deg,
          rgba(32, 35, 46, 0.62) 0%,
          rgba(16, 18, 24, 0.72) 100%
        );
        border: 1px solid var(--obs-border);
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.34), var(--obs-specular);
        -webkit-backdrop-filter: blur(18px) saturate(165%);
        backdrop-filter: blur(18px) saturate(165%);
      }

      #theme-matery .ios-glass-pill {
        background: rgba(20, 22, 30, 0.62);
        border: 1px solid rgba(255, 255, 255, 0.13);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.32),
          inset 0 1px 0 rgba(255, 255, 255, 0.18),
          inset 0 -1px 0 rgba(255, 255, 255, 0.04);
        -webkit-backdrop-filter: blur(18px) saturate(180%);
        backdrop-filter: blur(18px) saturate(180%);
      }

      #theme-matery .ios-glass-card {
        position: relative;
        background: linear-gradient(
          160deg,
          rgba(28, 31, 41, 0.68) 0%,
          rgba(15, 17, 23, 0.84) 100%
        );
        border: 1px solid rgba(255, 255, 255, 0.09);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.34),
          inset 0 1px 0 rgba(255, 255, 255, 0.11);
        -webkit-backdrop-filter: blur(14px) saturate(150%);
        backdrop-filter: blur(14px) saturate(150%);
        transition: transform 340ms var(--spring-out),
          border-color 260ms ease,
          box-shadow 340ms var(--spring-out);
      }

      #theme-matery .ios-glass-card:hover {
        transform: translateY(-4px);
        border-color: var(--obs-border-hover);
        box-shadow: 0 24px 52px rgba(0, 0, 0, 0.48),
          0 0 0 1px rgba(var(--obs-top-glow-rgb), 0.16),
          inset 0 1px 0 rgba(255, 255, 255, 0.18);
      }

      /* 鼠标追踪聚光边框（Spotlight Overlay，自动随当前节日氛围色联动） */
      #theme-matery .spotlight-card::before {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        opacity: 0;
        transition: opacity 280ms ease;
        background: radial-gradient(
          380px circle at var(--spot-x, 50%) var(--spot-y, 50%),
          rgba(var(--obs-bottom-glow-rgb), 0.15),
          rgba(var(--obs-top-glow-rgb), 0.08) 42%,
          transparent 72%
        );
        z-index: 1;
      }

      /* ====== 全站卡片 / 文章详情 / 评论区 / 页脚节日氛围联动 ====== */
      #theme-matery[data-festival] .ios-glass-pill {
        border-color: rgba(var(--obs-top-glow-rgb), 0.22);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.34),
          inset 0 1px 0 rgba(var(--obs-top-glow-rgb), 0.28),
          inset 0 -1px 0 rgba(255, 255, 255, 0.04);
      }

      #theme-matery[data-festival] .ios-glass-card {
        border-color: rgba(var(--obs-top-glow-rgb), 0.16);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.36),
          inset 0 1px 0 rgba(var(--obs-top-glow-rgb), 0.24);
      }

      /* 卡片顶部柔和节日微光细边 */
      #theme-matery[data-festival] .ios-glass-card::after {
        content: '';
        position: absolute;
        top: 0;
        left: 12%;
        right: 12%;
        height: 1px;
        pointer-events: none;
        background: linear-gradient(
          90deg,
          transparent,
          rgba(var(--obs-top-glow-rgb), 0.55) 35%,
          rgba(var(--obs-bottom-glow-rgb), 0.5) 65%,
          transparent
        );
        opacity: 0.78;
      }

      /* 圣诞卡片顶部淡淡冰霜微光 */
      #theme-matery[data-festival='christmas'] .ios-glass-card::after {
        height: 2px;
        left: 8%;
        right: 8%;
        background: linear-gradient(
          90deg,
          transparent,
          rgba(224, 242, 254, 0.65) 30%,
          rgba(186, 230, 253, 0.8) 50%,
          rgba(224, 242, 254, 0.65) 70%,
          transparent
        );
      }

      /* 文章详情主体、公告、目录等大型毛玻璃容器的克制节日氛围 */
      #theme-matery[data-festival] .ios-glass {
        border-color: rgba(var(--obs-top-glow-rgb), 0.18);
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.36),
          inset 0 1px 0 rgba(var(--obs-top-glow-rgb), 0.26);
        background-image: radial-gradient(
            520px 180px at 50% 0%,
            rgba(var(--obs-top-glow-rgb), 0.08),
            transparent 72%
          ),
          linear-gradient(
            155deg,
            rgba(32, 35, 46, 0.62) 0%,
            rgba(16, 18, 24, 0.74) 100%
          );
      }

      /* 文章详情页头图节日氛围薄纱 */
      #theme-matery[data-festival] .post-hero-festival-veil {
        background: radial-gradient(
            780px 320px at 50% 18%,
            rgba(var(--obs-top-glow-rgb), 0.26),
            transparent 70%
          ),
          radial-gradient(
            520px 260px at 82% 85%,
            rgba(var(--obs-bottom-glow-rgb), 0.18),
            transparent 70%
          ),
          linear-gradient(180deg, rgba(11, 12, 16, 0.22) 0%, #0b0c10 100%);
      }

      #theme-matery[data-festival] .post-hero-festival h1 {
        text-shadow: 0 4px 24px rgba(var(--obs-top-glow-rgb), 0.42);
      }

      /* 文章正文引用块、链接下划线微弱呼应节日色 */
      #theme-matery[data-festival] #notion-article blockquote {
        border-left-color: var(--obs-accent);
        background: rgba(var(--obs-top-glow-rgb), 0.06);
      }

      /* 页脚顶部细微节日流光分隔线 */
      #theme-matery[data-festival] footer {
        border-top-color: rgba(var(--obs-top-glow-rgb), 0.22);
        background-image: radial-gradient(
          640px 140px at 50% 0%,
          rgba(var(--obs-top-glow-rgb), 0.09),
          transparent 75%
        );
      }

      #theme-matery .spotlight-card:hover::before {
        opacity: 1;
      }

      /* ====== Linkeo 风格导航滚轮字符翻转 ====== */
      #theme-matery .nav-roll {
        display: inline-flex;
        align-items: center;
        overflow: hidden;
        line-height: 1.25;
      }

      #theme-matery .nav-letter {
        position: relative;
        display: inline-grid;
        overflow: hidden;
        vertical-align: top;
      }

      #theme-matery .nav-letter > span {
        grid-area: 1 / 1;
        transition: transform 330ms var(--spring-snap), opacity 220ms ease;
        transition-delay: calc(var(--i, 0) * 16ms);
      }

      #theme-matery .nav-letter > span:last-child {
        transform: translateY(130%) scaleY(1.2);
        color: var(--obs-accent);
      }

      #theme-matery .nav-roll:hover .nav-letter > span:first-child,
      #theme-matery .group:hover .nav-letter > span:first-child {
        transform: translateY(-130%) scaleY(1.2);
      }

      #theme-matery .nav-roll:hover .nav-letter > span:last-child,
      #theme-matery .group:hover .nav-letter > span:last-child {
        transform: translateY(0) scaleY(1);
      }

      /* Hero 磁力字符（用对称 padding/负 margin 扩展渐变绘制盒，避免 g/y/p/q/j 等下伸部在 background-clip:text 下被裁剪） */
      #theme-matery .hero-letter {
        display: inline-block;
        padding-block: 0.18em;
        margin-block: -0.18em;
        padding-inline: 0.02em;
        margin-inline: -0.02em;
        will-change: transform;
        transition: transform 280ms var(--spring-out), color 220ms ease;
      }

      /* ====== Hero 节日标题流光、专属背光与微动效（首屏直接可见，无 opacity:0 闪烁） ====== */
      #theme-matery .hero-festival-aura {
        width: 24rem;
        height: 8.5rem;
        border-radius: 9999px;
        filter: blur(46px);
        opacity: 0.72;
        pointer-events: none;
      }

      @media (min-width: 768px) {
        #theme-matery .hero-festival-aura {
          width: 36rem;
          height: 11rem;
        }
      }

      #theme-matery .hero-festival-aura-christmas {
        background: radial-gradient(
          ellipse,
          rgba(147, 197, 253, 0.34) 0%,
          rgba(224, 242, 254, 0.14) 48%,
          transparent 75%
        );
      }

      #theme-matery .hero-festival-aura-new-year {
        background: radial-gradient(
          ellipse,
          rgba(251, 191, 36, 0.34) 0%,
          rgba(248, 113, 113, 0.16) 46%,
          transparent 75%
        );
      }

      #theme-matery .hero-festival-aura-spring-festival {
        background: radial-gradient(
          ellipse,
          rgba(220, 38, 38, 0.34) 0%,
          rgba(245, 158, 11, 0.22) 48%,
          transparent 76%
        );
      }

      #theme-matery .hero-festival-aura-halloween {
        background: radial-gradient(
          ellipse,
          rgba(139, 92, 246, 0.38) 0%,
          rgba(249, 115, 22, 0.18) 52%,
          transparent 76%
        );
      }

      #theme-matery .hero-festival-aura-mid-autumn {
        background: radial-gradient(
          ellipse,
          rgba(254, 240, 138, 0.26) 0%,
          rgba(226, 232, 240, 0.14) 50%,
          transparent 75%
        );
      }

      #theme-matery .hero-festival-aura-sakura {
        background: radial-gradient(
          ellipse,
          rgba(244, 114, 182, 0.32) 0%,
          rgba(251, 207, 232, 0.16) 50%,
          transparent 76%
        );
      }

      #theme-matery .hero-festival-aura-coder-day {
        background: radial-gradient(
          ellipse,
          rgba(16, 185, 129, 0.32) 0%,
          rgba(6, 182, 212, 0.16) 50%,
          transparent 75%
        );
      }

      /* 节日标题文字渐变（应用在每个字符上以完美兼容磁力位移） */
      #theme-matery .hero-festival-title[class*='hero-festival-title-'] .hero-letter {
        background-size: 240% 100%;
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
      }

      #theme-matery .hero-festival-title-christmas {
        filter: drop-shadow(0 0 18px rgba(147, 197, 253, 0.32));
      }
      #theme-matery .hero-festival-title-christmas .hero-letter {
        background-image: linear-gradient(
          110deg,
          #ffffff 12%,
          #e0f2fe 36%,
          #93c5fd 52%,
          #f8fafc 74%,
          #ffffff 92%
        );
      }

      #theme-matery .hero-festival-title-new-year {
        filter: drop-shadow(0 0 22px rgba(251, 191, 36, 0.34));
      }
      #theme-matery .hero-festival-title-new-year .hero-letter {
        background-image: linear-gradient(
          110deg,
          #fffbeb 10%,
          #fde68a 34%,
          #f59e0b 50%,
          #fef3c7 70%,
          #ffffff 92%
        );
      }

      #theme-matery .hero-festival-title-spring-festival {
        filter: drop-shadow(0 0 22px rgba(239, 68, 68, 0.36));
      }
      #theme-matery .hero-festival-title-spring-festival .hero-letter {
        background-image: linear-gradient(
          110deg,
          #fffbeb 8%,
          #fcd34d 32%,
          #f97316 50%,
          #fde68a 72%,
          #fff7ed 92%
        );
      }

      #theme-matery .hero-festival-title-halloween {
        filter: drop-shadow(0 0 20px rgba(167, 139, 250, 0.42));
      }
      #theme-matery .hero-festival-title-halloween .hero-letter {
        background-image: linear-gradient(
          110deg,
          #f5f3ff 12%,
          #ddd6fe 36%,
          #fb923c 52%,
          #c4b5fd 72%,
          #f5f3ff 92%
        );
      }

      #theme-matery .hero-festival-title-mid-autumn {
        filter: drop-shadow(0 0 20px rgba(254, 240, 138, 0.34));
      }
      #theme-matery .hero-festival-title-mid-autumn .hero-letter {
        background-image: linear-gradient(
          110deg,
          #ffffff 12%,
          #fef9c3 38%,
          #fde047 52%,
          #f1f5f9 74%,
          #ffffff 92%
        );
      }

      #theme-matery .hero-festival-title-sakura {
        filter: drop-shadow(0 0 20px rgba(244, 114, 182, 0.34));
      }
      #theme-matery .hero-festival-title-sakura .hero-letter {
        background-image: linear-gradient(
          110deg,
          #ffffff 12%,
          #fce7f3 36%,
          #f472b6 52%,
          #fbcfe8 74%,
          #fff1f2 92%
        );
      }

      #theme-matery .hero-festival-title-coder-day {
        filter: drop-shadow(0 0 18px rgba(52, 211, 153, 0.36));
      }
      #theme-matery .hero-festival-title-coder-day .hero-letter {
        background-image: linear-gradient(
          110deg,
          #ecfdf5 12%,
          #a7f3d0 38%,
          #34d399 52%,
          #67e8f9 72%,
          #ecfdf5 92%
        );
      }

      #theme-matery .hero-santa-hat {
        transform: rotate(-14deg);
        transform-origin: 20% 80%;
      }

      #theme-matery .hero-lantern-sway,
      #theme-matery .hero-lantern-sway-delay {
        transform-origin: 50% 0%;
      }

      @keyframes hero-shimmer-flow {
        0% {
          background-position: 140% 50%;
        }
        100% {
          background-position: -100% 50%;
        }
      }

      @keyframes hero-aura-breathe {
        0%,
        100% {
          opacity: 0.62;
          transform: scale(0.98);
        }
        50% {
          opacity: 0.88;
          transform: scale(1.04);
        }
      }

      @keyframes hero-hat-bob {
        0%,
        100% {
          transform: rotate(-14deg) translateY(0);
        }
        50% {
          transform: rotate(-9deg) translateY(-2.5px);
        }
      }

      @keyframes hero-lantern-swing {
        0%,
        100% {
          transform: rotate(-5deg);
        }
        50% {
          transform: rotate(5deg);
        }
      }

      @keyframes hero-twinkle-star {
        0%,
        100% {
          opacity: 0.45;
          transform: scale(0.85);
        }
        50% {
          opacity: 1;
          transform: scale(1.15);
        }
      }

      @keyframes hero-ghost-wave {
        0%,
        100% {
          translate: 0 0;
        }
        50% {
          translate: 0 -4px;
        }
      }

      @keyframes hero-sakura-tremor {
        0%,
        100% {
          transform: rotate(-6deg) scale(1);
        }
        50% {
          transform: rotate(8deg) scale(1.06);
        }
      }

      @keyframes hero-cursor-blink {
        0%,
        49% {
          opacity: 1;
        }
        50%,
        100% {
          opacity: 0.12;
        }
      }

      @keyframes hero-coder-glitch {
        0%,
        92%,
        100% {
          text-shadow: none;
        }
        94% {
          text-shadow: -2px 0 rgba(52, 211, 153, 0.75),
            2px 0 rgba(56, 189, 248, 0.75);
        }
        96% {
          text-shadow: 2px 0 rgba(52, 211, 153, 0.6),
            -2px 0 rgba(56, 189, 248, 0.6);
        }
      }

      @media (prefers-reduced-motion: no-preference) {
        #theme-matery .hero-festival-title[class*='hero-festival-title-'] .hero-letter {
          animation: hero-shimmer-flow 6.5s ease-in-out infinite;
        }

        #theme-matery .hero-festival-aura {
          animation: hero-aura-breathe 5.5s ease-in-out infinite;
        }

        #theme-matery .hero-santa-hat {
          animation: hero-hat-bob 3.6s ease-in-out infinite;
        }

        #theme-matery .hero-lantern-sway {
          animation: hero-lantern-swing 4.2s ease-in-out infinite;
        }

        #theme-matery .hero-lantern-sway-delay {
          animation: hero-lantern-swing 4.2s ease-in-out 1.4s infinite;
        }

        #theme-matery .hero-twinkle {
          transform-box: fill-box;
          transform-origin: center;
          animation: hero-twinkle-star 3s ease-in-out infinite;
        }

        #theme-matery .hero-twinkle-delay {
          transform-box: fill-box;
          transform-origin: center;
          animation: hero-twinkle-star 3.4s ease-in-out 1.2s infinite;
        }

        #theme-matery .hero-festival-title-halloween .hero-letter {
          animation: hero-shimmer-flow 6.5s ease-in-out infinite,
            hero-ghost-wave 3.4s ease-in-out calc(var(--char-i, 0) * 120ms)
              infinite;
        }

        #theme-matery .hero-sakura-bloom {
          animation: hero-sakura-tremor 4.4s ease-in-out infinite;
        }

        #theme-matery .hero-sakura-bloom-delay {
          animation: hero-sakura-tremor 4.8s ease-in-out 1.2s infinite;
        }

        #theme-matery .hero-coder-cursor {
          animation: hero-cursor-blink 1.1s steps(1, end) infinite;
        }

        #theme-matery .hero-festival-title-coder-day {
          animation: hero-coder-glitch 6s linear infinite;
        }
      }

      /* 用户手动点击暂停节日效果时，同步停止标题与饰件 CSS 关键帧动效 */
      #theme-matery[data-festival-paused='true'] .hero-letter,
      #theme-matery[data-festival-paused='true'] .hero-festival-aura,
      #theme-matery[data-festival-paused='true'] .hero-santa-hat,
      #theme-matery[data-festival-paused='true'] .hero-lantern-sway,
      #theme-matery[data-festival-paused='true'] .hero-lantern-sway-delay,
      #theme-matery[data-festival-paused='true'] .hero-twinkle,
      #theme-matery[data-festival-paused='true'] .hero-twinkle-delay,
      #theme-matery[data-festival-paused='true'] .hero-sakura-bloom,
      #theme-matery[data-festival-paused='true'] .hero-sakura-bloom-delay,
      #theme-matery[data-festival-paused='true'] .hero-coder-cursor,
      #theme-matery[data-festival-paused='true'] .hero-festival-title-coder-day {
        animation: none !important;
      }

      /* 轻盈入场（替换旧版 2s 全屏模糊阻塞） */
      @keyframes obsidian-rise {
        from {
          opacity: 0;
          transform: translateY(14px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      #theme-matery .obsidian-enter {
        animation: obsidian-rise 520ms var(--spring-out) both;
      }

      #theme-matery .obsidian-enter-delay-1 {
        animation: obsidian-rise 560ms var(--spring-out) 90ms both;
      }

      #theme-matery .obsidian-enter-delay-2 {
        animation: obsidian-rise 600ms var(--spring-out) 180ms both;
      }

      /* 评论区 & 搜索区统一采用 Obsidian iOS 玻璃质感 */
      #theme-matery input[type='search']::-webkit-search-cancel-button {
        display: none;
      }

      #theme-matery .matery-comment-shell {
        position: relative;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.11);
        border-radius: 1.5rem;
        background: linear-gradient(
          150deg,
          rgba(26, 29, 38, 0.68),
          rgba(12, 14, 20, 0.78)
        );
        -webkit-backdrop-filter: blur(18px) saturate(160%);
        backdrop-filter: blur(18px) saturate(160%);
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.34),
          inset 0 1px 0 rgba(255, 255, 255, 0.12);
      }

      #theme-matery[data-festival] .matery-comment-shell {
        border-color: rgba(var(--obs-top-glow-rgb), 0.22);
        background-image: radial-gradient(
            480px 140px at 50% 0%,
            rgba(var(--obs-top-glow-rgb), 0.12),
            transparent 72%
          ),
          radial-gradient(
            320px 120px at 90% 100%,
            rgba(var(--obs-bottom-glow-rgb), 0.08),
            transparent 72%
          ),
          linear-gradient(
            150deg,
            rgba(26, 29, 38, 0.68),
            rgba(12, 14, 20, 0.8)
          );
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.36),
          inset 0 1px 0 rgba(var(--obs-top-glow-rgb), 0.3);
      }

      #theme-matery[data-festival] .matery-comment-shell::before {
        content: '';
        position: absolute;
        top: 0;
        left: 10%;
        right: 10%;
        height: 1.5px;
        pointer-events: none;
        background: linear-gradient(
          90deg,
          transparent,
          rgba(var(--obs-top-glow-rgb), 0.65) 35%,
          rgba(var(--obs-bottom-glow-rgb), 0.6) 65%,
          transparent
        );
      }

      #theme-matery .matery-comment-shell .comment {
        margin-top: 0;
      }

      #theme-matery [data-waline] {
        --waline-white: #f8fafc;
        --waline-color: rgba(244, 244, 246, 0.92);
        --waline-light-grey: rgba(152, 155, 168, 0.82);
        --waline-dark-grey: rgba(203, 213, 225, 0.9);
        --waline-theme-color: var(--obs-accent, #f5b749);
        --waline-active-color: var(--obs-accent, #fbcf75);
        --waline-bg-color: rgba(11, 12, 16, 0.42);
        --waline-bg-color-light: rgba(255, 255, 255, 0.06);
        --waline-bg-color-hover: rgba(var(--obs-top-glow-rgb), 0.14);
        --waline-border-color: rgba(var(--obs-top-glow-rgb), 0.18);
        --waline-info-bg-color: rgba(255, 255, 255, 0.06);
        --waline-info-color: rgba(152, 155, 168, 0.9);
        --waline-box-shadow: 0 18px 48px rgba(0, 0, 0, 0.28);
      }

      /* 修复 0 条评论时 Waline 空列表残留的骨架占位块 */
      #theme-matery [data-waline] .wl-empty {
        padding: 1.5rem 0;
        color: var(--obs-text-muted);
      }

      #theme-matery [data-waline] .wl-panel {
        overflow: hidden;
        margin: 0;
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 1.25rem;
        background: rgba(14, 16, 22, 0.56);
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.24),
          inset 0 1px 0 rgba(255, 255, 255, 0.08);
      }

      #theme-matery [data-waline] .wl-header {
        gap: 0.5rem;
        padding: 0.65rem;
        border-bottom: 0;
      }

      #theme-matery [data-waline] .wl-header-item {
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 999px;
        background: rgba(22, 24, 32, 0.68);
        transition: border-color 180ms ease, background 180ms ease;
      }

      #theme-matery [data-waline] .wl-header-item:focus-within {
        border-color: rgba(245, 183, 73, 0.72);
        background: rgba(30, 33, 44, 0.8);
      }

      #theme-matery [data-waline] .wl-header label {
        color: rgba(203, 213, 225, 0.82);
      }

      #theme-matery [data-waline] .wl-header input {
        color: rgba(248, 250, 252, 0.95);
      }

      #theme-matery [data-waline] .wl-editor {
        box-sizing: border-box;
        width: calc(100% - 2rem);
        margin: 0.35rem 1rem 0.75rem;
        padding: 0.9rem 1rem;
        border: 1px solid rgba(255, 255, 255, 0.11);
        border-radius: 1rem;
        background: rgba(20, 22, 30, 0.62);
        color: rgba(248, 250, 252, 0.95);
      }

      #theme-matery [data-waline] .wl-editor:focus,
      #theme-matery [data-waline] .wl-input:focus {
        border-color: rgba(245, 183, 73, 0.72);
        background: rgba(28, 31, 42, 0.76);
        box-shadow: 0 0 0 3px rgba(245, 183, 73, 0.14);
      }

      #theme-matery [data-waline] .wl-btn {
        border-color: rgba(255, 255, 255, 0.14);
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.06);
      }

      #theme-matery [data-waline] .wl-btn.primary {
        border-color: rgba(245, 183, 73, 0.8);
        background: linear-gradient(135deg, #f5b749, #e59a24);
        color: #121214;
        font-weight: 600;
        box-shadow: 0 8px 24px rgba(245, 183, 73, 0.25);
      }

      #theme-matery [data-waline] .wl-card-item {
        margin-bottom: 0.75rem;
        padding: 0.85rem;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 1rem;
        background: rgba(16, 18, 24, 0.45);
      }

      #theme-matery [data-waline] .wl-card {
        border-bottom: 0;
      }

      @media (max-width: 580px) {
        #theme-matery .matery-comment-shell {
          margin-left: 0;
          margin-right: 0;
          padding: 1rem 0.8rem;
          border-radius: 1.25rem;
        }

        #theme-matery [data-waline] .wl-header-item {
          width: 100%;
          margin-bottom: 0.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.12);
        }

        #theme-matery [data-waline] .wl-header-item:last-child {
          margin-bottom: 0;
        }
      }

      /* 公告栏强制高对比度亮色文字（覆盖 react-notion-x 默认深色字变量） */
      #theme-matery #announcement-content,
      #theme-matery #announcement-content .notion,
      #theme-matery #announcement-content .notion-text,
      #theme-matery #announcement-content .notion-page,
      #theme-matery #announcement-content p,
      #theme-matery #announcement-content span {
        color: #f4f4f6 !important;
      }

      #theme-matery #announcement-content b,
      #theme-matery #announcement-content strong {
        color: #ffffff !important;
      }

      /* ====== Matery 常驻 Obsidian 暗黑正文高对比度变量（兼容 html 无 .dark 类时的浅色/自动模式） ====== */
      #theme-matery {
        --fg-color: rgba(244, 244, 246, 0.92) !important;
        --fg-color-0: rgba(255, 255, 255, 0.1);
        --fg-color-1: rgba(255, 255, 255, 0.18);
        --fg-color-2: rgba(226, 232, 240, 0.56);
        --fg-color-3: rgba(226, 232, 240, 0.72);
        --fg-color-4: #ffffff;
        --fg-color-5: rgba(255, 255, 255, 0.04);
        --fg-color-6: rgba(244, 244, 246, 0.88);
        --fg-color-icon: rgba(244, 244, 246, 0.9);

        --bg-color: #12141c;
        --bg-color-0: rgba(255, 255, 255, 0.08);
        --bg-color-1: rgba(255, 255, 255, 0.06);
        --bg-color-2: rgba(255, 255, 255, 0.14);

        /* 暗底高可读 Notion 语义文字色 */
        --notion-red: #fca5a5;
        --notion-pink: #f9a8d4;
        --notion-blue: #93c5fd;
        --notion-purple: #c4b5fd;
        --notion-teal: #5eead4;
        --notion-yellow: #fde047;
        --notion-orange: #fdba74;
        --notion-brown: #d6b8a2;
        --notion-gray: #9ca3af;

        /* 暗底半透 Notion 背景高亮色（防止浅色高亮底配白字发虚） */
        --notion-red_background: rgba(239, 68, 68, 0.22);
        --notion-pink_background: rgba(236, 72, 153, 0.22);
        --notion-blue_background: rgba(59, 130, 246, 0.22);
        --notion-purple_background: rgba(139, 92, 246, 0.22);
        --notion-teal_background: rgba(20, 184, 166, 0.22);
        --notion-yellow_background: rgba(234, 179, 8, 0.22);
        --notion-orange_background: rgba(249, 115, 22, 0.22);
        --notion-brown_background: rgba(161, 136, 127, 0.24);
        --notion-gray_background: rgba(148, 163, 184, 0.18);
        --notion-green_background: rgba(34, 197, 94, 0.2);
        --notion-default_background: rgba(255, 255, 255, 0.08);

        --notion-red_background_co: rgba(239, 68, 68, 0.16);
        --notion-pink_background_co: rgba(236, 72, 153, 0.16);
        --notion-blue_background_co: rgba(59, 130, 246, 0.16);
        --notion-purple_background_co: rgba(139, 92, 246, 0.16);
        --notion-teal_background_co: rgba(20, 184, 166, 0.16);
        --notion-yellow_background_co: rgba(234, 179, 8, 0.16);
        --notion-orange_background_co: rgba(249, 115, 22, 0.16);
        --notion-brown_background_co: rgba(161, 136, 127, 0.18);
        --notion-gray_background_co: rgba(148, 163, 184, 0.14);
        --notion-green_background_co: rgba(34, 197, 94, 0.16);
        --notion-default_background_co: rgba(255, 255, 255, 0.06);
      }

      #theme-matery #notion-article,
      #theme-matery #notion-article .notion,
      #theme-matery #notion-article .notion-text,
      #theme-matery #notion-article .notion-list,
      #theme-matery #notion-article .notion-toggle,
      #theme-matery #notion-article .notion-simple-table-cell {
        color: rgba(241, 243, 248, 0.92);
      }

      #theme-matery #notion-article .notion-h,
      #theme-matery #notion-article .notion-h-title,
      #theme-matery #notion-article h1,
      #theme-matery #notion-article h2,
      #theme-matery #notion-article h3,
      #theme-matery #notion-article h4,
      #theme-matery #notion-article b,
      #theme-matery #notion-article strong {
        color: #ffffff;
      }

      #theme-matery #notion-article .notion-asset-caption {
        color: rgba(203, 213, 225, 0.72);
      }

      #theme-matery #notion-article .notion-quote {
        color: rgba(241, 245, 249, 0.9);
        border-left-color: var(--obs-accent);
        background: rgba(255, 255, 255, 0.05);
      }

      #theme-matery #notion-article .notion-callout {
        color: rgba(241, 245, 249, 0.92);
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.06);
      }

      #theme-matery #notion-article .notion-callout .notion-callout-text,
      #theme-matery #notion-article .notion-callout .notion-text {
        color: rgba(241, 245, 249, 0.92) !important;
      }

      #theme-matery #notion-article .notion-inline-code {
        color: #fcd34d;
        background: rgba(255, 255, 255, 0.09);
      }

      #theme-matery #notion-article .notion-hr {
        border-top-color: rgba(255, 255, 255, 0.12);
      }

      #theme-matery #notion-article .notion-bookmark {
        border-color: rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.04);
      }

      #theme-matery #notion-article .notion-bookmark-title,
      #theme-matery #notion-article .notion-bookmark-link-text {
        color: #f4f4f6;
      }

      #theme-matery #notion-article .notion-bookmark-description {
        color: rgba(203, 213, 225, 0.78);
      }

      /* 封面渐变遮罩 */
      #theme-matery .header-cover::before {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(
          to bottom,
          rgba(11, 12, 16, 0.52) 0%,
          rgba(11, 12, 16, 0.2) 25%,
          rgba(11, 12, 16, 0.3) 70%,
          rgba(11, 12, 16, 0.88) 100%
        );
      }

      /* 滚动条 */
      ::-webkit-scrollbar {
        width: 8px;
        height: 6px;
      }

      ::-webkit-scrollbar-track {
        background: transparent;
      }

      ::-webkit-scrollbar-thumb {
        background-color: rgba(255, 255, 255, 0.18);
        border-radius: 999px;
      }

      ::-webkit-scrollbar-thumb:hover {
        background-color: rgba(245, 183, 73, 0.55);
      }

      @media (prefers-reduced-motion: reduce) {
        #theme-matery .obsidian-enter,
        #theme-matery .obsidian-enter-delay-1,
        #theme-matery .obsidian-enter-delay-2 {
          animation: none;
          opacity: 1;
          transform: none;
        }

        #theme-matery .nav-letter > span,
        #theme-matery .ios-glass-card,
        #theme-matery .hero-letter {
          transition: none;
        }
      }
    `}</style>
  )
}

export { Style }
