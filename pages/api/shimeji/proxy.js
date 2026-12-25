import { rateLimit } from '@/lib/server/apiSecurity'

const SAFE_MODEL_PATH =
  /^\/isHarryh\/Ark-Models\/(?:refs\/heads\/main|main)\/(?:models\/(?:[a-zA-Z0-9_./-]|%[0-9a-fA-F]{2})+|models_data\.json)$/

export function allowedModelUrl(raw) {
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' || url.username || url.password || url.port)
      return null
    if (url.pathname.includes('..') || url.pathname.includes('%2e')) return null
    const model =
      url.hostname === 'raw.githubusercontent.com' &&
      SAFE_MODEL_PATH.test(url.pathname)
    const catalog =
      url.hostname === 'api.github.com' &&
      url.pathname === '/repos/isHarryh/Ark-Models/contents/models'
    return (model || catalog) && !url.search && !url.hash ? url : null
  } catch {
    return null
  }
}

function buildFallbackUrls(url) {
  const candidates = [url.toString()]
  if (url.hostname === 'raw.githubusercontent.com') {
    const rel = url.pathname.replace(
      /^\/isHarryh\/Ark-Models\/(?:refs\/heads\/main|main)\//,
      ''
    )
    if (rel !== url.pathname) {
      candidates.push(`https://cdn.jsdelivr.net/gh/isHarryh/Ark-Models@main/${rel}`)
    }
  }
  return candidates
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end()
  const url = typeof req.query.url === 'string' && allowedModelUrl(req.query.url)
  if (!url) return res.status(400).json({ error: 'Unsupported model resource.' })
  if (!(await rateLimit(req, res, 'model', 120))) return

  const candidates = buildFallbackUrls(url)
  let response = null
  for (const target of candidates) {
    try {
      const resp = await fetch(target, {
        redirect: 'error',
        signal: AbortSignal.timeout(15000),
        headers: { 'User-Agent': 'NotionNext-Shimeji/1.0' }
      })
      if (resp.ok) {
        response = resp
        break
      }
      await resp.body?.cancel()
    } catch {
      // Try next mirror candidate
    }
  }

  if (!response) {
    return res.status(502).json({ error: 'Model resource unavailable.' })
  }

  try {
    const max = 20 * 1024 * 1024
    if (Number(response.headers.get('content-length')) > max) {
      await response.body?.cancel()
      return res.status(413).end()
    }
    const chunks = []
    let size = 0
    for await (const chunk of response.body) {
      size += chunk.length
      if (size > max) return res.status(413).end()
      chunks.push(Buffer.from(chunk))
    }
    const isJson =
      url.hostname === 'api.github.com' || /\.json$/i.test(url.pathname)
    res.setHeader(
      'Content-Type',
      isJson
        ? 'application/json; charset=utf-8'
        : /\.png$/i.test(url.pathname)
          ? 'image/png'
          : 'application/octet-stream'
    )
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader(
      'Cache-Control',
      'public, s-maxage=86400, stale-while-revalidate=604800, max-age=3600'
    )
    return res.send(Buffer.concat(chunks))
  } catch {
    return res.status(502).json({ error: 'Model resource unavailable.' })
  }
}
