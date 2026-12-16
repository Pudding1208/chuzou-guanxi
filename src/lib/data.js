import shops from '../data/shops.json'
import tickets from '../data/tickets.json'
import products from '../data/products.json'
import tour from '../data/tour.json'
import stories from '../data/stories.json'

export { shops, tickets, products, tour, stories }

export const getShop = (id) => shops.find((s) => s.id === id)
export const getTicket = (id) => tickets.find((t) => t.id === id)
export const getProduct = (id) => products.find((p) => p.id === id)
export const ticketsOf = (shopId) => tickets.filter((t) => t.shopId === shopId)

export const KIND_LABEL = {
  tour: '導覽',
  food: '餐點',
  experience: '體驗',
  bundle: '套票',
}

// 地區頁篩選分類
export const FILTERS = [
  { key: 'all', label: '全部' },
  { key: 'experience', label: '職人體驗' },
  { key: 'food', label: '餐食' },
  { key: 'tour', label: '導覽' },
  { key: 'goods', label: '選物' },
]

export function ticketMatches(ticket, filter) {
  if (filter === 'all') return true
  if (filter === 'experience') return ticket.kind === 'experience' || (ticket.kind === 'bundle' && ticket.shopId === 'lai-home')
  if (filter === 'tour') return ticket.kind === 'tour' || (ticket.kind === 'bundle' && ticket.shopId === 'lo-academy')
  return ticket.kind === filter
}
