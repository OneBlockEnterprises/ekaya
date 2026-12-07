import { Link } from 'react-router-dom'
import { latestCheck, photoUrl, price, type Listing } from './lib'

export function Img({ src, alt }: { src: string; alt: string }) {
  return (
    <img src={src} alt={alt} loading="lazy"
      onError={(e) => { (e.currentTarget as HTMLImageElement).style.visibility = 'hidden' }} />
  )
}

export function VerifiedBadge({ l }: { l: Listing }) {
  const c = latestCheck(l)
  if (!c) return null
  const ok = c.power_backup === 'pass' && c.water === 'pass' && c.wifi === 'pass'
  return <span className={'badge ' + (ok ? 'ok' : 'warn')}>{ok ? '✓ Imekaguliwa' : 'Imekaguliwa kwa sehemu'}</span>
}

export function Card({ l }: { l: Listing }) {
  return (
    <Link to={`/l/${l.id}`} className="card">
      <div className="card-img">
        <Img src={photoUrl(l.listing_photos[0])} alt={l.title} />
        <div className="card-tags">
          <VerifiedBadge l={l} />
          {l.sample_data && <span className="badge sample">Mfano</span>}
        </div>
      </div>
      <div className="card-body">
        <h3>{l.title}</h3>
        <p className="muted">{l.location}</p>
        <p className="price">{price(l)}</p>
      </div>
    </Link>
  )
}
