import BLOG from '@/blog.config'

export const FESTIVAL_CATALOG = {
  christmas: {
    id: 'christmas',
    label: '圣诞飘雪',
    icon: 'fa-snowflake'
  },
  'new-year': {
    id: 'new-year',
    label: '跨年礼花',
    icon: 'fa-sparkles'
  },
  'spring-festival': {
    id: 'spring-festival',
    label: '春节鎏金',
    icon: 'fa-fire'
  },
  halloween: {
    id: 'halloween',
    label: '万圣幽紫',
    icon: 'fa-moon'
  },
  'mid-autumn': {
    id: 'mid-autumn',
    label: '中秋孔明灯',
    icon: 'fa-moon'
  },
  sakura: {
    id: 'sakura',
    label: '春季樱花',
    icon: 'fa-fan'
  },
  'coder-day': {
    id: 'coder-day',
    label: '1024 程序员节',
    icon: 'fa-terminal'
  }
}

export const VALID_FESTIVAL_IDS = Object.keys(FESTIVAL_CATALOG)

// 2025-2040 精确农历正月初一（春节）公历日期 [month, day]
const SPRING_FESTIVAL_DATES = {
  2025: [1, 29],
  2026: [2, 17],
  2027: [2, 7],
  2028: [1, 26],
  2029: [2, 13],
  2030: [2, 2],
  2031: [1, 23],
  2032: [2, 11],
  2033: [1, 31],
  2034: [2, 19],
  2035: [2, 8],
  2036: [1, 28],
  2037: [2, 15],
  2038: [2, 4],
  2039: [1, 24],
  2040: [2, 12]
}

// 2025-2040 精确农历八月十五（中秋）公历日期 [month, day]
const MID_AUTUMN_DATES = {
  2025: [10, 6],
  2026: [9, 25],
  2027: [9, 15],
  2028: [10, 3],
  2029: [9, 22],
  2030: [9, 12],
  2031: [10, 1],
  2032: [9, 19],
  2033: [9, 8],
  2034: [9, 27],
  2035: [9, 16],
  2036: [10, 4],
  2037: [9, 24],
  2038: [9, 13],
  2039: [10, 2],
  2040: [9, 20]
}

// 公历节日固定窗口 [startMonth, startDay, endMonth, endDay]
const GREGORIAN_WINDOWS = [
  { id: 'new-year', start: [12, 31], end: [1, 3] },
  { id: 'christmas', start: [12, 20], end: [12, 26] },
  { id: 'halloween', start: [10, 29], end: [11, 1] },
  { id: 'coder-day', start: [10, 24], end: [10, 24] },
  { id: 'sakura', start: [3, 20], end: [4, 15] }
]

const MS_PER_DAY = 24 * 60 * 60 * 1000

function hasVal(v) {
  return v !== undefined && v !== null && v !== ''
}

function parseBool(value, fallback) {
  if (typeof value === 'boolean') return value
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    if (normalized === 'true' || normalized === '1') return true
    if (normalized === 'false' || normalized === '0') return false
  }
  return fallback
}

function normalizeFestivalId(value) {
  if (typeof value !== 'string') return null
  const key = value.trim().toLowerCase()
  return Object.prototype.hasOwnProperty.call(FESTIVAL_CATALOG, key)
    ? key
    : null
}

function parseEnabledList(raw) {
  if (Array.isArray(raw)) {
    return new Set(raw.map(normalizeFestivalId).filter(Boolean))
  }
  if (typeof raw === 'string' && raw.trim()) {
    return new Set(
      raw
        .split(/[\s,|]+/)
        .map(normalizeFestivalId)
        .filter(Boolean)
    )
  }
  return new Set(VALID_FESTIVAL_IDS)
}

function getServerConfigValue(key, notionConfig, fallback) {
  if (notionConfig && hasVal(notionConfig[key])) {
    return notionConfig[key]
  }
  if (hasVal(process.env[key])) {
    return process.env[key]
  }
  if (hasVal(BLOG[key])) {
    return BLOG[key]
  }
  return fallback
}

function getDatePartsInTimezone(date, timeZone) {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: timeZone || 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })
    const parts = Object.fromEntries(
      formatter.formatToParts(date).map(part => [part.type, part.value])
    )
    return {
      year: Number(parts.year),
      month: Number(parts.month),
      day: Number(parts.day)
    }
  } catch {
    return {
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate()
    }
  }
}

