import credits from '../data/credits.json'

const BASE = import.meta.env.BASE_URL

export const img = (path) => (path ? BASE + path : null)

// 網路照片的出處（團隊照片不顯示）
export function creditFor(path) {
  if (!path) return null
  const c = credits.find((x) => x.file === path)
  if (!c || c.source.startsWith('團隊')) return null
  return c
}

export function Credit({ path, className = '' }) {
  const c = creditFor(path)
  if (!c) return null
  return (
    <span className={`credit ${className}`}>
      照片：{c.author}／{c.license}／
      {c.url ? <a href={c.url} target="_blank" rel="noreferrer">{c.source}</a> : c.source}
    </span>
  )
}

/**
 * 照片：shape = rect | blob | blob2 | blob3 | circle | arch
 */
export function Photo({ src, alt = '', shape = 'rect', ratio, className = '', credit = false, eager = false, children }) {
  return (
    <figure className={`photo photo-${shape} ${className}`}>
      <div className="photo-frame" style={ratio ? { aspectRatio: ratio } : undefined}>
        {src ? <img src={img(src)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" /> : <div className="photo-empty" />}
        {children}
      </div>
      {credit && <Credit path={src} />}
    </figure>
  )
}

/**
 * 區塊標題：手寫大標＋英文小標籤＋從邊緣延伸的細線
 */
export function SectionHead({ title, en, sub, vertical = false, align = 'left', className = '', children }) {
  return (
    <header className={`shead ${vertical ? 'shead-v' : ''} shead-${align} ${className}`}>
      <div className="shead-row">
        <span className="shead-line" aria-hidden="true" />
        <h2 className="shead-title">{title}</h2>
      </div>
      {en && <p className="shead-en">{en}</p>}
      {sub && <p className="shead-sub">{sub}</p>}
      {children}
    </header>
  )
}

export function EnLabel({ children, className = '' }) {
  return <p className={`en-label ${className}`}>{children}</p>
}

// Open Peeps（CC0）
export function Peep({ name, className = '', flip = false }) {
  return <img src={img(`images/illustrations/loose/${name}.png`)} alt="" aria-hidden="true" className={`peep ${flip ? 'peep-flip' : ''} ${className}`} />
}

export function MoreLink({ to, children = 'view more', as: Tag }) {
  return <Tag to={to} className="more-link">{children}</Tag>
}
