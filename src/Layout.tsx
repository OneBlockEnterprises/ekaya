import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from './auth'
import { supabase } from './lib'

export function Logo() {
  const dots = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 1.75
    return [50 + 38 * Math.cos(a), 50 - 38 * Math.sin(a)]
  })
  return (
    <span className="logo">
      <span className="logo-mark">
        <svg viewBox="6.5 6.5 87 87" width="20" height="20" aria-hidden="true">
          {dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5.4" />)}
          {[24.7, 37.3, 50, 62.7, 75.3].map((x) => <circle key={x} cx={x} cy={50} r="5.4" />)}
        </svg>
      </span>
      Kaya
    </span>
  )
}

export default function Layout() {
  const { session, profile } = useAuth()
  return (
    <div className="shell">
      <header className="top">
        <Link to="/" aria-label="eKaya home"><Logo /></Link>
        <nav>
          {profile?.role === 'staff' && <NavLink to="/staff">Timu</NavLink>}
          {session ? (
            <>
              <NavLink to="/trips">Safari zangu</NavLink>
              <button className="link" onClick={() => supabase.auth.signOut()}>Toka</button>
            </>
          ) : (
            <NavLink to="/signin" className="btn small">Ingia</NavLink>
          )}
        </nav>
      </header>
      <main><Outlet /></main>
      <footer className="foot">
        <b>Kila picha ni halisi.</b> Every place photographed by One Block.
      </footer>
    </div>
  )
}
