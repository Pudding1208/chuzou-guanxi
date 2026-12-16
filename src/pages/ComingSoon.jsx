import { Link } from 'react-router-dom'
import { Peep } from '../components/editorial.jsx'
import { Stamp } from '../components/ui.jsx'

export default function ComingSoon({ title, region, notFound }) {
  return (
    <section className="section wrap coming">
      <Peep name="ld-1775" />
      <div>
        <Stamp round>{notFound ? '找不到' : region ? '即將開放' : '製作中'}</Stamp>
        <h1 className="coming-title">
          {notFound ? '這條路好像還沒畫在地圖上' : region ? '這個地區即將開放' : `${title}，正在整理中`}
        </h1>
        <p className="coming-text">
          {region
            ? '出走計劃目前先從新竹關西開始。其他地方的故事，我們正在一個一個去拜訪。'
            : '這一頁還在製作。你可以先去新竹關西走走。'}
        </p>
        <Link to="/region/kansai" className="btn btn-primary">去新竹關西看看</Link>
      </div>
    </section>
  )
}
