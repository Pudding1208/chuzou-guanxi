import { Link } from 'react-router-dom'
import InquiryForm from '../components/InquiryForm.jsx'
import { EnLabel, Peep, SectionHead } from '../components/editorial.jsx'

export default function Partner() {
  return (
    <div className="wrap partner-page">
      <p className="crumbs"><Link to="/">首頁</Link> / <span>職人合作</span></p>
      <section className="inner-hero">
        <div>
          <EnLabel>for artisans & shops</EnLabel>
          <h1 className="page-hand-title">讓更多人，走進你的店</h1>
          <p>你是關西的職人、店家，或是想替老房子找到下一段故事的人嗎？出走計劃想陪你，把你在做的事，說給願意慢下來的旅人聽。</p>
        </div>
        <Peep name="ld-714" className="inner-hero-peep" />
      </section>

      <section className="section-tight partner-intro">
        <p>不管你是做陶的、種茶的、煮飯的，還是守著一棟老房子——只要你願意讓旅人坐下來聽你說說話，我們都很想認識你。</p>
        <p>留下聯絡方式，我們會先打電話和你聊聊，再約時間去拜訪。</p>
      </section>

      <section className="section-tight form-section">
        <SectionHead title="想了解更多" en="contact" />
        <InquiryForm
          submitLabel="送出"
          doneText="我們會盡快和你聯絡，約時間去拜訪。"
          fields={[
            { id: 'p-shop', label: '店名或工作室名稱', required: true },
            { id: 'p-name', label: '聯絡人', required: true },
            { id: 'p-contact', label: 'Email 或電話', required: true },
            { id: 'p-area', label: '所在地區', type: 'select', options: ['新竹關西', '其他地區（即將開放）'], required: true },
            { id: 'p-kind', label: '類型', type: 'select', options: ['職人體驗', '餐食', '導覽', '選物', '其他'] },
            { id: 'p-story', label: '想先讓我們知道的事', type: 'textarea', wide: true },
          ]}
        />
      </section>
    </div>
  )
}
