import { Link } from 'react-router-dom'
import InquiryForm from '../components/InquiryForm.jsx'
import { EnLabel, Peep, Photo, SectionHead } from '../components/editorial.jsx'
import { Reveal } from '../components/ui.jsx'

const PLANS = [
  { name: '企業半日共學', who: '公司團隊・15–40 人', text: '捏陶或茶席，配一段職人分享。適合團隊放慢腳步、一起做一件小事。', photo: 'images/tickets/lai-clay.jpg' },
  { name: '學校地方學走讀', who: '國高中、大學・20–60 人', text: '以稻浪走讀的路線為基礎，羅屋書院老屋導覽加上南片田野觀察，搭配學習單與回饋討論。時間依學校行事曆安排。', photo: 'images/lo-academy/courtyard.jpg' },
  { name: '客製一日出走', who: '家族、社團・15 人以上', text: '依季節與需求串起店家、導覽與午餐，替你們排好一整天。', photo: 'images/region/niulan-river-bridge.jpg' },
]
const STEPS = [
  ['告訴我們需求', '人數、日期、預算，以及想帶大家感受什麼。'],
  ['我們規劃路線', '和店家、在地團體確認可行的內容與時間。'],
  ['確認行程', '提供行程與報價，可以來回調整到你們滿意。'],
  ['出發', '當天有出走計劃的夥伴陪同，結束後提供回饋與照片整理。'],
]

export default function Groups() {
  return (
    <div className="wrap groups-page">
      <p className="crumbs"><Link to="/">首頁</Link> / <span>團體與企業方案</span></p>
      <section className="inner-hero">
        <div>
          <EnLabel>groups & companies</EnLabel>
          <h1 className="page-hand-title">一群人，一起出走</h1>
          <p>15 人以上的團體、公司或學校，不走一般團購價，由我們替你們客製一整天的行程。</p>
        </div>
        <Peep name="ld-1778" className="inner-hero-peep" />
      </section>

      <section className="section-tight">
        <SectionHead title="方案範例" en="examples" />
        <div className="grid-3">
          {PLANS.map((p, i) => (
            <Reveal key={p.name} className="plan-example" delay={i * 100}>
              <Photo src={p.photo} alt="" ratio="4 / 3" />
              <p className="en-label">{p.who}</p>
              <h3 className="plan-example-name">{p.name}</h3>
              <p>{p.text}</p>
            </Reveal>
          ))}
        </div>
        <p className="muted">方案內容與價格依需求報價，皆為示意。</p>
      </section>

      <section className="section-tight">
        <SectionHead title="客製行程四步驟" en="how it works" />
        <ol className="four-steps">
          {STEPS.map(([k, v], i) => (
            <Reveal as="li" key={k} delay={i * 100}>
              <span className="four-num">0{i + 1}</span>
              <p className="four-k">{k}</p>
              <p>{v}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="section-tight form-section">
        <SectionHead title="詢價" en="inquiry" />
        <InquiryForm
          submitLabel="送出詢價"
          doneText="我們會在 3 個工作天內，用你留下的方式和你聯絡。"
          fields={[
            { id: 'g-org', label: '單位名稱', required: true },
            { id: 'g-name', label: '聯絡人', required: true },
            { id: 'g-contact', label: 'Email 或電話', required: true },
            { id: 'g-size', label: '預計人數', type: 'number', min: 15, required: true, placeholder: '15 人以上' },
            { id: 'g-date', label: '希望日期', type: 'date' },
            { id: 'g-type', label: '想要的方案', type: 'select', options: ['企業半日共學', '學校地方學走讀', '客製一日出走', '還不確定'] },
            { id: 'g-note', label: '想告訴我們的事', type: 'textarea', wide: true, placeholder: '例如：預算、交通需求、想加入的體驗' },
          ]}
        />
      </section>
    </div>
  )
}
