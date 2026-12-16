// 日期工具與示意名額
const WEEK = ['日', '一', '二', '三', '四', '五', '六']

export function toKey(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function formatDate(key) {
  const d = fromKey(key)
  return `${d.getMonth() + 1}/${d.getDate()}（${WEEK[d.getDay()]}）`
}

export function weekdayName(d) {
  return WEEK[d.getDay()]
}

export function startOfToday() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

// 依日期與票券產生固定的示意剩餘名額（同一天每次看都一樣）
function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function seatsLeft(ticket, dateKey, slot) {
  const d = fromKey(dateKey)
  const weekend = d.getDay() === 0 || d.getDay() === 6
  const h = hash(`${ticket.id}|${dateKey}|${slot}`)
  // 假日比較滿、平日比較空，呼應「平日人流少」
  const usedRatio = weekend ? 0.45 + (h % 50) / 100 : (h % 35) / 100
  const left = Math.round(ticket.capacity * (1 - usedRatio))
  return Math.max(0, Math.min(ticket.capacity, left))
}
