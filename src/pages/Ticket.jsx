import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatedNumber, HeartButton, Stamp } from '../components/ui.jsx'
import { Photo } from '../components/editorial.jsx'
import { getShop, getTicket, KIND_LABEL } from '../lib/data.js'
import { formatDate, fromKey, seatsLeft, startOfToday, toKey } from '../lib/dates.js'
import { GROUP_MAX, isWeekday, money, priceTicket } from '../lib/pricing.js'
import { useStore } from '../lib/store.jsx'
import ComingSoon from './ComingSoon.jsx'

const BOOK_DAYS = 45

function Calendar({ ticket, shop, value, onChange, weekdayEnabled }) {
  const today = startOfToday()
  const first = new Date(today); first.setDate(today.getDate() + 1)
  const last = new Date(today); last.setDate(today.getDate() + BOOK_DAYS)
  const [month, setMonth] = useState(() => {
    const d = value ? fromKey(value) : first
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })

  const cells = []
  const lead = month.getDay()
  for (let i = 0; i < lead; i++) cells.push(null)
  const daysIn = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  for (let d = 1; d <= daysIn; d++) cells.push(new Date(month.getFullYear(), month.getMonth(), d))

  const canPrev = month > new Date(first.getFullYear(), first.getMonth(), 1)
  const canNext = new Date(month.getFullYear(), month.getMonth() + 1, 1) <= last

  return (
    <div className="cal">
      <div className="cal-head">
        <button type="button" className="cal-nav" disabled={!canPrev} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} aria-label="上個月">‹</button>
        <p className="cal-month">{month.getFullYear()} 年 {month.getMonth() + 1} 月</p>
        <button type="button" className="cal-nav" disabled={!canNext} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} aria-label="下個月">›</button>
      </div>
      <div className="cal-grid" role="grid">
        {['日', '一', '二', '三', '四', '五', '六'].map((w) => <span key={w} className="cal-w">{w}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={`e${i}`} />
          const key = toKey(d)
          const closed = shop.closedWeekdays.includes(d.getDay())
          const out = d < first || d > last
          const full = !out && !closed && ticket.slots.every((s) => seatsLeft(ticket, key, s) === 0)
          const disabled = out || closed || full
          const wk = weekdayEnabled && isWeekday(d)
          return (
            <button
              key={key}
              type="button"
              className={`cal-day ${value === key ? 'on' : ''} ${wk && !disabled ? 'wk' : ''}`}
              disabled={disabled}
              onClick={() => onChange(key)}
              aria-pressed={value === key}
              aria-label={`${formatDate(key)}${out ? '，不開放預約' : closed ? '，公休' : full ? '，已額滿' : wk ? '，平日價' : ''}`}
            >
              <span>{d.getDate()}</span>
              {!out && closed && <small>休</small>}
              {!out && full && <small>滿</small>}
              {!disabled && wk && <small className="cal-wk">平日</small>}
            </button>
          )
        })}
      </div>
      <p className="cal-legend"><span className="dot-wk" />平日價（週一至週五）{shop.closedWeekdays.includes(1) && '・週一公休'}</p>
    </div>
  )
}

