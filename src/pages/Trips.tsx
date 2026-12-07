import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { supabase } from '../lib'
import { useAuth } from '../auth'

type Row = { id: string; check_in: string; check_out: string | null; status: string; quote_tzs: number | null; listings: { id: string; title: string } | null }

const STATUS: Record<string, string> = {
  requested: 'Inasubiri bei ya mwenyeji', quoted: 'Bei imetumwa: kagua na ukubali', accepted: 'Tayari kulipa',
  paid: 'Imelipwa', checked_in: 'Umeingia', completed: 'Imekamilika', cancelled: 'Imeghairiwa', refunded: 'Imerudishwa',
}

export default function Trips() {
  const { session, loading } = useAuth()
  const [rows, setRows] = useState<Row[] | null>(null)

  useEffect(() => {
    if (!session) return
    supabase.from('bookings').select('id, check_in, check_out, status, quote_tzs, listings(id, title)')
      .eq('guest_id', session.user.id).order('created_at', { ascending: false })
      .then(({ data }) => setRows((data ?? []) as unknown as Row[]))
  }, [session])

  if (!loading && !session) return <Navigate to="/signin?next=/trips" replace />
  return (
    <section className="pad">
      <h1>Safari zangu</h1>
      {rows?.length === 0 && <p className="muted">Bado huna maombi. <Link to="/">Tafuta malazi</Link></p>}
      <ul className="list">
        {rows?.map((r) => (
          <li key={r.id}>
            <Link to={`/l/${r.listings?.id}`}><b>{r.listings?.title}</b></Link>
            <span className="muted">{r.check_in}{r.check_out ? ` → ${r.check_out}` : ''}</span>
            <span className="badge">{STATUS[r.status] ?? r.status}</span>
            {r.quote_tzs != null && <span>TZS {r.quote_tzs.toLocaleString('en-US')}</span>}
          </li>
        ))}
      </ul>
    </section>
  )
}
