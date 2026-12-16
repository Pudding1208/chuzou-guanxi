import { Link, useParams } from 'react-router-dom'
import { EnLabel, Peep, Photo, SectionHead } from '../components/editorial.jsx'
import { Reveal, TicketCard } from '../components/ui.jsx'
import { getShop, getTicket, stories } from '../lib/data.js'
import ComingSoon from './ComingSoon.jsx'

export function StoryList() {
  return (
    <section className="wrap stories-page">
      <p className="crumbs"><Link to="/">首頁</Link> / <span>地方故事</span></p>
      <div className="stories-head">
        <h1 className="page-hand-title">地方故事</h1>
        <div>
          <EnLabel>stories from guanxi</EnLabel>
          <p>出發之前，先認識一個人。這裡的故事，都是我們去關西時聽來的。</p>
        </div>
        <Peep name="ld-1179" className="stories-peep" />
      </div>
      <div className="story-feature-list">
        {stories.map((st, i) => (
          <Reveal key={st.id}>
            <Link to={`/stories/${st.id}`} className={`story-feature ${i % 2 ? 'rev' : ''}`}>
              <Photo src={st.image} alt="" shape={i % 2 ? 'blob2' : 'arch'} ratio="4 / 5" />
              <div className="story-feature-body">
                <p className="en-label">{st.en}</p>
                <h2 className="story-feature-title">{st.title}</h2>
                <p>{st.lead}</p>
                <p className="muted">{getShop(st.shopId).name}・{st.read}</p>
                <span className="more-link">read</span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export function StoryDetail() {
  const { id } = useParams()
  const st = stories.find((s) => s.id === id)
  if (!st) return <ComingSoon title="這篇故事" notFound />
  const shop = getShop(st.shopId)
  const ticket = getTicket(st.ticketId)
  const other = stories.find((s) => s.id !== st.id)
  return (
    <article className="story-article">
      <header className="wrap article-head">
        <p className="crumbs"><Link to="/">首頁</Link> / <Link to="/stories">地方故事</Link> / <span>{shop.name}</span></p>
        <EnLabel>{st.en}</EnLabel>
        <h1 className="article-title">{st.title}</h1>
        <p className="muted">{st.date}・{st.read}・文字示意</p>
      </header>
      <Photo src={st.image} alt="" className="article-cover" eager />
      <div className="wrap-narrow article-body">
        <p className="article-lead">{st.lead}</p>
        {st.body.map((b, i) =>
          typeof b === 'string' ? (
            <Reveal as="p" key={i}>{b}</Reveal>
          ) : b.h ? (
            <h2 key={i} className="article-h">{b.h}</h2>
          ) : (
            <blockquote key={i} className="article-quote">{b.q}</blockquote>
          ),
        )}
        <p className="muted article-note">本文依公開資料與店家介紹改寫，為課堂展示用示意文字。</p>
      </div>
      <section className="wrap-narrow article-cta">
        <SectionHead title="讀完了，想去看看嗎" en="visit" />
        <div className="article-cta-grid">
          <TicketCard ticket={ticket} ratio="4 / 3" />
          <div className="article-cta-side">
            <p>想先多認識{shop.name}，可以到店家頁看看還有哪些體驗。</p>
            <Link to={`/shop/${shop.id}`} className="more-link">{shop.name}</Link>
            {other && (
              <>
                <p className="muted next-label">下一篇</p>
                <Link to={`/stories/${other.id}`} className="next-story">{other.title}</Link>
              </>
            )}
          </div>
        </div>
      </section>
    </article>
  )
}
