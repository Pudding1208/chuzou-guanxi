import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import TeaStainHero from '../components/TeaStainHero.jsx'
import { EnLabel, Peep, Photo, SectionHead } from '../components/editorial.jsx'
import { Reveal, Stamp, TicketCard } from '../components/ui.jsx'
import { getShop, getTicket, shops, stories, tickets, tour } from '../lib/data.js'
import { money } from '../lib/pricing.js'
import { startOfToday, toKey } from '../lib/dates.js'

const SEASON_PICKS = ['lai-afternoon', 'lo-tour', 'lai-tea']
const STRIP = [
  'images/lai-home/doorway.jpg',
  'images/tickets/lai-clay.jpg',
  'images/lo-academy/front.jpg',
  'images/region/niulan-river-bridge.jpg',
  'images/region/dongan-bridge-2.jpg',
  'images/lo-academy/eaves.jpg',
]
const TOUR_PHOTOS = ['images/lo-academy/front.jpg', 'images/region/niulan-river-bridge.jpg', 'images/region/shang-nanpian.jpg', 'images/lai-home/courtyard-path.jpg']

function SearchBar() {
  const nav = useNavigate()
  const [type, setType] = useState('all')
  const [date, setDate] = useState('')
  const today = toKey(startOfToday())
  return (
    <form
      className="search"
      onSubmit={(e) => {
        e.preventDefault()
        const q = new URLSearchParams()
        if (type !== 'all') q.set('type', type)
        if (date) q.set('date', date)
        nav(`/region/kansai${q.toString() ? `?${q}` : ''}`)
      }}
    >
      <div className="field">
        <label htmlFor="s-region">地區</label>
        <select id="s-region" className="input" defaultValue="kansai">
          <option value="kansai">新竹關西</option>
          <option disabled>台東池上（即將開放）</option>
          <option disabled>苗栗南庄（即將開放）</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="s-type">想做什麼</label>
        <select id="s-type" className="input" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">都可以</option>
          <option value="experience">職人體驗</option>
          <option value="food">餐食</option>
          <option value="tour">導覽</option>
          <option value="goods">選物</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="s-date">哪一天</label>
        <input id="s-date" className="input" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <button className="btn btn-primary search-btn" type="submit">出發看看</button>
    </form>
  )
}

