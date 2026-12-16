import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { Peep, SectionHead, img } from '../components/editorial.jsx'
import { getTicket } from '../lib/data.js'
import { Stamp } from '../components/ui.jsx'
import { formatDate } from '../lib/dates.js'
import { money } from '../lib/pricing.js'
import { useStore } from '../lib/store.jsx'
import ComingSoon from './ComingSoon.jsx'

function QR({ text }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    QRCode.toDataURL(text, { margin: 1, width: 360, color: { dark: '#231F20', light: '#FFFFFF' } })
      .then(setSrc)
      .catch(() => setSrc(''))
  }, [text])
  return src ? <img src={src} alt={`電子票券 QR Code：${text}`} className="qr" /> : <div className="qr qr-empty" />
}

export function ETicket({ line, buyer }) {
  const [flipped, setFlipped] = useState(false)
  return (
    <div className={`eticket ${flipped ? 'flipped' : ''}`}>
      <button type="button" className="eticket-inner" onClick={() => setFlipped((f) => !f)} aria-label={flipped ? '翻回票券正面' : '翻到背面看 QR Code'}>
        <div className="eticket-face eticket-front">
          <div className="eticket-photo">{(line.image || getTicket(line.ticketId)?.image) && <img src={img(line.image || getTicket(line.ticketId).image)} alt="" />}</div>
          <div className="eticket-body">
          <div className="eticket-top">
            <span className="eticket-brand">出走計劃・電子票券</span>
            <Stamp>示意</Stamp>
          </div>
          <p className="eticket-shop">{line.shopName}</p>
          <p className="eticket-name">{line.name}</p>
          <dl className="eticket-dl">
            <div><dt>日期</dt><dd>{formatDate(line.date)}</dd></div>
            <div><dt>時段</dt><dd>{line.time}</dd></div>
            <div><dt>人數</dt><dd>{line.qty} 人</dd></div>
          </dl>
          <p className="eticket-flip-hint">點一下翻到背面 ↻</p>
          </div>
        </div>
        <div className="eticket-face eticket-back">
          <QR text={line.code} />
          <p className="eticket-code">{line.code}</p>
          <p className="muted">到店出示給{line.shopName}掃描・{buyer?.name || '旅人'}</p>
        </div>
      </button>
    </div>
  )
}

export default function OrderComplete() {
  const { no } = useParams()
  const { orders, points } = useStore()
  const order = orders.find((o) => o.no === no)
  if (!order) return <ComingSoon title="這筆訂單" notFound />

  const tickets = order.lines.filter((l) => l.type === 'ticket')
  const goods = order.lines.filter((l) => l.type === 'product')

  return (
    <div className="wrap order-page">
      <ol className="steps" aria-label="結帳步驟">
        <li className="done">購物車</li>
        <li className="done">填資料與付款</li>
        <li className="on">完成</li>
      </ol>
      <section className="order-hero">
        <Peep name="ld-1424" className="order-peep" />
        <Stamp round className="order-stamp">已付款・模擬</Stamp>
        <h1>{order.buyer.name ? `${order.buyer.name}，` : ''}{tickets.length > 0 ? '出發前的準備都好了' : '謝謝你，把關西帶回家'}</h1>
        <p className="hand order-sub">{tickets.length > 0 ? '到了那天，記得留一點時間給職人聊天。' : '東西寄到的那天，泡一杯茶，想想這個小鎮。'}</p>
        <p className="muted">訂單編號 {order.no}・{order.payment}（模擬）・合計 NT$ {money(order.total)}</p>
      </section>

      {tickets.length > 0 && (
        <section className="order-section">
          <SectionHead title="你的電子票券" en="e-tickets" />
          <div className="eticket-grid">
            {tickets.map((l) => <ETicket key={l.code} line={l} buyer={order.buyer} />)}
          </div>
        </section>
      )}

      <section className="order-section order-detail">
        <h2>訂單明細</h2>
        <ul className="review-list">
          {order.lines.map((l, i) => (
            <li key={i}>
              <span>
                <strong>{l.name}</strong>
                {l.type === 'ticket' ? `・${formatDate(l.date)} ${l.time}・${l.qty} 人` : ` × ${l.qty}`}
              </span>
              <span className="review-price">{l.type === 'ticket' && `${l.applied}・`}NT$ {money(l.total)}</span>
            </li>
          ))}
          {order.shipping > 0 && <li><span>運費</span><span className="review-price">NT$ {order.shipping}</span></li>}
        </ul>
        <p className="summary-total"><span>合計</span><span className="price">NT$ {money(order.total)}</span></p>
        {order.saved > 0 && <p className="olive">這次用優惠省下 NT$ {money(order.saved)}</p>}
        <p className="muted">
          獲得 {order.pointsEarned} 點，目前共 {points} 點（示意）。{goods.length > 0 && '選物會在 3–5 個工作天內寄出（示意）。'}
        </p>
      </section>

      <section className="order-next">
        <Peep name="ld-940" />
        <div>
          <h2>接下來</h2>
          <p>{tickets.length > 0 ? '玩完回來，可以替這次的體驗寫一則評價。買過才能寫，這樣大家看到的都是真的去過的人。' : '選物會在 3–5 個工作天內寄出，出貨進度可以在會員中心查看（示意）。有機會的話，也來關西看看做這些東西的人。'}</p>
          <div className="order-actions">
            <Link to="/member" className="btn btn-primary">{tickets.length > 0 ? '到會員中心看票券' : '到會員中心看訂單'}</Link>
            <Link to="/region/kansai" className="more-link">back to guanxi</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
