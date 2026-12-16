import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EnLabel } from '../components/editorial.jsx'
import { AnimatedNumber, Stamp } from '../components/ui.jsx'
import { getTicket, shops } from '../lib/data.js'
import { formatDate } from '../lib/dates.js'
import { money } from '../lib/pricing.js'
import { useStore } from '../lib/store.jsx'

// 示意的歷史訂單，讓後台畫面不會空白
const SAMPLE = {
  'lai-home': [
    { no: '示意-0001', name: '陶與謠的午後', date: '2026-12-05', qty: 2, applied: '套票價', total: 1600 },
    { no: '示意-0002', name: '野茶茶席', date: '2026-12-09', qty: 4, applied: '平日價', total: 1400 },
    { no: '示意-0003', name: '捏陶體驗', date: '2026-12-13', qty: 8, applied: '團購價（8 人以上 9 折）', total: 4320, listTotal: 4800 },
  ],
  'lo-academy': [
    { no: '示意-0004', name: '老屋導覽', date: '2026-12-06', qty: 6, applied: '團購價（4 人以上 95 折）', total: 1995, listTotal: 2100 },
    { no: '示意-0005', name: '上南片導覽', date: '2026-12-10', qty: 3, applied: '平日價', total: 750 },
  ],
}

function Toggle({ on, onChange, label, hint }) {
  return (
    <div className="toggle-row">
      <div>
        <p className="toggle-label">{label}</p>
        <p className="muted">{hint}</p>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label={label} className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)}>
        <span />
      </button>
    </div>
  )
}

export default function Dashboard() {
  const [shopId, setShopId] = useState('lai-home')
  const { orders, shopSettings, setShopSetting } = useStore()
  const settings = shopSettings[shopId] || {}
  const weekdayOn = settings.weekdayEnabled !== false
  const groupOn = settings.groupEnabled !== false

  const real = orders.flatMap((o) =>
    o.lines
      .filter((l) => l.type === 'ticket' && (l.shopId || getTicket(l.ticketId)?.shopId) === shopId)
      .map((l) => ({
        no: o.no, name: l.name, date: l.date, qty: l.qty, applied: l.applied, total: l.total,
        shopIncome: l.shopIncome ?? Math.round(l.total * 0.8),
        platformIncome: l.platformIncome ?? l.total - Math.round(l.total * 0.8),
        real: true,
      })),
  )
  const sample = SAMPLE[shopId].map((s) => {
    const base = s.listTotal || s.total
    const shopIncome = Math.round(base * 0.8)
    return { ...s, shopIncome, platformIncome: s.total - shopIncome }
  })
  const rows = [...real, ...sample]
  const income = rows.reduce((s, r) => s + r.shopIncome, 0)
  const commission = rows.reduce((s, r) => s + r.platformIncome, 0)
  const gross = rows.reduce((s, r) => s + r.total, 0)

  return (
    <div className="wrap dashboard-page">
      <p className="crumbs"><Link to="/">首頁</Link> / <span>店家後台</span></p>
      <section className="dash-head">
        <div>
          <EnLabel>shop dashboard ・ demo</EnLabel>
          <h1 className="page-hand-title">店家後台</h1>
          <p className="muted">示意畫面：切換開關會立即影響前台票券的價格。</p>
        </div>
        <div className="dash-shops" role="tablist" aria-label="切換店家">
          {shops.map((s) => (
            <button key={s.id} type="button" role="tab" aria-selected={shopId === s.id} className={`chip ${shopId === s.id ? 'on' : ''}`} onClick={() => setShopId(s.id)}>{s.name}</button>
          ))}
        </div>
      </section>

      <div className="dash-grid">
        <section className="dash-card">
          <h2 className="dash-h">價格設定</h2>
          <Toggle on={weekdayOn} onChange={(v) => setShopSetting(shopId, { weekdayEnabled: v })} label="平日價" hint="週一至週五套用平日價，折扣由店家吸收。" />
          <Toggle on={groupOn} onChange={(v) => setShopSetting(shopId, { groupEnabled: v })} label="參加團購" hint="4 人以上 95 折、8 人以上 9 折，折扣由平台從佣金負擔，你照原價拿 80%。" />
          <Link to={`/shop/${shopId}`} className="more-link">view shop page</Link>
        </section>

        <section className="dash-card dash-money">
          <h2 className="dash-h">本月收入<span className="muted">（2026 年 12 月・示意）</span></h2>
          <div className="dash-nums">
            <div><p className="label">訂單金額</p><p className="price">NT$ <AnimatedNumber value={gross} /></p></div>
            <div><p className="label">店家實收</p><p className="price olive">NT$ <AnimatedNumber value={income} /></p></div>
            <div><p className="label">平台佣金</p><p className="price">NT$ <AnimatedNumber value={commission} /></p></div>
          </div>
          <div className="split-bar"><span className="split-shop" style={{ width: `${(income / Math.max(1, gross)) * 100}%` }} /><span className="split-platform" style={{ flex: 1 }} /></div>
          <p className="muted">團購折扣由平台佣金吸收，所以團購訂單的平台佣金會少於 20%。</p>
        </section>
      </div>

      <section className="dash-card dash-orders">
        <h2 className="dash-h">訂單列表</h2>
        <div className="compare">
          <table>
            <thead>
              <tr><th>訂單</th><th>票券</th><th>日期</th><th className="num">人數</th><th>套用優惠</th><th className="num">金額</th><th className="num">店家實收</th></tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={`${r.no}-${i}`}>
                  <td>{r.real ? r.no : <Stamp>示意</Stamp>}</td>
                  <td>{r.name}</td>
                  <td>{formatDate(r.date)}</td>
                  <td className="num">{r.qty}</td>
                  <td>{r.applied}</td>
                  <td className="num">{money(r.total)}</td>
                  <td className="num olive">{money(r.shopIncome)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="dash-order-cards">
          {rows.map((r, i) => (
            <li key={`${r.no}-m${i}`}>
              <p><strong>{r.name}</strong>・{formatDate(r.date)}・{r.qty} 人</p>
              <p className="muted">{r.applied}・NT$ {money(r.total)}・實收 {money(r.shopIncome)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