function toUtcDayIndex(year, month, day) {
  return Math.floor(Date.UTC(year, month - 1, day) / MS_PER_DAY)
}

function isMonthDayInRange(month, day, start, end) {
  const cur = month * 100 + day
  const s = start[0] * 100 + start[1]
  const e = end[0] * 100 + end[1]
  if (s <= e) {
    return cur >= s && cur <= e
  }
  // 跨年窗口（如 12/31 - 01/03）
  return cur >= s || cur <= e
}

function parseCustomDateToken(token) {
  if (typeof token !== 'string') return null
  const trimmed = token.trim()
  const fullMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed)
  if (fullMatch) {
    const month = Number(fullMatch[2])
    const day = Number(fullMatch[3])
    if (month < 1 || month > 12 || day < 1 || day > 31) return null
    return {
      year: Number(fullMatch[1]),
      month,
      day
    }
  }
  const mdMatch = /^(\d{1,2})-(\d{1,2})$/.exec(trimmed)
  if (mdMatch) {
    const month = Number(mdMatch[1])
    const day = Number(mdMatch[2])
    if (month < 1 || month > 12 || day < 1 || day > 31) return null
    return {
      year: null,
      month,
      day
    }
  }
  return null
}

function matchCustomSchedule(rawSchedule, dateParts) {
  if (!rawSchedule) return null
  let rules = null
  if (Array.isArray(rawSchedule)) {
    rules = rawSchedule
  } else if (typeof rawSchedule === 'string' && rawSchedule.trim()) {
    try {
      const parsed = JSON.parse(rawSchedule)
      if (Array.isArray(parsed)) rules = parsed
    } catch {
      return null
    }
  }
  if (!rules) return null

  const todayIndex = toUtcDayIndex(
    dateParts.year,
    dateParts.month,
    dateParts.day
  )

  for (const rule of rules) {
    const id = normalizeFestivalId(rule?.id)
    if (!id) continue
    const start = parseCustomDateToken(rule?.start)
    const end = parseCustomDateToken(rule?.end)
    if (!start || !end) continue

    if (start.year && end.year) {
      const sIdx = toUtcDayIndex(start.year, start.month, start.day)
      const eIdx = toUtcDayIndex(end.year, end.month, end.day)
      if (todayIndex >= sIdx && todayIndex <= eIdx) return id
    } else if (
      isMonthDayInRange(
        dateParts.month,
        dateParts.day,
        [start.month, start.day],
        [end.month, end.day]
      )
    ) {
      return id
    }
  }
  return null
}

function getChineseLunarParts(year, month, day, timeZone) {
  try {
    const dt = new Date(Date.UTC(year, month - 1, day, 4, 0, 0))
    const fmt = new Intl.DateTimeFormat('en-u-ca-chinese', {
      timeZone: timeZone || 'Asia/Shanghai',
      month: 'numeric',
      day: 'numeric'
    })
    const parts = Object.fromEntries(
      fmt.formatToParts(dt).map(p => [p.type, p.value])
    )
    return {
      month: String(parts.month || ''),
      day: Number(parts.day)
    }
  } catch {
    return null
  }
}

function isSpringFestivalDate(dateParts, timeZone) {
  const { year, month, day } = dateParts
  const todayIdx = toUtcDayIndex(year, month, day)

  // 优先查精确表（覆盖腊月廿八 ~ 正月十五，共 18 天，含跨年情形）
  for (const checkYear of [year, year + 1]) {
    const entry = SPRING_FESTIVAL_DATES[checkYear]
    if (!entry) continue
    const cnyIdx = toUtcDayIndex(checkYear, entry[0], entry[1])
    if (todayIdx >= cnyIdx - 3 && todayIdx <= cnyIdx + 14) {
      return true
    }
  }

  // 超出查表年份时回退到 Node ICU 农历计算
  const lunar = getChineseLunarParts(year, month, day, timeZone)
  if (!lunar) return false
  if (lunar.month === '1' && lunar.day >= 1 && lunar.day <= 15) return true
  if (lunar.month === '12' && lunar.day >= 28) return true
  return false
}

