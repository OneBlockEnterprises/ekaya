import { Fragment, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { fetchListings, latestCheck, supabase, type Listing } from '../lib'
import { useAuth } from '../auth'

type R = 'pass' | 'fail' | 'na'

export default function Staff() {
  const { profile, loading, session } = useAuth()
  const [items, setItems] = useState<Listing[]>([])
  const [open, setOpen] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  const load = () => fetchListings().then(setItems).catch((e) => setMsg(e.message))
  useEffect(() => { if (profile?.role === 'staff') load() }, [profile])

  if (loading || (session && !profile)) return <p className="muted pad">Inapakia…</p>
  if (!session) return <Navigate to="/signin?next=/staff" replace />
  if (profile?.role !== 'staff') return <p className="pad">Ukurasa huu ni wa timu ya One Block tu.</p>

  async function update(id: string, patch: Partial<Listing>) {
    const { error } = await supabase.from('listings').update(patch).eq('id', id)
    setMsg(error ? error.message : 'Imehifadhiwa'); load()
  }

  return (
    <section className="pad staff">
      <h1>Timu · Matangazo</h1>
      <p className="muted">Tangazo linaonekana kwa umma likiwa na idhini ya mmiliki na limechapishwa.</p>
      {msg && <p className="ok-msg">{msg}</p>}
      <table>
        <thead><tr><th>Tangazo</th><th>Ukaguzi</th><th>Idhini</th><th>Mfano</th><th>Chapisha</th><th></th></tr></thead>
        <tbody>
          {items.map((l) => {
            const c = latestCheck(l)
            return (
              <Fragment key={l.id}>
                <tr>
                  <td><b>{l.title}</b><br /><small className="muted">{l.location}</small></td>
                  <td>{c ? c.visited_on : <span className="muted">—</span>}</td>
                  <td><input type="checkbox" checked={l.owner_consent} onChange={(e) => update(l.id, { owner_consent: e.target.checked })} /></td>
                  <td><input type="checkbox" checked={l.sample_data} onChange={(e) => update(l.id, { sample_data: e.target.checked })} /></td>
                  <td><input type="checkbox" checked={l.published} disabled={!l.owner_consent}
                    title={l.owner_consent ? '' : 'Inahitaji idhini ya mmiliki kwanza'}
                    onChange={(e) => update(l.id, { published: e.target.checked })} /></td>
                  <td><button className="link" onClick={() => setOpen(open === l.id ? null : l.id)}>+ Ukaguzi</button></td>
                </tr>
                {open === l.id && (
                  <tr><td colSpan={6}>
                    <CheckForm listingId={l.id} inspector={session.user.id} done={() => { setOpen(null); load() }} />
                  </td></tr>
                )}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}

function CheckForm({ listingId, inspector, done }: { listingId: string; inspector: string; done: () => void }) {
  const [v, setV] = useState({ visited_on: new Date().toISOString().slice(0, 10), power_backup: 'pass' as R, water: 'pass' as R, wifi: 'pass' as R, wifi_mbps: '', notes: '' })
  const [err, setErr] = useState('')
  const pick = (k: 'power_backup' | 'water' | 'wifi', label: string) => (
    <label>{label}
      <select value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value as R })}>
        <option value="pass">✓ Sawa</option><option value="fail">✗ Tatizo</option><option value="na">Haihusiki</option>
      </select>
    </label>
  )
  async function save(e: React.FormEvent) {
    e.preventDefault()
    const { error } = await supabase.from('verifications').insert({
      listing_id: listingId, inspector_id: inspector, visited_on: v.visited_on,
      power_backup: v.power_backup, water: v.water, wifi: v.wifi,
      wifi_mbps: v.wifi_mbps ? Number(v.wifi_mbps) : null, notes: v.notes || null,
    })
    if (error) setErr(error.message); else done()
  }
  return (
    <form className="checkform" onSubmit={save}>
      <label>Tarehe<input type="date" value={v.visited_on} onChange={(e) => setV({ ...v, visited_on: e.target.value })} /></label>
      {pick('power_backup', 'Umeme wa akiba')}{pick('water', 'Maji')}{pick('wifi', 'Wi‑Fi')}
      <label>Mbps<input inputMode="decimal" value={v.wifi_mbps} onChange={(e) => setV({ ...v, wifi_mbps: e.target.value })} /></label>
      <label className="wide">Maelezo<input value={v.notes} onChange={(e) => setV({ ...v, notes: e.target.value })} /></label>
      <button className="btn small">Hifadhi ukaguzi</button>
      {err && <p className="error">{err}</p>}
    </form>
  )
}