export default function Ticket() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const { addTicket, shopSettings } = useStore()
  const ticket = getTicket(id)
  const shop = ticket && getShop(ticket.shopId)
  const settings = (shop && shopSettings[shop.id]) || {}
  const weekdayEnabled = settings.weekdayEnabled !== false
  const groupEnabled = settings.groupEnabled !== false

  const initialDate = useMemo(() => {
    const q = params.get('date')
    if (!q || !shop) return null
    const d = fromKey(q)
    return d > startOfToday() && !shop.closedWeekdays.includes(d.getDay()) ? q : null
  }, [params, shop])

  const [date, setDate] = useState(initialDate)
  const [slot, setSlot] = useState(null)
  const [qty, setQty] = useState(2)

  if (!ticket) return <ComingSoon title="這張票券" notFound />

  const left = date && slot ? seatsLeft(ticket, date, slot) : null
  const maxQty = Math.min(left ?? ticket.capacity, GROUP_MAX + 1)
  const p = priceTicket(ticket, { date: date ? fromKey(date) : null, qty, weekdayEnabled, groupEnabled })
  const tooMany = qty > GROUP_MAX
  const canBook = date && slot && !tooMany && qty <= (left ?? 0)

  const pickDate = (k) => { setDate(k); setSlot(null) }
  const submit = (goCheckout) => {
    addTicket({ ticketId: ticket.id, date, time: slot, qty })
    nav(goCheckout ? '/checkout' : '/cart')
  }

  return (
    <div className="wrap ticket-page">
      <p className="crumbs">
        <Link to="/">首頁</Link> / <Link to="/region/kansai">新竹關西</Link> / <Link to={`/shop/${shop.id}`}>{shop.name}</Link> / <span>{ticket.name}</span>
      </p>

      <div className="ticket-cover">
        <Photo src={ticket.image} alt={ticket.name} eager />
        <Photo src={(shop.gallery || []).find((g) => g !== ticket.image) || shop.hero} alt={shop.name} />
      </div>

      <div className="ticket-grid">
        <div className="ticket-info">
          <div className="ticket-info-tags">
            <span className="ticket-kind">{KIND_LABEL[ticket.kind]}・{ticket.type}</span>
            {ticket.status && <Stamp>{ticket.status}</Stamp>}
            <HeartButton id={`ticket:${ticket.id}`} label={ticket.name} />
          </div>
          <h1 className="ticket-title">{ticket.name}</h1>
          <p className="hand ticket-lead">{ticket.summary}</p>
          <p className="muted">
            <Link to={`/shop/${shop.id}`} className="text-link">{shop.name}</Link>・{shop.address}
          </p>

          <dl className="facts">
            <div><dt>時長</dt><dd>{ticket.duration}</dd></div>
            <div><dt>每場人數上限</dt><dd>{ticket.capacity} 人</dd></div>
            <div><dt>場次</dt><dd>{ticket.slots.join('、')}</dd></div>
            <div><dt>營業</dt><dd>{shop.hours}</dd></div>
          </dl>

          <section className="info-block">
            <h2>包含什麼</h2>
            <ul className="check-list">
              {ticket.includes.map((x) => <li key={x}>{x}</li>)}
            </ul>
            {ticket.singleTotal && (
              <p className="muted">這是店家套票：單買合計 NT$ {money(ticket.singleTotal)}，套票 NT$ {money(ticket.holidayPrice)}（示意）。</p>
            )}
          </section>

          <section className="info-block">
            <h2>價格怎麼算</h2>
            <table className="rule-table">
              <tbody>
                <tr><th>{ticket.kind === 'bundle' ? '套票價' : '原價'}</th><td>NT$ {money(ticket.holidayPrice)}</td><td className="muted">假日與單買</td></tr>
                <tr><th>平日價</th><td className="olive">NT$ {money(ticket.weekdayPrice)}</td><td className="muted">週一至週五</td></tr>
                <tr><th>團購價</th><td>4 人以上 95 折・8 人以上 9 折</td><td className="muted">一起來的人越多越划算</td></tr>
              </tbody>
            </table>
            <p className="muted">三種優惠不疊加，系統自動幫你選最便宜的。15 人以上請改用<Link to="/groups" className="text-link">團體與企業方案</Link>。價格皆為示意。</p>
          </section>

          <section className="info-block">
            <h2>雨天備案</h2>
            <p>{ticket.rainPlan}</p>
          </section>
          <section className="info-block">
            <h2>退改規則</h2>
            <p>{ticket.refund}</p>
          </section>
        </div>

        <aside className="booking card" aria-label="預約">
          <h2 className="booking-h">選日期與時段</h2>
          <Calendar ticket={ticket} shop={shop} value={date} onChange={pickDate} weekdayEnabled={weekdayEnabled} />

          {date && (
            <div className="slots">
              <p className="label">{formatDate(date)} 的場次</p>
              <div className="slot-row">
                {ticket.slots.map((s) => {
                  const n = seatsLeft(ticket, date, s)
                  return (
                    <button key={s} type="button" className={`slot ${slot === s ? 'on' : ''}`} disabled={n === 0} onClick={() => { setSlot(s); if (qty > n) setQty(Math.max(1, n)) }} aria-pressed={slot === s}>
                      <span className="slot-time">{s}</span>
                      <span className={`slot-left ${n <= 3 ? 'few' : ''}`}>{n === 0 ? '已額滿' : `剩 ${n} 位`}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="qty-row">
            <p className="label">人數</p>
            <div className="stepper">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="減少人數">−</button>
              <span aria-live="polite">{qty}</span>
              <button type="button" onClick={() => setQty((q) => q + 1)} disabled={qty >= maxQty} aria-label="增加人數">＋</button>
            </div>
          </div>
          {left != null && qty >= left && !tooMany && <p className="muted">這個場次只剩 {left} 位。</p>}

          {tooMany ? (
            <div className="notice">
              <p><strong>15 人以上，我們幫你客製。</strong>大團體不走團購價，改由團體與企業方案規劃，價格與行程都可以談。</p>
              <Link to="/groups" className="btn btn-ghost btn-sm">團體與企業方案詢價</Link>
            </div>
          ) : (
            <div className="price-box">
              <div className="applied-row">
                <span className={`stamp ${p.applied.key === 'weekday' ? 'stamp-olive' : ''}`}>已套用：{p.applied.label}</span>
                {!date && <span className="muted">選日期後確認是否有平日價</span>}
              </div>
              <div className="price-line">
                <span>NT$ {money(p.unit)} × {qty} 人</span>
                {p.saved > 0 && <span className="saved">省 NT$ <AnimatedNumber value={p.saved} /></span>}
              </div>
              <p className="price-total">
                <span>合計</span>
                <span className="price">NT$ <AnimatedNumber value={p.total} /></span>
              </p>
              {p.candidates.length > 1 && (
                <p className="muted compare-cands">
                  比較過：{p.candidates.map((c) => `${c.label.replace(/（.*）/, '')} ${money(c.unit)}`).join('、')}
                </p>
              )}
              {qty < 4 && groupEnabled && maxQty >= 4 && <p className="hint">再 {4 - qty} 人就有團購 95 折</p>}
              {qty >= 4 && qty < 8 && groupEnabled && maxQty >= 8 && <p className="hint">再 {8 - qty} 人就是 9 折</p>}

            </div>
          )}

          <div className="booking-actions">
            <button type="button" className="btn btn-primary btn-block" disabled={!canBook} onClick={() => submit(false)}>
              {!date ? '先選一天' : !slot ? '再選一個時段' : '加入購物車'}
            </button>
            <button type="button" className="btn btn-ghost btn-block" disabled={!canBook} onClick={() => submit(true)}>直接結帳</button>
          </div>
          <p className="muted booking-note">模擬預約，不會真的收款。</p>
        </aside>
      </div>
    </div>
  )
}