function isMidAutumnDate(dateParts, timeZone) {
  const { year, month, day } = dateParts
  const todayIdx = toUtcDayIndex(year, month, day)
  const entry = MID_AUTUMN_DATES[year]
  if (entry) {
    const maIdx = toUtcDayIndex(year, entry[0], entry[1])
    return todayIdx >= maIdx - 1 && todayIdx <= maIdx + 1
  }

  const lunar = getChineseLunarParts(year, month, day, timeZone)
  return Boolean(
    lunar && lunar.month === '8' && lunar.day >= 14 && lunar.day <= 16
  )
}

function matchBuiltInFestival(dateParts, enabledSet, timeZone) {
  // 1. 农历核心节日（春节、中秋）
  if (
    enabledSet.has('spring-festival') &&
    isSpringFestivalDate(dateParts, timeZone)
  ) {
    return 'spring-festival'
  }
  if (enabledSet.has('mid-autumn') && isMidAutumnDate(dateParts, timeZone)) {
    return 'mid-autumn'
  }

  // 2. 公历国际与主题节日
  for (const win of GREGORIAN_WINDOWS) {
    if (!enabledSet.has(win.id)) continue
    if (
      isMonthDayInRange(dateParts.month, dateParts.day, win.start, win.end)
    ) {
      return win.id
    }
  }

  return null
}

/**
 * 纯服务端解析当前生效的节日主题配置，供 SSR/ISR 注入与 /api/festival 下发使用
 */
export function resolveServerFestivalConfig({
  notionConfig = null,
  now = new Date()
} = {}) {
  const rawMode = String(
    getServerConfigValue('FESTIVAL_MODE', notionConfig, 'auto')
  )
    .trim()
    .toLowerCase()

  const timeZone = String(
    getServerConfigValue('FESTIVAL_TIMEZONE', notionConfig, 'Asia/Shanghai')
  ).trim()

  const edgeEffect = parseBool(
    getServerConfigValue('FESTIVAL_EDGE_EFFECT', notionConfig, true),
    true
  )
  const articleEdgeEffect = parseBool(
    getServerConfigValue('FESTIVAL_ARTICLE_EDGE_EFFECT', notionConfig, false),
    false
  )
  const allowPreview = parseBool(
    getServerConfigValue('FESTIVAL_ALLOW_PREVIEW', notionConfig, true),
    true
  )

  const buildPayload = (id, source) => {
    const meta = id ? FESTIVAL_CATALOG[id] : null
    return {
      id: meta ? meta.id : null,
      label: meta ? meta.label : null,
      mode: rawMode,
      source,
      edgeEffect,
      articleEdgeEffect,
      allowPreview
    }
  }

  if (rawMode === 'off' || rawMode === 'false' || rawMode === 'none') {
    return buildPayload(null, 'off')
  }

  // 强制指定某一节日
  const forcedId = normalizeFestivalId(rawMode)
  if (forcedId) {
    return buildPayload(forcedId, 'forced')
  }

  // auto 自动匹配模式
  const dateParts = getDatePartsInTimezone(now, timeZone)
  const customSchedule = getServerConfigValue(
    'FESTIVAL_CUSTOM_SCHEDULE',
    notionConfig,
    ''
  )
  const customHit = matchCustomSchedule(customSchedule, dateParts)
  if (customHit) {
    return buildPayload(customHit, 'custom-schedule')
  }

  const enabledSet = parseEnabledList(
    getServerConfigValue(
      'FESTIVAL_ENABLED_LIST',
      notionConfig,
      VALID_FESTIVAL_IDS.join(',')
    )
  )
  const autoHit = matchBuiltInFestival(dateParts, enabledSet, timeZone)
  if (autoHit) {
    return buildPayload(autoHit, 'auto')
  }

  // 非节日回退配置
  const fallbackId = normalizeFestivalId(
    String(getServerConfigValue('FESTIVAL_FALLBACK', notionConfig, 'none'))
  )
  if (fallbackId) {
    return buildPayload(fallbackId, 'fallback')
  }

  // 兼容旧版 SNOW=true 独立开关
  const legacySnow = parseBool(
    getServerConfigValue('SNOW', notionConfig, false),
    false
  )
  if (legacySnow) {
    return buildPayload('christmas', 'legacy-snow')
  }

  return buildPayload(null, 'none')
}
