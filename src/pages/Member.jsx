import { Link } from 'react-router-dom'
import { EnLabel, Peep, Photo } from '../components/editorial.jsx'
import { Stamp, TicketCard } from '../components/ui.jsx'
import { getShop, getTicket } from '../lib/data.js'
import { formatDate } from '../lib/dates.js'
import { money } from '../lib/pricing.js'
import { useStore } from '../lib/store.jsx'
import { ETicket } from './OrderComplete.jsx'

const PLAN = { free: '免費會員', monthly: '出走同行者（月費）', yearly: '出走同行者（年費）' }

export default function Member() {
  const { orders, favorites, points, membership, toggleFavorite } = useStore()
  const tickets = orders.flatMap((o) => o.lines.filter((l) => l.type === 'ticket').map((l) => ({ ...l, buyer: o.buyer })))
  const favTickets = favorites.filter((k) => k.startsWith('ticket:')).map((k) => getTicket(k.slice(7))).filter(Boolean)
  const favShops = favorites.filter((k) => k.startsWith('shop:')).map((k) => getShop(k.slice(5))).filter(Boolean)

  return (
    <div className="wrap member-page">
      <p className="crumbs"><Link to="/">首頁</Link> / <span>會員中心</span></p>
      <section className="member-top">
        <div>
          <EnLabel>my journey</EnLabel>
          <h1 className="page-hand-title">我的出走手帖</h1>
          <p className="muted">示意畫面：資料只存在這台電腦的瀏覽器裡，不需要註冊登入。</p>
        </div>
        <dl className="member-stats">
          <div><dt>會員等級</dt><dd>{PLAN[membership]}</dd></div>
          <div><dt>點數</dt><dd>{points.toLocaleString()} 點</dd></div>
          <div><dt>訂單</dt><dd>{orders.length} 筆</dd></div>
        </dl>
        <Peep name="ld-1195" className="member-top-peep" />
      </section>
      {membership === 'free' && (
        <p className="member-upsell">想優先預約限定場次、點數 3%？<Link to="/membership" className="text-link">看看出走同行者</Link></p>
      )}

      <section className="member-block">
        <h2 className="member-h">我的票券<span className="en-label">e-tickets</span></h2>
        {tickets.length === 0 ? (
          <p className="muted">還沒有票券。<Link to="/region/kansai" className="text-link">去新竹關西挑一個下午</Link></p>
        ) : (
          <div className="eticket-grid">
            {tickets.map((l) => <ETicket key={l.code} line={l} buyer={l.buyer} />)}
          </div>
        )}
      </section>

      <section className="member-block">
        <h2 className="member-h">訂單紀錄<span className="en-label">orders</span></h2>
        {orders.length === 0 ? <p className="muted">還沒有訂單。</p> : (
          <ul className="order-list">
            {orders.map((o) => (
              <li key={o.no}>
                <Link to={`/order/${o.no}`} className="order-row">
                  <span className="order-no">{o.no}</span>
                  <span>{o.lines.map((l) => l.name).join('、')}</span>
                  <span className="muted">{formatDate(o.createdAt.slice(0, 10))}</span>
                  <span className="price">NT$ {money(o.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="member-block">
        <h2 className="member-h">收藏<span className="en-label">favorites</span></h2>
        {favTickets.length + favShops.length === 0 ? (
          <p className="muted">在店家或票券上點愛心，就會收進這裡。</p>
        ) : (
          <>
            {favShops.length > 0 && (
              <div className="fav-shops">
                {favShops.map((s) => (
                  <Link key={s.id} to={`/shop/${s.id}`} className="map-legend-item">
                    <Photo src={s.hero} alt="" shape="circle" />
                    <div><p className="map-legend-name">{s.name}</p>{s.status && <Stamp>{s.status}</Stamp>}</div>
                  </Link>
                ))}
              </div>
            )}
            <div className="grid-3">
              {favTickets.map((t) => <TicketCard key={t.id} ticket={t} />)}
            </div>
          </>
        )}
        {favorites.length > 0 && <button type="button" className="more-link fav-clear" onClick={() => favorites.forEach(toggleFavorite)}>clear all</button>}
      </section>

      <section className="member-block">
        <h2 className="member-h">寫評價<span className="en-label">reviews</span></h2>
        <p className="muted">玩完之後，可以替去過的店家寫評價（買過才能寫）。評價功能為示意，尚未開放送出。</p>
      </section>
    </div>
  )
}
