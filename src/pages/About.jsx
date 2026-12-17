import { Link } from 'react-router-dom'
import { EnLabel, Peep, Photo, SectionHead } from '../components/editorial.jsx'
import { Reveal } from '../components/ui.jsx'

const TEAM = [
  { name: '丁芯蕾', peep: 'ld-795' },
  { name: '高明儀', peep: 'ld-1884' },
  { name: '呂珈安', peep: 'ld-1560' },
]

export default function About() {
  return (
    <div className="about-page">
      <section className="wrap about-hero">
        <p className="crumbs"><Link to="/">首頁</Link> / <span>關於我們</span></p>
        <div className="about-hero-grid">
          <h1 className="about-title">一個地方，<br />從一個人開始</h1>
          <div className="about-hero-text">
            <EnLabel>about chuzou plan</EnLabel>
            <p className="about-slogan">每個地方，都有值得深入探索的故事。</p>
            <p>出走計劃是一個媒合地方職人、特色店家與旅人的平台。我們用故事帶你認識一個地方，用預約讓店家有穩定的收入，用真實的評價建立彼此的信任。</p>
            <p>與其匆匆走過許多地方，不如在一個地方停久一點——坐下來喝杯茶，聽那裡的人，說說他們守著的日子。</p>
          </div>
          <Photo src="images/region/dongan-bridge-2.jpg" alt="東安古橋" shape="blob" />
        </div>
      </section>

      <section className="section wrap mission">
        <SectionHead title="為什麼從關西開始" en="mission" />
        <div className="mission-grid">
          <Reveal className="mission-item"><p className="mission-k">人口老化</p><p>年輕人外移，很多手藝與老房子，找不到下一個接手的人。</p></Reveal>
          <Reveal className="mission-item" delay={120}><p className="mission-k">平日冷清</p><p>假日人潮擠滿老街，平日卻常常空著，店家收入很不穩定。</p></Reveal>
          <Reveal className="mission-item" delay={240}><p className="mission-k">平日價</p><p>平日也有不同的價格，把平日填滿；旅人也能用更少的錢，慢慢認識一個地方。</p></Reveal>
        </div>
      </section>


      <section className="section wrap team">
        <SectionHead title="團隊" en="team" sub="社會創業課程第三組。我們是一群想替地方做點事的學生。" />
        <div className="team-grid">
          {TEAM.map((t, i) => (
            <Reveal key={t.name} className="team-item" delay={i * 90}>
              <div className="team-avatar"><Peep name={t.peep} /></div>
              <p className="team-name">{t.name}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section-tight wrap partners">
        <SectionHead title="合作夥伴與計畫補助" en="partners" />
        <div className="partner-grid">
          <div>
            <h3 className="partner-h">在地夥伴</h3>
            <p>賴在家、羅屋書院為本次 demo 介紹的店家；走讀團帶領為在地合作團體（洽談中）。網站不代表已與任何業者正式合作。</p>
          </div>
          <div>
            <h3 className="partner-h">計畫補助</h3>
            <p>規劃申請地方創生、青年返鄉與社會創新相關計畫補助，作為初期營運與地方基金的啟動資金（申請規劃中）。</p>
          </div>
        </div>
        <div className="about-cta">
          <div>
            <p>你也是關西的職人或店家嗎？</p>
            <Link to="/partner" className="more-link">join us</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
