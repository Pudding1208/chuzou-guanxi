import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import WatercolorMap from '../components/WatercolorMap.jsx'
import { EnLabel, Photo, SectionHead } from '../components/editorial.jsx'
import { MiniProduct, Reveal, Stamp, TicketCard } from '../components/ui.jsx'
import { FILTERS, products, shops, ticketMatches, tickets } from '../lib/data.js'
import { formatDate } from '../lib/dates.js'

export default function Region() {
  const [params, setParams] = useSearchParams()
  const filter = params.get('type') || 'all'
  const date = params.get('date')

  const setFilter = (key) => {
    const next = new URLSearchParams(params)
    if (key === 'all') next.delete('type')
    else next.set('type', key)
    setParams(next, { replace: true })
  }

  const visibleTickets = useMemo(() => (filter === 'goods' ? [] : tickets.filter((t) => ticketMatches(t, filter))), [filter])
  const visibleShops = shops.filter((s) => filter === 'all' || s.categories.includes(filter))
  const showGoods = filter === 'all' || filter === 'goods'

  return (
    <>
      <section className="region-hero wrap">
        <p className="crumbs"><Link to="/">首頁</Link> / <span>新竹關西</span></p>
        <div className="region-hero-grid">
          <h1 className="region-title">新竹關西</h1>
          <div className="region-intro">
            <EnLabel>area 01 ・ hsinchu guanxi</EnLabel>
            <p className="region-tagline">牛欄河慢慢流過的客家小鎮</p>
            <p>關西是全台最大的仙草產區，也曾是全台茶葉出口量最大的茶鄉。仙草、水果、茶葉，是在地人說的「關西三寶」。</p>
            <p>這裡人口老化、年輕人外移，店家假日人多、平日冷清。出走計劃從這裡開始，帶你去認識留在這裡、回到這裡的人。</p>
          </div>
          <div className="region-photos">
            <Photo src="images/region/dongan-bridge.jpg" alt="東安古橋" shape="blob2" eager />
            <Photo src="images/region/niulan-river.jpg" alt="牛欄河" shape="arch" />
          </div>
        </div>
      </section>

      <section className="section wrap">
        <SectionHead title="在地圖上找找看" en="map" />
        <div className="map-block">
          <div className="region-map">
            <WatercolorMap shops={shops} />
          </div>
          <div className="map-legend">
            {shops.map((s) => (
              <Link key={s.id} to={`/shop/${s.id}`} className="map-legend-item">
                <Photo src={s.hero} alt="" shape="circle" credit={false} />
                <div>
                  <p className="map-legend-name">{s.name}</p>
                  <p className="muted">{s.address}</p>
                </div>
              </Link>
            ))}
            <p className="muted">點地圖上的印章，可以直接走進店家。地圖可拖曳、縮放。</p>
          </div>
        </div>
      </section>

      <section className="section-tight wrap region-list">
        <div className="filter-bar" role="tablist" aria-label="分類篩選">
          {FILTERS.map((f) => (
            <button key={f.key} type="button" role="tab" aria-selected={filter === f.key} className={`chip ${filter === f.key ? 'on' : ''}`} onClick={() => setFilter(f.key)}>
              {f.label}
            </button>
          ))}
          {date && (
            <span className="filter-date">
              你選的日期：{formatDate(date)}
              <button type="button" className="chip-x" onClick={() => { const n = new URLSearchParams(params); n.delete('date'); setParams(n, { replace: true }) }} aria-label="清除日期">×</button>
            </span>
          )}
        </div>

        {visibleShops.length > 0 && (
          <>
            <div className="list-h"><h2>店家與職人</h2><EnLabel>artisans</EnLabel></div>
            <div className="shop-rows">
              {visibleShops.map((s) => (
                <Reveal key={s.id}>
                  <Link to={`/shop/${s.id}`} className="shop-row">
                    <Photo src={s.hero} alt={s.name} credit={false} />
                    <div className="shop-row-body">
                      <p className="shop-row-name">{s.name}{s.status && <Stamp>{s.status}</Stamp>}</p>
                      <p className="muted">{s.artisan}・{s.artisanRole}</p>
                      <p>{s.lead}</p>
                      <p className="muted">{tickets.filter((t) => t.shopId === s.id).length} 種票券・{s.address}</p>
                      <span className="more-link">visit</span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </>
        )}

        {visibleTickets.length > 0 && (
          <>
            <div className="list-h"><h2>可以做的事</h2><EnLabel>tickets</EnLabel></div>
            <div className="grid-3">
              {visibleTickets.map((t, i) => (
                <Reveal key={t.id} delay={(i % 3) * 80}>
                  <TicketCard ticket={t} date={date} />
                </Reveal>
              ))}
            </div>
          </>
        )}

        {showGoods && (
          <>
            <div className="list-h">
              <h2>帶點關西回家</h2><EnLabel>goods</EnLabel>
              <Link to="/goods" className="more-link">shop</Link>
            </div>
            <div className="grid-4">
              {products.slice(0, filter === 'goods' ? 8 : 4).map((p) => <MiniProduct key={p.id} product={p} />)}
            </div>
          </>
        )}
      </section>
    </>
  )
}
