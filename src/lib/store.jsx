import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { load, save } from './storage.js'
import { tour, getProduct, getShop, getTicket } from './data.js'
import { priceTicket, shippingFor } from './pricing.js'
import { fromKey } from './dates.js'

const StoreContext = createContext(null)

const DEFAULT_SHOP_SETTINGS = {
  'lai-home': { weekdayEnabled: true, groupEnabled: true },
  'lo-academy': { weekdayEnabled: true, groupEnabled: true },
}

function usePersisted(key, initial) {
  const [value, setValue] = useState(() => load(key, initial))
  useEffect(() => save(key, value), [key, value])
  return [value, setValue]
}

let seq = 0
const uid = (p) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`

export function StoreProvider({ children }) {
  const [cart, setCart] = usePersisted('cart', [])
  const [orders, setOrders] = usePersisted('orders', [])
  const [favorites, setFavorites] = usePersisted('favorites', [])
  const [points, setPoints] = usePersisted('points', 0)
  const [membership, setMembership] = usePersisted('membership', 'free') // free | monthly | yearly
  const [shopSettings, setShopSettings] = usePersisted('shopSettings', DEFAULT_SHOP_SETTINGS)
  const [toast, setToast] = useState(null)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  // 把購物車每一項套上目前的定價規則
  const priced = useMemo(() => {
    const lines = cart
      .map((item) => {
        if (item.type === 'ticket') {
          const ticket = getTicket(item.ticketId)
          if (!ticket) return null
          const settings = shopSettings[ticket.shopId] || {}
          const p = priceTicket(ticket, {
            date: fromKey(item.date),
            qty: item.qty,
            weekdayEnabled: settings.weekdayEnabled !== false,
            groupEnabled: settings.groupEnabled !== false,
          })
          return { ...item, ticket, shop: getShop(ticket.shopId), price: p, lineTotal: p.total }
        }
        if (item.type === 'tour') {
          const isMember = membership !== 'free'
          const shuttle = tour.shuttles.find((x) => x.id === item.shuttle)
          const sh = shuttle ? shuttle.price : 0
          const unit = (isMember ? tour.memberPrice : tour.price) + sh
          const edition = tour.editions.find((e) => e.date === item.date)
          const pseudo = { id: tour.id, name: (edition ? edition.label : tour.name) + (shuttle ? `（含${shuttle.label}接駁）` : ''), image: tour.image, capacity: tour.capacity }
          return {
            ...item,
            ticket: pseudo,
            shop: { name: '出走計劃走讀團', address: tour.meet },
            price: { unit, total: unit * item.qty, saved: (tour.price + sh - unit) * item.qty, listPrice: tour.price + sh, applied: isMember ? { key: 'member', label: '會員價' } : { key: 'tour', label: '走讀團價' }, shopIncome: (unit - sh - tour.platform) * item.qty, platformIncome: tour.platform * item.qty },
            lineTotal: unit * item.qty,
          }
        }
        const product = getProduct(item.productId)
        if (!product) return null
        return { ...item, product, lineTotal: product.price * item.qty }
      })
      .filter(Boolean)
    const ticketSubtotal = lines.filter((l) => l.type !== 'product').reduce((s, l) => s + l.lineTotal, 0)
    const productSubtotal = lines.filter((l) => l.type === 'product').reduce((s, l) => s + l.lineTotal, 0)
    const saved = lines.filter((l) => l.type !== 'product').reduce((s, l) => s + l.price.saved, 0)
    const shipping = membership === 'free' ? shippingFor(productSubtotal) : 0
    const total = ticketSubtotal + productSubtotal + shipping
    const pointRate = membership === 'free' ? 0.01 : 0.03
    return { lines, ticketSubtotal, productSubtotal, saved, shipping, total, pointRate, pointsEarned: Math.floor(total * pointRate) }
  }, [cart, shopSettings, membership])

  const api = {
    cart,
    priced,
    orders,
    favorites,
    points,
    membership,
    shopSettings,
    cartCount: cart.reduce((s, i) => s + (i.type === 'product' ? i.qty : 1), 0),

    addTicket({ ticketId, date, time, qty }) {
      setCart((c) => [...c, { id: uid('c'), type: 'ticket', ticketId, date, time, qty }])
    },
    addTour({ date, time, qty, shuttle = null }) {
      setCart((c) => [...c, { id: uid('c'), type: 'tour', tourId: tour.id, date, time, qty, shuttle }])
    },
    toast,
    addProduct(productId, qty = 1) {
      setToast({ text: `已加入購物車：${getProduct(productId)?.name}`, at: Date.now() })
      setCart((c) => {
        const found = c.find((i) => i.type === 'product' && i.productId === productId)
        if (found) return c.map((i) => (i === found ? { ...i, qty: i.qty + qty } : i))
        return [...c, { id: uid('c'), type: 'product', productId, qty }]
      })
    },
    setQty(id, qty) {
      setCart((c) => c.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i)))
    },
    remove(id) {
      setCart((c) => c.filter((i) => i.id !== id))
    },
    toggleFavorite(key) {
      setFavorites((f) => (f.includes(key) ? f.filter((k) => k !== key) : [...f, key]))
    },
    setMembership,
    setShopSetting(shopId, patch) {
      setShopSettings((s) => ({ ...s, [shopId]: { ...s[shopId], ...patch } }))
    },

    placeOrder(buyer, payment) {
      const now = new Date()
      const no = `CZ${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`
      const order = {
        no,
        createdAt: now.toISOString(),
        buyer,
        payment,
        lines: priced.lines.map((l) =>
          l.type !== 'product'
            ? {
                type: 'ticket',
                kind: l.type,
                ticketId: l.type === 'tour' ? l.tourId : l.ticketId,
                shopId: l.type === 'tour' ? null : l.ticket.shopId,
                image: l.ticket.image,
                shopIncome: l.price.shopIncome,
                platformIncome: l.price.platformIncome,
                name: l.ticket.name,
                shopName: l.shop.name,
                address: l.shop.address,
                date: l.date,
                time: l.time,
                qty: l.qty,
                unit: l.price.unit,
                applied: l.price.applied.label,
                total: l.lineTotal,
                code: `${no}-${l.ticketId}`.toUpperCase(),
              }
            : { type: 'product', productId: l.productId, name: l.product.name, qty: l.qty, unit: l.product.price, total: l.lineTotal },
        ),
        saved: priced.saved,
        shipping: priced.shipping,
        total: priced.total,
        pointsEarned: priced.pointsEarned,
      }
      setOrders((o) => [order, ...o])
      setPoints((p) => p + order.pointsEarned)
      setCart([])
      return order
    },
  }

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>
}

export function useStore() {
  return useContext(StoreContext)
}
