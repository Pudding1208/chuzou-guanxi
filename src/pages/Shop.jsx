import { Link, useParams } from 'react-router-dom'
import { EnLabel, Photo, SectionHead } from '../components/editorial.jsx'
import { HeartButton, MiniProduct, Reveal, Stamp, Stars, TicketCard } from '../components/ui.jsx'
import { getShop, KIND_LABEL, products, ticketsOf } from '../lib/data.js'
import { money } from '../lib/pricing.js'
import ComingSoon from './ComingSoon.jsx'

const KIND_ORDER = ['tour', 'food', 'experience', 'bundle']
const ASIDE_PHOTO = { 'lai-home': 'images/tickets/lai-tea.jpg', 'lo-academy': 'images/tickets/lo-meal.jpg' }
const VISIT_PHOTO = { 'lai-home': 'images/region/dongan-bridge-2.jpg', 'lo-academy': 'images/lo-academy/big-tree.jpg' }

export default function Shop() {
  const { id } = useParams()
  const shop = getShop(id)
  if (!shop) return <ComingSoon title="這家店" notFound />

  const list = ticketsOf(shop.id).sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind))
  const works = products.filter((p) => p.shopId === shop.id)
  const gallery = shop.gallery || []

  return (
    <article className="shop-page">
      <section className="shop-hero wrap">
        <p className="crumbs"><Link to="/">首頁</Link> / <Link to="/region/kansai">新竹關西</Link> / <span>{shop.name}</span></p>
        <div className="shop-hero-grid">
          <h1 className="shop-hero-name">{shop.name}</h1>
          <div className="shop-hero-text">
            <EnLabel>{shop.id === 'lai-home' ? 'lai home ・ pottery & tea' : 'lo ink house ・ since 1913'}</EnLabel>
            <div className="shop-hero-tags">
              {shop.status && <Stamp>{shop.status}</Stamp>}
              <HeartButton id={`shop:${shop.id}`} label={shop.name} />
            </div>
            <p className="shop-hero-tagline">{shop.tagline}</p>
            <p>{shop.lead}</p>
            <p className="muted">職人：{shop.artisan}（{shop.artisanRole}）{shop.partner && `，與太太${shop.partner}一起經營`}</p>
            <a href="#tickets" onClick={(e) => { e.preventDefault(); document.getElementById('tickets')?.scrollIntoView({ behavior: 'smooth' }) }} className="more-link">what you can do</a>
          </div>
          <Photo src={shop.hero} alt={shop.name} shape={shop.id === 'lai-home' ? 'blob' : 'blob3'} className="shop-hero-photo" eager />
        </div>
      </section>

      {gallery.length > 0 && (
        <div className="gallery">
          {gallery.slice(0, 4).map((src) => <Photo key={src} src={src} alt="" />)}
        </div>
      )}

      <section className="section wrap story-block">
        <SectionHead title="人物故事" en="story" vertical />
        <div className="story-text">
          {shop.story.map((p, i) => (
            <Reveal as="p" key={i} delay={i * 80}>{p}</Reveal>
          ))}
        </div>
        <Reveal className="story-aside">
          <Photo src={ASIDE_PHOTO[shop.id]} alt="" shape="arch" />
        </Reveal>
      </section>

      <section className="section wrap" id="tickets">
        <SectionHead title="可以怎麼待一個下午" en="tickets" sub="同一家店，可以只喝一杯，也可以待一整個下午。套票比單買划算。" />
        <div className="compare">
          <table>
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">照片</span></th>
                <th scope="col">票券</th>
                <th scope="col">類型</th>
                <th scope="col">包含</th>
                <th scope="col">時長</th>
                <th scope="col" className="num">假日</th>
                <th scope="col" className="num">平日</th>
                <th scope="col"><span className="sr-only">預約</span></th>
              </tr>
            </thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.id}>
                  <td className="compare-thumb"><Photo src={t.image} alt="" credit={false} /></td>
                  <th scope="row">
                    <Link to={`/ticket/${t.id}`} className="compare-name">{t.name}</Link>
                    {t.singleTotal && <span className="compare-save">比單買省 {money(t.singleTotal - t.holidayPrice)}</span>}
                  </th>
                  <td><span className="ticket-kind">{KIND_LABEL[t.kind]}</span></td>
                  <td className="compare-inc">{t.includes.join('、')}</td>
                  <td>{t.duration}</td>
                  <td className="num price">{money(t.holidayPrice)}</td>
                  <td className="num price olive">{money(t.weekdayPrice)}</td>
                  <td><Link to={`/ticket/${t.id}`} className="btn btn-primary btn-sm">選時段</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted compare-note">價格單位為新台幣／人，皆為示意。4 人以上自動套用團購價，結帳時取最便宜的一種，不疊加。</p>
        </div>
        <div className="grid-3 compare-cards">
          {list.map((t) => <TicketCard key={t.id} ticket={t} showShop={false} />)}
        </div>
      </section>

      {works.length > 0 && (
        <section className="section wrap">
          <SectionHead title="把作品帶回家" en="goods" sub={`${shop.artisanNickname}的作品與茶，在選物小舖也買得到。`} />
          <div className="works">
            {works.map((p) => <MiniProduct key={p.id} product={p} showDesc />)}
          </div>
        </section>
      )}

      <section className="section wrap">
        <SectionHead title="旅人怎麼說" en="voices" sub="只有買過票券的人才能寫評價。" />
        <div className="reviews">
          {shop.reviews.map((r, i) => (
            <div key={i} className="review">
              <div className="review-head">
                <span className="review-who">{r.who}<span className="review-from">・{r.from}</span></span>
                <Stars n={r.rating} />
                <span className="review-meta">{r.ticket}・{r.date}</span>
              </div>
              <p>{r.text}</p>
              <div className="review-reply">
                <p className="review-reply-who">{shop.artisanNickname}的回覆</p>
                <p>{r.reply}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="review-note">評價內容為課堂展示用。</p>
      </section>

      <section className="section wrap">
        <div className="visit">
          <div>
            <SectionHead title="怎麼去" en="access" />
            <dl className="visit-dl">
              <dt>地址</dt>
              <dd>{shop.address}</dd>
              <dt>營業</dt>
              <dd>{shop.hours}</dd>
              <dt>交通</dt>
              <dd><ul>{shop.transport.map((t) => <li key={t}>{t}</li>)}</ul></dd>
            </dl>
            <a className="more-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`} target="_blank" rel="noreferrer">
              google maps
            </a>
          </div>
          <Photo src={VISIT_PHOTO[shop.id]} alt="" shape="blob2" />
        </div>
      </section>
    </article>
  )
}
