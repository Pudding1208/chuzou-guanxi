// 定價規則（見 CLAUDE.md 第 2 節）
// - 原價／套票價：店家設定的假日價（holidayPrice）
// - 平日價：週一至週五、店家有開啟時套用，店家吸收
// - 團購價：4 人以上 95 折、8 人以上 9 折，以假日價為基準，平台從 20% 佣金吸收
// - 三者不疊加，自動取最便宜；15 人以上導到團體與企業方案

export const COMMISSION = 0.2
export const GROUP_MAX = 14 // 15 人以上不走團購

export function isWeekday(date) {
  const d = date instanceof Date ? date : new Date(date)
  const day = d.getDay()
  return day >= 1 && day <= 5
}

export function groupRate(qty) {
  if (qty >= 8) return 0.9
  if (qty >= 4) return 0.95
  return 1
}

/**
 * 算出一張票券在某天、某人數下的每人價格與套用的優惠。
 * @param {object} ticket tickets.json 的一筆
 * @param {object} opts { date, qty, weekdayEnabled }
 */
export function priceTicket(ticket, { date, qty = 1, weekdayEnabled = true, groupEnabled = true } = {}) {
  const base = ticket.holidayPrice
  const isBundle = ticket.kind === 'bundle'
  // 「省多少」的比較基準：套票用單買合計，單品用原價
  const listPrice = isBundle ? ticket.singleTotal : base

  const candidates = [
    { key: isBundle ? 'bundle' : 'original', label: isBundle ? '套票價' : '原價', unit: base, absorbedBy: isBundle ? 'shop' : null },
  ]
  if (date && weekdayEnabled && isWeekday(date)) {
    candidates.push({ key: 'weekday', label: '平日價', unit: ticket.weekdayPrice, absorbedBy: 'shop' })
  }
  const rate = groupEnabled ? groupRate(qty) : 1
  if (rate < 1) {
    candidates.push({
      key: 'group',
      label: rate === 0.9 ? '團購價（8 人以上 9 折）' : '團購價（4 人以上 95 折）',
      unit: Math.round(base * rate),
      absorbedBy: 'platform',
    })
  }

  // 取最便宜；同價時保留先出現的（店家價優先，平台少吸收一點）
  const best = candidates.reduce((a, b) => (b.unit < a.unit ? b : a))
  const total = best.unit * qty

  // 分潤：團購時店家照「原價」拿 80%，差額由平台佣金吸收
  const shopUnitBase = best.key === 'group' ? base : best.unit
  const shopIncome = Math.round(shopUnitBase * (1 - COMMISSION)) * qty
  const platformIncome = total - shopIncome

  return {
    unit: best.unit,
    total,
    applied: best,
    candidates,
    listPrice,
    saved: Math.max(0, (listPrice - best.unit) * qty),
    shopIncome,
    platformIncome,
    tooMany: qty > GROUP_MAX,
  }
}

export const SHIPPING_FEE = 80
export const FREE_SHIPPING_OVER = 1200

export function shippingFor(productSubtotal) {
  if (productSubtotal <= 0) return 0
  return productSubtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE
}

export function money(n) {
  return n.toLocaleString('zh-TW')
}
