import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EnLabel, Peep, SectionHead } from '../components/editorial.jsx'
import { Reveal, Stamp } from '../components/ui.jsx'
import { useStore } from '../lib/store.jsx'

const ROWS = [
  ['收藏店家與票券', true, true],
  ['訂單與電子票券', true, true],
  ['寫評價（買過才能寫）', true, true],
  ['點數回饋', '1%', '3%'],
  ['限定場次、季節限定優先預約', false, true],
  ['稻浪走讀會員價', '原價', '9 折'],
  ['新路線試走團', false, '年費每年 1 次免費名額'],
  ['選物免運', '滿 NT$ 1,200', '一律免運'],
  ['退改彈性', '一般規則', '較彈性'],
  ['會費 10% 投入地方基金', false, true],
  ['年度地方報告', false, '年費會員'],
]

const cell = (v) => (v === true ? <span className="yes" aria-label="有">●</span> : v === false ? <span className="no" aria-label="無">—</span> : v)

export default function Membership() {
  const [plan, setPlan] = useState('yearly')
  const { membership, setMembership } = useStore()
  const price = plan === 'yearly' ? 990 : 100
  return (
    <div className="membership-page">
      <section className="wrap member-hero">
        <p className="crumbs"><Link to="/">首頁</Link> / <span>會員方案</span></p>
        <div className="member-hero-grid">
          <div>
            <EnLabel>membership</EnLabel>
            <h1 className="page-hand-title">成為出走同行者</h1>
            <p>每個人都可以免費使用出走計劃。付費會員不是為了折扣，而是為了陪這些地方走久一點——你會優先收到限定場次的消息，也會知道你的會費，修好了哪一片屋瓦。</p>
          </div>
          <Peep name="ld-1880" className="member-hero-peep" />
        </div>
      </section>

      <section className="wrap section-tight">
        <div className="plan-toggle" role="radiogroup" aria-label="付費方式">
          <button type="button" role="radio" aria-checked={plan === 'monthly'} className={plan === 'monthly' ? 'on' : ''} onClick={() => setPlan('monthly')}>月費</button>
          <button type="button" role="radio" aria-checked={plan === 'yearly'} className={plan === 'yearly' ? 'on' : ''} onClick={() => setPlan('yearly')}>年費<small>省 210</small></button>
        </div>
        <div className="plans">
          <div className="plan">
            <p className="plan-name">免費會員</p>
            <p className="plan-price">NT$ 0</p>
            <p className="muted">逛、收藏、預約，都不用錢。</p>
            {membership === 'free' ? <Stamp>目前方案</Stamp> : <button type="button" className="more-link" onClick={() => setMembership('free')}>switch to free</button>}
          </div>
          <div className="plan plan-paid">
            <p className="plan-name">出走同行者</p>
            <p className="plan-price">NT$ {price.toLocaleString()}<small>／{plan === 'yearly' ? '年' : '月'}・示意</small></p>
            <p className="muted">其中 10% 投入地方基金。</p>
            {membership === plan ? (
              <Stamp tone="olive">目前方案</Stamp>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => setMembership(plan)}>模擬加入{plan === 'yearly' ? '年費' : '月費'}會員</button>
            )}
          </div>
        </div>

        <table className="plan-table">
          <thead>
            <tr><th scope="col">權益</th><th scope="col">免費會員</th><th scope="col">出走同行者</th></tr>
          </thead>
          <tbody>
            {ROWS.map(([k, a, b]) => (
              <tr key={k}><th scope="row">{k}</th><td>{cell(a)}</td><td>{cell(b)}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="muted">加入為模擬，不會真的扣款；切換後，購物車會立即套用 3% 點數與免運。</p>
      </section>

      <section className="section wrap fund">
        <SectionHead title="地方基金" en="local fund" />
        <div className="fund-grid">
          <Reveal className="fund-item"><p className="fund-num">10%</p><p>每一筆付費會員會費的 10%，存進地方基金。</p></Reveal>
          <Reveal className="fund-item" delay={120}><p className="fund-num">老屋</p><p>補貼老屋修繕，例如屋瓦、木作、漏水。</p></Reveal>
          <Reveal className="fund-item" delay={240}><p className="fund-num">傳承</p><p>支持職人帶學徒、辦工作坊，把手藝留在關西。</p></Reveal>
        </div>
        <p className="muted">基金用途每年於年度地方報告公開（示意）。</p>
      </section>
    </div>
  )
}
