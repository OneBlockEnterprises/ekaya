import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchListing, latestCheck, photoUrl, price, supabase, type Listing } from '../lib'
import { Img, VerifiedBadge } from '../components'
import { useAuth } from '../auth'

const mark = (v: string | null) => (v === 'pass' ? '✓' : v === 'fail' ? '✗' : '–')

export default function ListingPage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const { session } = useAuth()
  const [l, setL] = useState<Listing | null | undefined>(undefined)
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(2)
  const [pamoja, setPamoja] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => { fetchListing(id).then(setL).catch(() => setL(null)) }, [id])

  if (l === undefined) return <p className="muted pad">Inapakia…</p>
  if (l === null) return <p className="pad">Tangazo halipatikani. <Link to="/">Rudi</Link></p>

  const c = latestCheck(l)
  const isStay = l.category === 'short-stay'

  async function request(e: React.FormEvent) {
    e.preventDefault()
    if (!session) { nav('/signin?next=' + encodeURIComponent(`/l/${id}`)); return }
    const { error } = await supabase.from('bookings').insert({
      listing_id: id, guest_id: session.user.id, check_in: checkIn,
      check_out: checkOut || null, guests, group_payment: pamoja,
    })
    setMsg(error ? error.message : 'Ombi limetumwa. Mwenyeji atakutumia bei. · Request sent — the host will send a price.')
  }

  return (
    <article className="detail">
      <div className="gallery">
        {l.listing_photos.map((p, i) => <Img key={i} src={photoUrl(p)} alt={`${l.title} ${i + 1}`} />)}
      </div>

      <div className="detail-body">
        <div>
          {l.sample_data && <p className="note">Mfano: picha ni halisi, lakini bei na maelezo mengine bado yanathibitishwa na mmiliki.</p>}
          <h1>{l.title}</h1>
          <p className="muted">{l.location}</p>
          <p className="price big">{price(l)}</p>
          <p className="facts">
            {l.bedrooms != null && <span>{l.bedrooms} vyumba</span>}
            {l.baths != null && <span>{l.baths} bafu</span>}
            {l.guests != null && <span>wageni {l.guests}</span>}
          </p>
          {l.tagline && <h2>{l.tagline}</h2>}
          <p>{l.description}</p>

          <section className="checks">
            <h3>Ukaguzi wa One Block <VerifiedBadge l={l} /></h3>
            {c ? (
              <ul>
                <li>{mark(c.power_backup)} Umeme wa akiba · Power backup</li>
                <li>{mark(c.water)} Maji · Water</li>
                <li>{mark(c.wifi)} Wi‑Fi{c.wifi_mbps ? ` (${c.wifi_mbps} Mbps)` : ''}</li>
                <li className="muted">Ilikaguliwa {new Date(c.visited_on).toLocaleDateString('en-GB')}</li>
              </ul>
            ) : <p className="muted">Bado haijakaguliwa · Not yet checked on site.</p>}
          </section>
        </div>

        <form className="book" onSubmit={request}>
          <h3>{isStay ? 'Omba bei' : 'Wasiliana na mmiliki'}</h3>
          <label>{isStay ? 'Kuingia' : 'Siku ya kutembelea'}<input type="date" required value={checkIn} onChange={(e) => setCheckIn(e.target.value)} /></label>
          {isStay && <label>Kutoka<input type="date" value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} /></label>}
          {isStay && <label>Wageni<input type="number" min={1} value={guests} onChange={(e) => setGuests(+e.target.value)} /></label>}
          {isStay && <label className="row"><input type="checkbox" checked={pamoja} onChange={(e) => setPamoja(e.target.checked)} /> Lipa pamoja (gawana bili)</label>}
          <button className="btn">{session ? 'Tuma ombi' : 'Ingia ili kuomba'}</button>
          {msg && <p className="ok-msg">{msg}</p>}
          <p className="muted tiny">Hulipii sasa. Malipo yanashikiliwa salama hadi uingie.</p>
        </form>
      </div>
    </article>
  )
}
