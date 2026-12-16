import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// 新竹關西水彩地圖：OpenStreetMap 圖資＋Stamen Watercolor 圖磚（由 Stadia Maps 提供）
// 正式部署到其他網域時，需到 stadiamaps.com 免費註冊並登記網域，圖磚才會顯示。
const TILE = 'https://tiles.stadiamaps.com/tiles/stamen_watercolor/{z}/{x}/{y}.jpg'
const ATTR = '&copy; <a href="https://stadiamaps.com/" target="_blank" rel="noreferrer">Stadia Maps</a> &copy; <a href="https://stamen.com/" target="_blank" rel="noreferrer">Stamen Design</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>'

const LANDMARKS = [
  { name: '東安古橋', lat: 24.79125, lng: 121.17885, dx: 70, dy: 26 },
  { name: '石店子老街', lat: 24.7949, lng: 121.1771, dx: 0, dy: 0 },
  { name: '牛欄河', lat: 24.7934, lng: 121.1872, dx: 0, dy: 0, river: true },
  { name: '上南片稻田', lat: 24.7858, lng: 121.1665, dx: 0, dy: 0 },
]

export default function WatercolorMap({ shops }) {
  const el = useRef(null)
  const mapRef = useRef(null)
  const nav = useNavigate()

  useEffect(() => {
    if (!el.current) return undefined
    const map = L.map(el.current, {
      center: [24.7905, 121.1735],
      zoom: 15,
      minZoom: 13,
      maxZoom: 16,
      scrollWheelZoom: false,
      zoomControl: false,
      attributionControl: true,
    })
    mapRef.current = map
    map.attributionControl.setPrefix(false)

    // 先試抓一張圖磚：網域沒在 Stadia 登記時會回 401（還附一張錯誤圖片），
    // 這時不加圖磚層，改用紙色底＋印章，避免畫面出現錯誤圖。
    let failed = 0
    let alive = true
    const addTiles = () => {
      L.tileLayer(TILE, { attribution: ATTR, maxZoom: 16 })
        .on('tileerror', () => {
          failed += 1
          if (failed > 4) el.current?.classList.add('map-offline')
        })
        .addTo(map)
    }
    fetch(TILE.replace('{z}/{x}/{y}', '13/6853/3513'), { cache: 'no-store' })
      .then((r) => {
        if (!alive) return
        if (r.ok) addTiles()
        else el.current?.classList.add('map-offline')
      })
      .catch(() => { if (alive) el.current?.classList.add('map-offline') })

    LANDMARKS.forEach((m) => {
      L.marker([m.lat, m.lng], {
        interactive: false,
        icon: L.divIcon({
          className: `map-label ${m.river ? 'map-label-river' : ''} ${m.small ? 'map-label-small' : ''}`,
          html: `<span style="transform:translate(${m.dx}px,${m.dy}px)">${m.name}</span>`,
          iconSize: null,
        }),
      }).addTo(map)
    })

    shops.forEach((s, i) => {
      const marker = L.marker([s.lat, s.lng], {
        title: s.name,
        icon: L.divIcon({
          className: 'map-stamp-icon',
          html: `<span class="map-stamp" style="animation-delay:${0.4 + i * 0.35}s">${s.shortName}</span>`,
          iconSize: [80, 80],
          iconAnchor: [40, 40],
        }),
      }).addTo(map)
      marker.on('click', () => nav(`/shop/${s.id}`))
    })

    const bounds = L.latLngBounds(shops.map((s) => [s.lat, s.lng])).pad(0.6)
    map.fitBounds(bounds, { maxZoom: 15 })
    return () => { alive = false; mapRef.current = null; map.remove() }
  }, [shops, nav])

  return (
    <div className="wc-map-wrap">
      <div ref={el} className="wc-map" role="region" aria-label="新竹關西水彩地圖，標出店家位置" />
      <div className="wc-zoom">
        <button type="button" aria-label="放大地圖" onClick={() => mapRef.current?.zoomIn()}>＋</button>
        <button type="button" aria-label="縮小地圖" onClick={() => mapRef.current?.zoomOut()}>－</button>
      </div>
    </div>
  )
}
