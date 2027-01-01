import { getGlobalData } from '@/lib/db/SiteDataApi'
import { resolveServerFestivalConfig } from '@/lib/server/festival'

/**
 * 服务端节日氛围配置下发接口
 * - 优先合并 Notion「配置中心」> 服务端环境变量 > conf/festival.config.js
 * - 解决 SSG/ISR 页面跨零点或改配置后的缓存延迟，Web 端零日期/规则计算
 */
export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return res.status(405).json({ ok: false, message: 'Method Not Allowed' })
  }

  let notionConfig = null
  try {
    const data = await getGlobalData({ from: 'api-festival' })
    notionConfig = data?.NOTION_CONFIG || null
  } catch (error) {
    console.warn('[api/festival] fallback to server config:', error?.message)
  }

  const festival = resolveServerFestivalConfig({ notionConfig })

  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=300, stale-while-revalidate=600'
  )

  if (req.method === 'HEAD') {
    return res.status(200).end()
  }

  return res.status(200).json({
    ok: true,
    festival
  })
}
