import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EnLabel, Peep, Photo, SectionHead } from '../components/editorial.jsx'
import { AnimatedNumber, Reveal, Stamp } from '../components/ui.jsx'
import { getShop, tour } from '../lib/data.js'
import { formatDate, seatsLeft, startOfToday, toKey } from '../lib/dates.js'
import { money } from '../lib/pricing.js'
import { useStore } from '../lib/store.jsx'

const STOP_PHOTOS = ['images/lo-academy/front.jpg', 'images/region/niulan-river-bridge.jpg', 'images/region/shang-nanpian.jpg', 'images/lai-home/courtyard-path.jpg']
const PSEUDO = { id: tour.id, capacity: tour.capacity }

function nextSessions(n = 6) {
  const out = []
  const d = startOfToday()
  d.setDate(d.getDate() + 3)
  while (out.length < n) {
    if (tour.days.includes(d.getDay())) out.push(toKey(d))
    d.setDate(d.getDate() + 1)
  }
  return out
}

// 手繪路線：隨捲動畫出
function useDrawProgress(ref) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const v = (vh * 0.7 - r.top) / r.height
      setP(Math.max(0, Math.min(1, v)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [ref])
  return p
}

export default function Tour() {
  const sessions = useMemo(() => nextSessions(), [])
  const [date, setDate] = useState(sessions[0])
  const [qty, setQty] = useState(2)
  const { addTour } = useStore()
  const nav = useNavigate()
  const routeRef = useRef(null)
  const progress = useDrawProgress(routeRef)
  const time = tour.slots[0]
  const left = seatsLeft(PSEUDO, date, time)
  const maxQty = Math.max(1, left)
  const q = Math.min(qty, maxQty)

  return (
    <article className="tour-page">
      <section className="wrap tour-hero">
        <p className="crumbs"><Link to="/">首頁</Link> / <span>走讀團</span></p>
        <div className="tour-hero-grid">
          <h1 className="tour-title">跟著在地人，<br />走一天關西</h1>
          <div className="tour-hero-text">
            <EnLabel>guided walk ・ every saturday</EnLabel>
            <p className="tour-name">{tour.name}</p>
            <p>{tour.summary}</p>
            <p className="muted">帶領：{tour.leader}・{tour.duration}</p>
            <a href="#book" onClick={(e) => { e.preventDefault(); document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' }) }} className="more-link">book a day</a>
          </div>
          <Photo src="images/region/niulan-river.jpg" alt="牛欄河" shape="blob3" className="tour-hero-photo" eager />
        </div>
      </section>

      <section className="section wrap">
        <SectionHead title="這一天會走過哪裡" en="route" sub="路線會隨著你往下捲動慢慢畫出來。" />
        <div className="route" ref={routeRef}>
          <svg className="route-line" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
            <path d="M50 0 C 20 120, 80 220, 50 330 S 20 560, 50 660 S 80 880, 50 1000" pathLength="1" style={{ strokeDashoffset: 1 - progress }} />
          </svg>
          {tour.stops.map((s, i) => {
            const shop = s.shopId ? getShop(s.shopId) : null
            const on = progress > (i + 0.3) / tour.stops.length
            return (
              <div key={s.title} className={`route-stop ${i % 2 ? 'right' : 'left'} ${on ? 'on' : ''}`}>
                <span className="route-dot" />
                <div className="route-card">
                  <Photo src={STOP_PHOTOS[i]} alt={s.title} shape={i % 2 ? 'blob2' : 'blob'} ratio="4 / 3" />
                  <p className="route-time">stop {String(i + 1).padStart(2, '0')} ・ {s.time}</p>
                  <h3 className="route-title">{s.title}</h3>
                  <p>{s.desc}</p>
                  {shop ? <Link to={`/shop/${shop.id}`} className="more-link">{shop.name}</Link> : <span className="muted">午餐自理</span>}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="section-tight wrap tour-book" id="book">
        <div className="tour-book-info">
          <SectionHead title="選一個星期六" en="sessions" />
          <p>每週六出發，一團最多 {tour.capacity} 人。{tour.note}</p>
          <ul className="tour-includes">
            <li>在地團體全程帶領</li>
            <li>羅屋書院老屋導覽、上南片稻田導覽</li>
            <li>賴在家陶藝下午茶</li>
            <li>午餐自理，不含交通與住宿</li>
          </ul>
          <p className="muted">15 人以上、公司或學校團體，請改用<Link to="/groups" className="text-link">團體與企業方案</Link>。</p>
          <Peep name="ld-590" className="tour-peep" />
        </div>
        <div className="booking">
          <h2 className="booking-h">預約走讀團</h2>
          <p className="label">場次（09:40 集合）</p>
          <div className="session-list">
            {sessions.map((k) => {
              const l = seatsLeft(PSEUDO, k, time)
              return (
                <button key={k} type="button" className={`session ${k === date ? 'on' : ''}`} disabled={l === 0} onClick={() => setDate(k)}>
                  <span>{formatDate(k)}</span>
                  <span className={`slot-left ${l <= 3 ? 'few' : ''}`}>{l === 0 ? '額滿' : `剩 ${l} 位`}</span>
                </button>
              )
            })}
          </div>
          <div className="qty-row">
            <p className="label">人數</p>
            <div className="stepper">
              <button type="button" onClick={() => setQty(Math.max(1, q - 1))} disabled={q <= 1} aria-label="減少人數">−</button>
              <span>{q} 人</span>
              <button type="button" onClick={() => setQty(Math.min(maxQty, q + 1))} disabled={q >= maxQty} aria-label="增加人數">＋</button>
            </div>
          </div>
          <div className="price-box">
            <div className="applied-row"><Stamp>走讀團價</Stamp><span className="muted">不另套團購價</span></div>
            <div className="price-line"><span>NT$ {money(tour.price)} × {q} 人</span></div>
            <p className="price-total"><span>合計</span><span className="price">NT$ <AnimatedNumber value={tour.price * q} /></span></p>
          </div>
          <div className="booking-actions">
            <button type="button" className="btn btn-primary btn-block" onClick={() => { addTour({ date, time, qty: q }); nav('/cart') }}>加入購物車</button>
          </div>
          <p className="muted booking-note">集合：{tour.meet}<br />模擬預約，不會真的收款。</p>
        </div>
      </section>
    </article>
  )
}
