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
        --spring-out: cubic-bezier(0.22, 1, 0.36, 1);
        --spring-snap: cubic-bezier(0.22, 0.72, 0.27, 1);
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
            rgba(110, 139, 255, 0.14),
            transparent 65%
          ),
          linear-gradient(180deg, #0b0c10 0%, #0d0f15 55%, #090a0e 100%);
        --mx: 50vw;
        --my: 35vh;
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
          rgba(110, 139, 255, 0.26) 0%,
          rgba(110, 139, 255, 0) 72%
        );
      }

      .obsidian-orb-amber {
        width: 34rem;
        height: 28rem;
        bottom: -8rem;
        right: 6%;
        background: radial-gradient(
          circle,
          rgba(245, 183, 73, 0.16) 0%,
          rgba(245, 183, 73, 0) 72%
        );
      }

      .obsidian-cursor-glow {
        position: absolute;
        inset: 0;
        background: radial-gradient(
          520px circle at var(--mx) var(--my),
          rgba(110, 139, 255, 0.085),
          rgba(245, 183, 73, 0.045) 38%,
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
        border-color: rgba(245, 183, 73, 0.34);
        box-shadow: 0 24px 52px rgba(0, 0, 0, 0.48),
          0 0 0 1px rgba(245, 183, 73, 0.14),
          inset 0 1px 0 rgba(255, 255, 255, 0.18);
      }

      /* 鼠标追踪聚光边框（Spotlight Overlay） */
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
          rgba(245, 183, 73, 0.13),
          rgba(110, 139, 255, 0.06) 40%,
          transparent 72%
        );
        z-index: 1;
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

      /* Hero 磁力字符 */
      #theme-matery .hero-letter {
        display: inline-block;
        will-change: transform;
        transition: transform 280ms var(--spring-out), color 220ms ease;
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

      #theme-matery .matery-comment-shell .comment {
        margin-top: 0;
      }

      #theme-matery [data-waline] {
        --waline-white: #f8fafc;
        --waline-color: rgba(244, 244, 246, 0.92);
        --waline-light-grey: rgba(152, 155, 168, 0.82);
        --waline-dark-grey: rgba(203, 213, 225, 0.9);
        --waline-theme-color: #f5b749;
        --waline-active-color: #fbcf75;
        --waline-bg-color: rgba(11, 12, 16, 0.42);
        --waline-bg-color-light: rgba(255, 255, 255, 0.06);
        --waline-bg-color-hover: rgba(255, 255, 255, 0.1);
        --waline-border-color: rgba(255, 255, 255, 0.11);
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
