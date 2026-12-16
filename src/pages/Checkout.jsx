import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { formatDate } from '../lib/dates.js'
import { money } from '../lib/pricing.js'
import { useStore } from '../lib/store.jsx'
import { Summary } from './Cart.jsx'

const PAYMENTS = [
  { key: 'card', label: '信用卡', note: '模擬付款，不需要輸入卡號' },
  { key: 'linepay', label: 'LINE Pay', note: '模擬付款' },
  { key: 'atm', label: 'ATM 轉帳', note: '模擬付款' },
]

export default function Checkout() {
  const { priced, placeOrder } = useStore()
  const nav = useNavigate()
  const [buyer, setBuyer] = useState({ name: '', phone: '', email: '', address: '', note: '' })
  const [payment, setPayment] = useState('card')
  const [paying, setPaying] = useState(false)
  const [agree, setAgree] = useState(false)

  if (priced.lines.length === 0 && !paying) return <Navigate to="/cart" replace />

  const hasTickets = priced.lines.some((l) => l.type !== 'product')
  const hasGoods = priced.lines.some((l) => l.type === 'product')
  const reviewTitle = hasTickets && hasGoods ? '你這次的行程與選物' : hasTickets ? '你這次要去' : '你這次帶回家的'
  const agreeText = hasTickets && hasGoods
    ? '我已看過各票券的退改規則與雨天備案，並確認選物內容與收件資訊'
    : hasTickets
      ? '我已看過各票券的退改規則與雨天備案'
      : '我已確認商品內容與收件資訊，並了解選物的退換貨方式'
  const contactNote = hasTickets
    ? `不需要註冊。電子票券會顯示在訂單完成頁與會員中心${hasGoods ? '，選物會寄到下方地址' : ''}（示意，不會真的寄信或傳簡訊）。`
    : '不需要註冊。選物會寄到下方地址，出貨進度可在會員中心查看（示意，不會真的寄送）。'

  const set = (k) => (e) => setBuyer((b) => ({ ...b, [k]: e.target.value }))
  const submit = (e) => {
    e.preventDefault()
    setPaying(true)
    setTimeout(() => {
      const order = placeOrder(buyer, PAYMENTS.find((p) => p.key === payment).label)
      nav(`/order/${order.no}`, { replace: true })
    }, 1400)
  }

  return (
    <div className="wrap checkout-page">
      <p className="crumbs"><Link to="/">首頁</Link> / <Link to="/cart">購物車</Link> / <span>結帳</span></p>
      <h1 className="page-title">結帳</h1>
      <ol className="steps" aria-label="結帳步驟">
        <li className="done">購物車</li>
        <li className="on">填資料與付款</li>
        <li>完成</li>
      </ol>

      <form className="cart-grid" onSubmit={submit}>
        <div className="checkout-main">
          <section className="form-card">
            <h2>聯絡人</h2>
            <p className="muted">{contactNote}</p>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="b-name">姓名</label>
                <input id="b-name" className="input" required value={buyer.name} onChange={set('name')} placeholder="例如：林小旅" autoComplete="off" />
              </div>
              <div className="field">
                <label htmlFor="b-phone">手機</label>
                <input id="b-phone" className="input" inputMode="tel" value={buyer.phone} onChange={set('phone')} placeholder="0912-345-678（示意）" autoComplete="off" />
              </div>
              <div className="field field-wide">
                <label htmlFor="b-email">Email</label>
                <input id="b-email" className="input" type="email" value={buyer.email} onChange={set('email')} placeholder="you@example.com（示意）" autoComplete="off" />
              </div>
              {hasGoods && (
                <div className="field field-wide">
                  <label htmlFor="b-address">收件地址</label>
                  <input id="b-address" className="input" required value={buyer.address} onChange={set('address')} placeholder="例如：新竹縣關西鎮……（示意）" autoComplete="off" />
                </div>
              )}
              <div className="field field-wide">
                <label htmlFor="b-note">{hasTickets ? '想對職人說的話（選填）' : '備註（選填）'}</label>
                <textarea id="b-note" className="input" rows="2" value={buyer.note} onChange={set('note')} placeholder={hasTickets ? '例如：有一位朋友不吃辣' : '例如：要送禮，請不要附價格'} />
              </div>
            </div>
          </section>

          <section className="form-card">
            <h2>付款方式</h2>
            <div className="pay-options" role="radiogroup" aria-label="付款方式">
              {PAYMENTS.map((p) => (
                <label key={p.key} className={`pay-option ${payment === p.key ? 'on' : ''}`}>
                  <input type="radio" name="pay" value={p.key} checked={payment === p.key} onChange={() => setPayment(p.key)} />
                  <span className="pay-label">{p.label}</span>
                  <span className="muted">{p.note}</span>
                </label>
              ))}
            </div>
            <div className="mock-pay">
              <span className="stamp">模擬金流</span>
              <p>這是課堂展示用的模擬付款畫面，按下付款後會直接產生訂單，不會真的扣款。</p>
            </div>
          </section>

          <section className="form-card">
            <h2>{reviewTitle}</h2>
            <ul className="review-list">
              {priced.lines.map((l) => (
                <li key={l.id}>
                  {l.type !== 'product' ? (
                    <>
                      <span><strong>{l.ticket.name}</strong>・{l.shop.name}・{formatDate(l.date)} {l.time}・{l.qty} 人</span>
                      <span className="review-price">{l.price.applied.label}・NT$ {money(l.lineTotal)}</span>
                    </>
                  ) : (
                    <>
                      <span><strong>{l.product.name}</strong> × {l.qty}</span>
                      <span className="review-price">NT$ {money(l.lineTotal)}</span>
                    </>
                  )}
                </li>
              ))}
            </ul>
            <label className="agree">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} required />
              <span>{agreeText}</span>
            </label>
          </section>
        </div>

        <Summary priced={priced}>
          <button type="submit" className="btn btn-primary btn-block" disabled={paying}>
            {paying ? '付款處理中…' : `模擬付款 NT$ ${money(priced.total)}`}
          </button>
          <Link to="/cart" className="link summary-more">回購物車修改</Link>
        </Summary>
      </form>

      {paying && (
        <div className="paying" role="status">
          <div className="paying-card card">
            <div className="paying-drop" />
            <p>付款處理中（模擬）</p>
          </div>
        </div>
      )}
    </div>
  )
}
