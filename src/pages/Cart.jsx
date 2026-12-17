import { Link } from 'react-router-dom'
import { EnLabel, Peep, Photo } from '../components/editorial.jsx'
import { AnimatedNumber, Stamp } from '../components/ui.jsx'
import { products, tour } from '../lib/data.js'
import { formatDate, seatsLeft } from '../lib/dates.js'
import { FREE_SHIPPING_OVER, GROUP_MAX, money } from '../lib/pricing.js'
import { useStore } from '../lib/store.jsx'

export function Summary({ priced, children }) {
  return (
    <div className="summary">
      <h2 className="summary-h">訂單摘要</h2>
      <dl>
        <div><dt>票券</dt><dd>NT$ <AnimatedNumber value={priced.ticketSubtotal} /></dd></div>
        <div><dt>選物</dt><dd>NT$ <AnimatedNumber value={priced.productSubtotal} /></dd></div>
        <div><dt>運費</dt><dd>{priced.productSubtotal === 0 ? '—' : priced.shipping === 0 ? '免運' : `NT$ ${priced.shipping}`}</dd></div>
        {priced.saved > 0 && <div className="summary-saved"><dt>這次省下</dt><dd>NT$ <AnimatedNumber value={priced.saved} /></dd></div>}
      </dl>
      <p className="summary-total"><span>合計</span><span className="price">NT$ <AnimatedNumber value={priced.total} /></span></p>
      <p className="muted">完成後可得 {priced.pointsEarned} 點（{Math.round(priced.pointRate * 100)}% 回饋）・金額皆為示意</p>
      {children}
    </div>
  )
}

export default function Cart() {
  const { priced, setQty, remove, addProduct, cart } = useStore()
  const inCart = new Set(cart.filter((c) => c.type === 'product').map((c) => c.productId))
  const suggestions = products.filter((p) => !inCart.has(p.id)).slice(0, 3)

  if (priced.lines.length === 0) {
    return (
      <section className="section wrap empty-cart">
        <Peep name="ld-1772" />
        <h1>購物車還是空的</h1>
        <p>挑一個下午，去關西認識一個人。</p>
        <Link to="/region/kansai" className="btn btn-primary">去新竹關西看看</Link>
      </section>
    )
  }

  const productSubtotal = priced.productSubtotal
  return (
    <div className="wrap cart-page">
      <p className="crumbs"><Link to="/">首頁</Link> / <span>購物車</span></p>
      <h1 className="page-title">購物車</h1>
      <EnLabel className="page-en">your cart</EnLabel>
      <div className="cart-grid">
        <div className="cart-lines">
          {priced.lines.map((l) =>
            l.type !== 'product' ? (
              <div key={l.id} className="line">
                <Photo src={l.ticket.image} alt="" className="line-thumb" credit={false} />
                <div className="line-main">
                  <p className="muted">{l.shop.name}</p>
                  <Link to={l.type === 'tour' ? '/tour' : `/ticket/${l.ticketId}`} className="line-name">{l.ticket.name}</Link>
                  <p className="line-when">{formatDate(l.date)} {l.time}</p>
                  {l.shuttle && tour.shuttles.find((x) => x.id === l.shuttle) && <p className="muted line-extra">含{tour.shuttles.find((x) => x.id === l.shuttle).label}來回接駁（每人 NT$ {money(tour.shuttles.find((x) => x.id === l.shuttle).price)}）</p>}
                  <span className={`stamp ${l.price.applied.key === 'weekday' ? 'stamp-olive' : ''}`}>{l.price.applied.label}</span>
                </div>
                <div className="line-side">
                  <div className="stepper stepper-sm">
                    <button type="button" onClick={() => setQty(l.id, l.qty - 1)} disabled={l.qty <= 1} aria-label="減少人數">−</button>
                    <span>{l.qty} 人</span>
                    <button
                      type="button"
                      onClick={() => setQty(l.id, l.qty + 1)}
                      disabled={l.qty >= Math.min(GROUP_MAX, seatsLeft(l.ticket, l.date, l.time))}
                      aria-label="增加人數"
                    >＋</button>
                  </div>
                  <p className="line-price">
                    {l.price.saved > 0 && <span className="price-strike">{money(l.price.listPrice * l.qty)}</span>}
                    <span className="price">NT$ <AnimatedNumber value={l.lineTotal} /></span>
                  </p>
                  <button type="button" className="text-btn" onClick={() => remove(l.id)}>移除</button>
                </div>
              </div>
            ) : (
              <div key={l.id} className="line">
                <Photo src={l.product.image} alt="" className="line-thumb" credit={false} />
                <div className="line-main">
                  <p className="muted">選物・{l.product.from}</p>
                  <p className="line-name">{l.product.name}</p>
                  <p className="muted">{l.product.unit}</p>
                </div>
                <div className="line-side">
                  <div className="stepper stepper-sm">
                    <button type="button" onClick={() => setQty(l.id, l.qty - 1)} disabled={l.qty <= 1} aria-label="減少數量">−</button>
                    <span>{l.qty}</span>
                    <button type="button" onClick={() => setQty(l.id, l.qty + 1)} aria-label="增加數量">＋</button>
                  </div>
                  <p className="line-price"><span className="price">NT$ <AnimatedNumber value={l.lineTotal} /></span></p>
                  <button type="button" className="text-btn" onClick={() => remove(l.id)}>移除</button>
                </div>
              </div>
            ),
          )}
          <p className="cart-note">
            每張票券都已自動套用最便宜的優惠（套票價、平日價、團購價不疊加）。
            {productSubtotal > 0 && productSubtotal < FREE_SHIPPING_OVER && ` 選物再買 NT$ ${money(FREE_SHIPPING_OVER - productSubtotal)} 就免運。`}
          </p>

          {suggestions.length > 0 && (
            <div className="suggest">
              <h2 className="suggest-h">順手帶點關西回家<EnLabel>goods</EnLabel></h2>
              <div className="suggest-row">
                {suggestions.map((p) => (
                  <div key={p.id} className="suggest-item">
                    <Photo src={p.image} alt="" credit={false} />
                    <div>
                      <p className="mini-product-name">{p.name}</p>
                      <p className="muted">NT$ {money(p.price)}（示意）</p>
                    </div>
                    <button type="button" className="more-link" onClick={() => addProduct(p.id)}>add</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <Summary priced={priced}>
          <Link to="/checkout" className="btn btn-primary btn-block">前往結帳</Link>
          <Link to="/region/kansai" className="more-link summary-more">keep exploring</Link>
          <Stamp className="summary-stamp">示意</Stamp>
        </Summary>
      </div>
    </div>
  )
}
