import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EnLabel, Peep, Photo } from '../components/editorial.jsx'
import { MiniProduct, Reveal } from '../components/ui.jsx'
import { products } from '../lib/data.js'
import { FREE_SHIPPING_OVER, money } from '../lib/pricing.js'
import { useStore } from '../lib/store.jsx'

const TABS = [
  { key: 'all', label: '全部' },
  { key: 'artisan', label: '職人作品' },
  { key: 'local', label: '關西三寶' },
  { key: 'kit', label: '旅行小物' },
]
const group = (p) => (p.shopId ? 'artisan' : p.id === 'p-kit' ? 'kit' : 'local')

export default function Goods() {
  const [tab, setTab] = useState('all')
  const { membership } = useStore()
  const list = products.filter((p) => tab === 'all' || group(p) === tab)
  return (
    <div className="wrap goods-page">
      <p className="crumbs"><Link to="/">首頁</Link> / <span>選物小舖</span></p>
      <section className="goods-head">
        <h1 className="page-hand-title">帶一點關西回家</h1>
        <div className="goods-head-text">
          <EnLabel>goods from guanxi</EnLabel>
          <p>仙草、水果、茶葉，是在地人說的「關西三寶」。關西是全台最大的仙草產區，也曾是全台茶葉出口最多的茶鄉。</p>
          <p>回到家泡一杯茶的時候，希望你會想起那個下午。</p>
          <p className="muted">
            {membership === 'free' ? `選物滿 NT$ ${money(FREE_SHIPPING_OVER)} 免運；出走同行者會員一律免運。` : '你是出走同行者，選物一律免運。'}價格皆為示意。
          </p>
        </div>
        <Photo src="images/region/mesona-field.jpg" alt="仙草田" shape="blob2" className="goods-head-photo" />
      </section>

      <div className="filter-bar" role="tablist" aria-label="選物分類">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} className={`chip ${tab === t.key ? 'on' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="grid-4 goods-grid">
        {list.map((p, i) => (
          <Reveal key={p.id} delay={(i % 4) * 70}>
            <MiniProduct product={p} showDesc />
          </Reveal>
        ))}
      </div>

      <section className="goods-note">
        <Peep name="ld-1752" />
        <div>
          <h2 className="goods-note-title">這些東西，來自哪裡？</h2>
          <p>職人作品來自店家自己的手；在地農產，我們優先選關西小農與店家的東西。選物商品皆為示意，網站不代表已與任何業者合作。</p>
        </div>
      </section>
    </div>
  )
}
