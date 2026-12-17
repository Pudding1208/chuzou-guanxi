import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import InquiryForm from '../components/InquiryForm.jsx'
import { EnLabel, Peep, Photo, SectionHead } from '../components/editorial.jsx'
import { AnimatedNumber, Reveal, Stamp } from '../components/ui.jsx'
import { getShop, tour } from '../lib/data.js'
import { formatDate, seatsLeft } from '../lib/dates.js'
import { money } from '../lib/pricing.js'
import { useStore } from '../lib/store.jsx'

const STOP_PHOTOS = ['images/lo-academy/front.jpg', 'images/region/niulan-river-bridge.jpg', 'images/region/shang-nanpian.jpg', 'images/lai-home/courtyard-path.jpg']
const PSEUDO = { id: tour.id, capacity: tour.capacity }

const WITH_US = [
  ['time', '配合你們的時間', '依學期或活動行事曆安排，平日、假日皆可。'],
  ['route', '依需求調整行程', '以稻浪走讀為基礎，可以延長、精簡，或聚焦在特定主題。'],
  ['schools', '為學校設計', '搭配學習單、田野觀察與課後回饋，讓走讀成為一堂課。'],
  ['groups', '為團體安排', '社區、社團與協會，可加入職人分享或手作體驗。'],
]
const SEASON_PHOTO = { summer: 'images/region/shang-nanpian.jpg', autumn: 'images/hero/kansai-tea-field.jpg' }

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
  const [date, setDate] = useState(tour.editions[0].date)
  const [qty, setQty] = useState(2)
  const [shuttle, setShuttle] = useState(null)
  const { addTour, membership } = useStore()
  const isMember = membership !== 'free'
  const base = isMember ? tour.memberPrice : tour.price
  const shuttleOpt = tour.shuttles.find((x) => x.id === shuttle)
  const sh = shuttleOpt ? shuttleOpt.price : 0
  const unit = base + sh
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
          <h1 className="tour-title">一年只走兩次<br />的關西</h1>
          <div className="tour-hero-text">
            <EnLabel>guided walk ・ july & november</EnLabel>
            <p className="tour-name">{tour.name}</p>
            <p>{tour.summary}</p>
            <p className="muted">帶領：{tour.leader}・{tour.duration}</p>
            <div className="tour-hero-links">
              <a href="#book" onClick={(e) => { e.preventDefault(); document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' }) }} className="more-link">book a day</a>
              <a href="#with-us" onClick={(e) => { e.preventDefault(); document.getElementById('with-us')?.scrollIntoView({ behavior: 'smooth' }) }} className="more-link">for schools & groups</a>
            </div>
          </div>
          <Photo src="images/region/niulan-river.jpg" alt="牛欄河" shape="blob3" className="tour-hero-photo" eager />
        </div>
      </section>

      <section className="section wrap">
        <SectionHead title="夏天一次，秋天一次" en="two seasons" sub="7 月與 11 月，是上南片看得到稻浪的兩個月。每一季只辦一天，一團 15–20 人。" />
        <div className="editions">
          {tour.editions.map((e, i) => (
            <Reveal key={e.id} className="edition" delay={i * 120}>
              <Photo src={SEASON_PHOTO[e.season]} alt={e.label} shape={i ? 'blob2' : 'arch'} ratio="4 / 3" />
              <p className="en-label">{e.season} ・ {e.date.slice(0, 4)}</p>
              <h3 className="edition-name">{e.label}</h3>
              <p className="edition-date">{formatDate(e.date)}・09:40 集合</p>
              <p>{e.desc}</p>
            </Reveal>
          ))}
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
          <SectionHead title="報名這一季" en="join us" />
          <p>一年兩次，每一季只辦一天，一團 15–20 人。{tour.note}</p>
          <ul className="tour-includes">
            <li>在地團體全程帶領</li>
            <li>羅屋書院老屋導覽、上南片稻田導覽</li>
            <li>賴在家陶藝下午茶</li>
            <li>午餐自理，不含住宿</li>
            <li>交通可自行前往，或加購高鐵新竹站、台鐵新竹站來回接駁（每人 NT$ {money(tour.shuttles[0].price)}，示意）</li>
          </ul>
          <div className="member-offer">
            <p className="member-offer-k">出走同行者會員價</p>
            <p>付費會員報名走讀團，每人 NT$ {money(tour.memberPrice)}（原價 NT$ {money(tour.price)}，示意）。{isMember ? '你已經是出走同行者，結帳會自動套用。' : <>還不是會員？<Link to="/membership" className="text-link">看看會員方案</Link>。</>}</p>
          </div>
          <Peep name="ld-590" className="tour-peep" />
        </div>
        <div className="booking">
          <h2 className="booking-h">預約走讀團</h2>
          <p className="label">選一季（09:40 集合）</p>
          <div className="session-list">
            {tour.editions.map((e) => {
              const l = seatsLeft(PSEUDO, e.date, time)
              return (
                <button key={e.id} type="button" className={`session ${e.date === date ? 'on' : ''}`} disabled={l === 0} onClick={() => setDate(e.date)}>
                  <span>{e.label}</span>
                  <span className="session-date">{formatDate(e.date)}</span>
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
          <p className="label addon-label">交通（可加購來回接駁）</p>
          <div className="addons" role="radiogroup" aria-label="交通加購">
            <label className={`addon ${!shuttle ? 'on' : ''}`}>
              <input type="radio" name="shuttle" checked={!shuttle} onChange={() => setShuttle(null)} />
              <span className="addon-main"><span className="addon-name">自行前往</span><span className="muted">09:40 在羅屋書院門口集合</span></span>
              <span className="addon-price">—</span>
            </label>
            {tour.shuttles.map((o) => (
              <label key={o.id} className={`addon ${shuttle === o.id ? 'on' : ''}`}>
                <input type="radio" name="shuttle" checked={shuttle === o.id} onChange={() => setShuttle(o.id)} />
                <span className="addon-main">
                  <span className="addon-name">{o.label}來回接駁</span>
                  <span className="muted">{o.go}；{o.back}</span>
                </span>
                <span className="addon-price">＋NT$ {money(o.price)}／人</span>
              </label>
            ))}
          </div>
          <div className="price-box">
            <div className="applied-row">
              <Stamp>{isMember ? '會員價' : '走讀團價'}</Stamp>
              <span className="muted">{isMember ? `原價 NT$ ${money(tour.price)}` : `會員每人 NT$ ${money(tour.memberPrice)}`}</span>
            </div>
            <div className="price-line"><span>{isMember ? '會員價' : '走讀團'} NT$ {money(base)} × {q} 人</span></div>
            {shuttleOpt && <div className="price-line"><span>{shuttleOpt.label}接駁 NT$ {money(sh)} × {q} 人</span></div>}
            <p className="price-total"><span>合計</span><span className="price">NT$ <AnimatedNumber value={unit * q} /></span></p>
            {isMember && <p className="olive">會員價省 NT$ {money((tour.price - base) * q)}</p>}
          </div>
          <div className="booking-actions">
            <button type="button" className="btn btn-primary btn-block" onClick={() => { addTour({ date, time, qty: q, shuttle }); nav('/cart') }}>加入購物車</button>
          </div>
          <p className="muted booking-note">集合：{tour.meet}<br />價格皆為示意，模擬預約，不會真的收款。</p>
        </div>
      </section>

      <section className="section wrap tour-with-us" id="with-us">
        <SectionHead title="學校與地方團體，一起來辦" en="for schools & groups" />
        <div className="with-us-intro">
          <Photo src="images/lo-academy/eaves.jpg" alt="羅屋書院的屋簷" shape="arch" ratio="4 / 5" className="with-us-photo" />
          <div className="with-us-text">
            <p className="with-us-lead">想帶學生走進地方學的現場，或和社區、社團夥伴一起認識關西？</p>
            <p>我們可以依你們的行事曆與需求，量身規劃一趟專屬的走讀。不必等到夏季或秋季場次，人數、時間與主題，都能一起討論。</p>
            <ol className="with-us-points">
              {WITH_US.map(([en, title, text], i) => (
                <Reveal as="li" key={en} delay={i * 90}>
                  <p className="with-us-no">{String(i + 1).padStart(2, '0')} ・ {en}</p>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
        <div className="with-us-form">
          <div className="with-us-form-head">
            <p className="en-label">contact</p>
            <h3>先聊聊你們的想法</h3>
            <p>留下聯絡方式與大概的需求，我們會在 3 個工作天內與你聯繫，再一起把行程慢慢排出來。</p>
          </div>
          <InquiryForm
            submitLabel="送出洽詢"
            doneText="我們會在 3 個工作天內與你聯繫，一起討論時間與行程。"
            fields={[
              { id: 't-org', label: '學校或團體名稱', required: true },
              { id: 't-name', label: '聯絡人', required: true },
              { id: 't-contact', label: 'Email 或電話', required: true },
              { id: 't-kind', label: '單位類型', type: 'select', options: ['學校', '地方團體／社區', '社團／協會', '企業', '其他'] },
              { id: 't-size', label: '預計人數', placeholder: '例如：30 人' },
              { id: 't-when', label: '希望的時間', placeholder: '例如：明年 4 月的平日' },
              { id: 't-idea', label: '想法或需求', type: 'textarea', wide: true },
            ]}
          />
        </div>
      </section>
    </article>
  )
}
