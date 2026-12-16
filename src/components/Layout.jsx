import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../lib/store.jsx'

const NAV = [
  { to: '/region/kansai', label: '新竹關西' },
  { to: '/tour', label: '走讀團' },
  { to: '/stories', label: '地方故事' },
  { to: '/goods', label: '選物小舖' },
  { to: '/membership', label: '會員方案' },
  { to: '/about', label: '關於我們' },
]

function Logo() {
  return (
    <Link to="/" className="logo" aria-label="出走計劃 首頁">
      <span className="logo-text">出走計劃</span>
      <span className="logo-en">chuzou plan</span>
    </Link>
  )
}

export default function Layout() {
  const { cartCount, toast } = useStore()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <>
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.scrollIntoView({ behavior: 'smooth' }) }} className="skip">跳到主要內容</a>
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="wrap header-inner">
          <Logo />
          <nav className={`main-nav ${open ? 'open' : ''}`} aria-label="主選單">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="header-actions">
            <Link to="/member" className="round-btn" aria-label="會員中心">會員</Link>
            <Link to="/cart" className="round-btn" aria-label={`購物車，${cartCount} 項`}>
              購物車
              {cartCount > 0 && <span className="badge">{cartCount}</span>}
            </Link>
            <button type="button" className="menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="開啟選單">
              <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 9h16M4 15h16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        <Outlet />
      </main>

      {toast && (
        <div className="toast" role="status" key={toast.at}>
          <span>{toast.text}</span>
          {pathname !== '/cart' && <Link to="/cart">看購物車</Link>}
        </div>
      )}

      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <p className="footer-brand">出走計劃</p>
              <p className="footer-slogan">每個地方，都有值得深入探索的故事</p>
              <p className="en-label" style={{ marginTop: 10 }}>chuzou plan ・ hsinchu guanxi</p>
            </div>
            <div>
              <p className="footer-h en-label">explore</p>
              <Link to="/region/kansai">新竹關西</Link>
              <Link to="/tour">走讀團</Link>
              <Link to="/stories">地方故事</Link>
              <Link to="/goods">選物小舖</Link>
            </div>
            <div>
              <p className="footer-h en-label">partner</p>
              <Link to="/groups">團體與企業方案</Link>
              <Link to="/partner">職人合作</Link>
              <Link to="/dashboard">店家後台</Link>
              <Link to="/about">關於我們</Link>
            </div>
            <div>
              <p className="footer-h en-label">newsletter</p>
              <p className="muted">收到地方的消息</p>
              <form className="newsletter" onSubmit={(e) => { e.preventDefault(); e.currentTarget.querySelector('p').hidden = false; e.currentTarget.reset() }}>
                <label htmlFor="nl" className="sr-only">電子郵件</label>
                <input id="nl" className="input" type="email" placeholder="你的 Email（示意）" required />
                <button className="btn btn-primary btn-sm" type="submit">訂閱</button>
                <p className="muted" hidden>已收到，謝謝你！（示意，不會真的寄信）</p>
              </form>
              <p className="muted">LINE 官方帳號：@chuzou（示意）</p>
            </div>
          </div>
          <div className="footer-note">
            <span>本網站為課堂報告示意，圖片版權屬原作者。所有價格、評價皆為示意，金流為模擬，不會真的收款。</span>
            <Link to="/credits">圖片與素材來源</Link>
          </div>
        </div>
      </footer>
    </>
  )
}
