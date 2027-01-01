export const FESTIVAL_UI_META = {
  christmas: {
    label: '圣诞飘雪',
    iconClass: 'fas fa-snowflake',
    accentColor: '#bae6fd'
  },
  'new-year': {
    label: '跨年礼花',
    iconClass: 'fas fa-star',
    accentColor: '#fde68a'
  },
  'spring-festival': {
    label: '春节鎏金',
    iconClass: 'fas fa-fire',
    accentColor: '#fcd34d'
  },
  halloween: {
    label: '万圣幽紫',
    iconClass: 'fas fa-moon',
    accentColor: '#c4b5fd'
  },
  'mid-autumn': {
    label: '中秋孔明灯',
    iconClass: 'fas fa-moon',
    accentColor: '#fde68a'
  },
  sakura: {
    label: '春季樱花',
    iconClass: 'fas fa-fan',
    accentColor: '#fbcfe8'
  },
  'coder-day': {
    label: '1024 程序员节',
    iconClass: 'fas fa-terminal',
    accentColor: '#6ee7b7'
  }
}

export function isValidFestivalId(id) {
  return Boolean(
    typeof id === 'string' &&
      Object.prototype.hasOwnProperty.call(FESTIVAL_UI_META, id)
  )
}
