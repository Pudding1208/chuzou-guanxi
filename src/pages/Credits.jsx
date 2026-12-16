import credits from '../data/credits.json'
import { img, SectionHead } from '../components/editorial.jsx'

export default function Credits() {
  const web = credits.filter((c) => !c.source.startsWith('團隊'))
  const team = credits.filter((c) => c.source.startsWith('團隊'))
  return (
    <section className="section wrap-narrow">
      <SectionHead title="圖片與素材來源" en="credits" sub="本網站為課堂報告示意。網路照片依各自授權使用，版權屬原作者；團隊照片由出走計劃團隊拍攝或提供。" />
      <ul className="credits-list">
        {web.map((c) => (
          <li key={c.file}>
            {c.file.endsWith('/') ? <span className="muted">插畫</span> : <img src={img(c.file)} alt="" loading="lazy" />}
            <div>
              <p>{c.title}</p>
              <p className="muted">
                {c.author}・{c.licenseUrl ? <a href={c.licenseUrl} target="_blank" rel="noreferrer">{c.license}</a> : c.license}・
                {c.url ? <a href={c.url} target="_blank" rel="noreferrer">{c.source}</a> : c.source}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <p className="muted" style={{ marginTop: 30 }}>團隊提供照片 {team.length} 張。</p>
    </section>
  )
}