export default function Home() {
  const weekdayDeals = [...tickets].sort((a, b) => (b.holidayPrice - b.weekdayPrice) - (a.holidayPrice - a.weekdayPrice)).slice(0, 5)

  return (
    <>
      {/* 開場 */}
      <section className="hero">
        <TeaStainHero className="hero-canvas" />
        <div className="hero-inner">
          <div className="hero-copy">
            <h1 className="hero-title">
              <span>每個地方，</span>
              <span>都有值得深入</span>
              <span>探索的故事</span>
            </h1>
            <div className="hero-side">
              <EnLabel>vol.01 guanxi</EnLabel>
              <p>出走計劃帶你去新竹關西，<br />認識留在這裡、回到這裡的人。</p>
              <Link to="/region/kansai" className="more-link">start from guanxi</Link>
            </div>
          </div>
          <Photo src="images/hero/kansai-tea-field.jpg" alt="新竹關西的茶園與遠山" shape="blob" className="hero-photo" eager />
          <p className="hero-vertical"><span>新竹關西</span><span>地方職人與旅人的探索平台</span></p>
        </div>
        <p className="hero-hint">move your cursor ── 游標走過的地方，關西會從紙上浮現</p>
      </section>

      <section className="wrap search-wrap">
        <div className="search-head">
          <h2 className="search-title">找一天，去關西</h2>
          <EnLabel>find your day</EnLabel>
        </div>
        <SearchBar />
      </section>

      {/* 引言 */}
      <section className="section wrap intro">
        <Reveal className="intro-title hand" as="h2">
          <span>去關西，</span>
          <span>慢慢認識</span>
          <span>一個人</span>
        </Reveal>
        <Reveal className="intro-text" delay={150}>
          <p>關西的早晨，是從牛欄河上的薄霧開始的。</p>
          <p>
            東安古橋在河上站了快一百年，看過挑茶下山的人、趕集的人，也看過一個又一個離開、又回來的孩子。這裡曾是全台茶葉出口最多的茶鄉，山坡上至今還種著仙草與茶，風吹過來，帶一點草香。
          </p>
          <p>
            年輕人走了，老房子還在等。假日熱鬧一陣，平日的巷子安安靜靜，店家擦著桌子，等一個願意坐下來的人。
          </p>
          <p>
            我們想做的，不是帶你多收集幾個景點，而是陪你推開一扇三合院的木門，接過一杯熱茶，聽留下來的人，慢慢說他們的故事。
          </p>
          <p className="intro-last">你多留一個平日，這座小鎮就多一天的溫度。</p>
          <Link to="/about" className="more-link">about us</Link>
        </Reveal>
      </section>

      {/* 照片橫條 */}
      <div className="strip" aria-hidden="true">
        {STRIP.map((src) => (
          <Photo key={src} src={src} credit={false} className="strip-item" />
        ))}
      </div>

      {/* 本季推薦 */}
      <section className="section wrap">
        <SectionHead title="這個季節，去做一件事" en="seasonal picks" sub="冬天的關西適合慢一點。找一個下午，坐下來，用手做點什麼。" />
        <div className="grid-3">
          {SEASON_PICKS.map((id, i) => (
            <Reveal key={id} delay={i * 120}>
              <TicketCard ticket={getTicket(id)} ratio="4 / 5" />
            </Reveal>
          ))}
        </div>
        <div className="more-row"><Link to="/region/kansai" className="more-link">view all</Link></div>
      </section>

      {/* 精選職人 */}
      <section className="section artisans">
        <div className="wrap">
          <SectionHead title="認識在地的人" en="artisans" />
          {shops.map((s, i) => (
            <Reveal key={s.id} className={`artisan ${i % 2 ? 'artisan-rev' : ''}`}>
              <Photo src={s.hero} alt={s.name} shape={i % 2 ? 'blob2' : 'blob3'} className="artisan-photo" ratio="5 / 4" />
              <div className="artisan-body">
                <span className={`artisan-badge ${i % 2 ? 'gold' : ''}`}>{i % 2 ? '老屋' : '陶與茶'}</span>
                <h3 className="artisan-tagline hand">{s.tagline}</h3>
                <p className="artisan-name">
                  {s.name}
                  {s.status && <Stamp>{s.status}</Stamp>}
                </p>
                <p className="muted">{s.artisan}・{s.artisanRole}</p>
                <p className="artisan-lead">{s.lead}</p>
                <Link to={`/shop/${s.id}`} className="more-link">meet {i % 2 ? 'lo ink house' : 'lai home'}</Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 走讀團 */}
      <section className="section wrap">
        <SectionHead title="一年只走兩次的關西" en="guided walk" sub={`${tour.summary}`} />
        <ol className="walk">
          {tour.stops.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 140} className="walk-stop">
              <Photo src={TOUR_PHOTOS[i]} alt={s.title} shape="circle" credit={false} />
              <p className="walk-time">{s.time}</p>
              <p className="walk-title">{s.title}</p>
              <p className="muted">{s.shopId ? getShop(s.shopId).name : '午餐自理'}</p>
            </Reveal>
          ))}
        </ol>
        <div className="walk-foot">
          <p><span className="price walk-price">NT$ {money(tour.price)}</span><span className="muted">／人・會員 NT$ {money(tour.memberPrice)}・示意・7 月與 11 月各一天</span></p>
          <Link to="/tour" className="more-link">view the route</Link>
        </div>
      </section>

      {/* 地方故事 */}
      <section className="section stories">
        <div className="wrap">
          <SectionHead title="地方故事" en="stories" sub="先讀故事，再決定要不要出發。" />
          <div className="story-list">
            {stories.map((st, i) => (
              <Reveal key={st.id} delay={i * 120}>
                <Link to={`/stories/${st.id}`} className="story-item">
                  <Photo src={st.image} alt="" ratio="3 / 2" credit={false} />
                  <p className="en-label">{String(i + 1).padStart(2, '0')} ・ {getShop(st.shopId).name}</p>
                  <h3 className="story-title">{st.title}</h3>
                  <p className="story-excerpt">{st.excerpt}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 平日優惠 */}
      <section className="section wrap weekday">
        <Reveal className="weekday-head">
          <SectionHead title="平日的關西" en="weekday" vertical />
          <div className="weekday-text">
            <Stamp tone="olive" round>平日優惠</Stamp>
            <p className="weekday-lead">假日的關西很熱鬧，平日的關西比較安靜。挑一個平日來，用比較少的錢，換一個可以慢慢聊天的下午。</p>
            <p className="muted">平日價適用週一至週五，價格皆為示意。</p>
          </div>
        </Reveal>
        <ul className="weekday-list">
          {weekdayDeals.map((t) => (
            <li key={t.id}>
              <Link to={`/ticket/${t.id}`} className="weekday-row">
                <span className="weekday-shop">{getShop(t.shopId).shortName}</span>
                <span className="weekday-name">{t.name}</span>
                <span className="price-strike">{money(t.holidayPrice)}</span>
                <span className="weekday-arrow" aria-hidden="true">→</span>
                <span className="price olive">平日 {money(t.weekdayPrice)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 會員 */}
      <section className="section-tight wrap member">
        <Peep name="ld-982" className="member-peep" />
        <div>
          <EnLabel>membership</EnLabel>
          <h2 className="member-title hand">成為出走同行者</h2>
          <p>
            每個人都可以免費使用出走計劃。如果你也想陪這些地方走久一點，可以加入付費會員：優先預約限定場次、試走新路線，會費的 10% 會投入地方基金，用在老屋修繕與職人傳承。
          </p>
          <div className="member-actions">
            <Link to="/membership" className="more-link">membership plan</Link>
            <span className="muted">月費 100 元・年費 990 元（示意）</span>
          </div>
        </div>
        <Peep name="ld-1881" className="member-peep" />
      </section>
    </>
  )
}
