import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getShop, KIND_LABEL } from '../lib/data.js'
import { money } from '../lib/pricing.js'
import { useStore } from '../lib/store.jsx'
import { Photo } from './editorial.jsx'

export function Stamp({ children, tone = 'brick', round = false, className = '' }) {
  return <span className={`stamp ${tone === 'olive' ? 'stamp-olive' : ''} ${round ? 'stamp-round' : ''} ${className}`}>{children}</span>
}

// 捲動淡入
export function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) { setShown(true); return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect() }
    }, { rootMargin: '0px 0px -8% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`reveal ${shown ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  )
}

// 價格即時跳動
export function AnimatedNumber({ value, duration = 450 }) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    const start = performance.now()
    const a = from.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || a === value) { setShown(value); from.current = value; return }
    let raf
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration)
      const e = 1 - Math.pow(1 - t, 3)
      setShown(Math.round(a + (value - a) * e))
      if (t < 1) raf = requestAnimationFrame(tick)
      else from.current = value
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); from.current = value }
  }, [value, duration])
  return <>{money(shown)}</>
}

export function HeartButton({ id, label }) {
  const { favorites, toggleFavorite } = useStore()
  const on = favorites.includes(id)
  return (
    <button type="button" className={`heart ${on ? 'on' : ''}`} onClick={(e) => { e.preventDefault(); toggleFavorite(id) }} aria-pressed={on} aria-label={on ? `取消收藏${label}` : `收藏${label}`}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

export function TicketCard({ ticket, showShop = true, date, shape = 'rect', ratio = '4 / 3' }) {
  const shop = getShop(ticket.shopId)
  const save = ticket.holidayPrice - ticket.weekdayPrice
  return (
    <Link to={`/ticket/${ticket.id}${date ? `?date=${date}` : ''}`} className="ticket-card">
      <div className="photo-wrap" style={{ position: 'relative' }}>
        <Photo src={ticket.image} alt={ticket.name} shape={shape} ratio={ratio} credit={false} />
        <span className="ticket-heart"><HeartButton id={`ticket:${ticket.id}`} label={ticket.name} /></span>
      </div>
      <div className="ticket-meta">
        <span>{showShop ? shop.name : ''}</span>
        <span className="ticket-kind">{KIND_LABEL[ticket.kind]}</span>
      </div>
      <h3 className="ticket-name">{ticket.name}</h3>
      <p className="ticket-summary">{ticket.summary}</p>
      <div className="ticket-tags">
        {ticket.status && <Stamp>{ticket.status}</Stamp>}
        <Stamp tone="olive">平日省 {save}</Stamp>
      </div>
      <div className="ticket-card-price">
        {ticket.singleTotal && <span className="price-strike">單買 {money(ticket.singleTotal)}</span>}
        <span className="price">NT$ {money(ticket.holidayPrice)}<small>／人</small></span>
        <span className="muted">平日 {money(ticket.weekdayPrice)}・示意</span>
      </div>
    </Link>
  )
}

export function Stars({ n }) {
  return (
    <span className="stars" aria-label={`${n} 顆星（示意）`}>
      {'★★★★★'.slice(0, n)}
      <span className="stars-off">{'★★★★★'.slice(n)}</span>
    </span>
  )
}

export function MiniProduct({ product, showDesc = false }) {
  const { addProduct } = useStore()
  return (
    <div className="mini-product">
      <Photo src={product.image} alt={product.name} ratio="1 / 1" credit={false}>
        {!product.image && <div className="kit-art"><img src={`${import.meta.env.BASE_URL}images/illustrations/loose/ld-701.png`} alt="" /></div>}
      </Photo>
      <p className="mini-product-name">{product.name}</p>
      <p className="muted">{showDesc ? product.desc : product.from}</p>
      <p className="price">NT$ {money(product.price)}<small>／{product.unit}・示意</small></p>
      <button type="button" className="more-link" onClick={() => addProduct(product.id)}>add to cart</button>
    </div>
  )
}
