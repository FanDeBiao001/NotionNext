/**
 * 国际与传统节日氛围主题配置（服务端解析并下发，Web 端零感知）
 * 配置优先级：Notion「配置中心」 > 服务端环境变量 > 本文件默认值
 *
 * 支持的节日 ID：
 * - christmas        圣诞飘雪（12/20 - 12/26）
 * - new-year         跨年礼花（12/31 - 01/03）
 * - spring-festival  春节鎏金（农历腊月廿八 - 正月十五）
 * - halloween        万圣幽紫（10/29 - 11/01）
 * - mid-autumn       中秋孔明灯（农历八月十四 - 八月十六）
 * - sakura           春季樱花（03/20 - 04/15）
 * - coder-day        1024 程序员节（10/24）
 */
module.exports = {
  // 节日主题模式：'auto'（自动按日期匹配）| 'off'（关闭）| 指定节日 ID（强制生效）
  FESTIVAL_MODE: process.env.FESTIVAL_MODE || 'auto',

  // auto 模式下参与自动匹配的节日列表（逗号分隔或数组）
  FESTIVAL_ENABLED_LIST:
    process.env.FESTIVAL_ENABLED_LIST ||
    'christmas,new-year,spring-festival,halloween,mid-autumn,sakura,coder-day',

  // auto 模式下非节日日期的回退状态：'none'（默认 Obsidian 风格）或指定节日 ID（如 'christmas'）
  FESTIVAL_FALLBACK: process.env.FESTIVAL_FALLBACK || 'none',

  // 服务端判定日期使用的标准时区
  FESTIVAL_TIMEZONE: process.env.FESTIVAL_TIMEZONE || 'Asia/Shanghai',

  // 是否开启边缘微装饰层（如圣诞积雪、万圣薄雾、春节底边暖金微光）
  FESTIVAL_EDGE_EFFECT: process.env.FESTIVAL_EDGE_EFFECT !== 'false',

  // 文章详情页是否保留边缘装饰层（默认开启，正文 z-10 保持清晰不遮挡，可按需设为 false）
  FESTIVAL_ARTICLE_EDGE_EFFECT:
    process.env.FESTIVAL_ARTICLE_EDGE_EFFECT !== 'false',

  // 是否允许 URL 参数 ?festival=xxx 临时预览节日效果
  FESTIVAL_ALLOW_PREVIEW: process.env.FESTIVAL_ALLOW_PREVIEW !== 'false',

  // 可选自定义时间窗 JSON，例如：[{"id":"christmas","start":"12-15","end":"12-28"}]
  FESTIVAL_CUSTOM_SCHEDULE: process.env.FESTIVAL_CUSTOM_SCHEDULE || ''
}
