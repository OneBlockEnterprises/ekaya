import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib'
import { useAuth } from '../auth'

// Normalise Tanzanian numbers: 0712… / 712… / +255712… → +255712…
const toE164 = (v: string) => {
  const d = v.replace(/\D/g, '')
  if (d.startsWith('255')) return '+' + d
  if (d.startsWith('0')) return '+255' + d.slice(1)
  return '+255' + d
}

export default function SignIn() {
  const { session } = useAuth()
  const [params] = useSearchParams()
  const next = params.get('next') || '/'
  const [mode, setMode] = useState<'phone' | 'email'>('phone')
  const [id, setId] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  if (session) return <Navigate to={next} replace />

  async function send(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true)
    const { error } = mode === 'phone'
      ? await supabase.auth.signInWithOtp({ phone: toE164(id) })
      : await supabase.auth.signInWithOtp({ email: id.trim(), options: { emailRedirectTo: location.origin + next } })
    setBusy(false)
    if (error) setErr(error.message); else setSent(true)
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true)
    const { error } = mode === 'phone'
      ? await supabase.auth.verifyOtp({ phone: toE164(id), token: code, type: 'sms' })
      : await supabase.auth.verifyOtp({ email: id.trim(), token: code, type: 'email' })
    setBusy(false)
    if (error) setErr(error.message)
  }

  return (
    <section className="signin">
      <h1>Ingia eKaya</h1>
      <div className="tabs">
        <button className={mode === 'phone' ? 'tab on' : 'tab'} onClick={() => { setMode('phone'); setSent(false) }}>Simu</button>
        <button className={mode === 'email' ? 'tab on' : 'tab'} onClick={() => { setMode('email'); setSent(false) }}>Barua pepe</button>
      </div>
      {!sent ? (
        <form onSubmit={send}>
          <label>{mode === 'phone' ? 'Namba ya simu' : 'Barua pepe'}
            <input required inputMode={mode === 'phone' ? 'tel' : 'email'} placeholder={mode === 'phone' ? '0712 345 678' : 'jina@mfano.com'} value={id} onChange={(e) => setId(e.target.value)} />
          </label>
          <button className="btn" disabled={busy}>Nitumie namba ya siri</button>
        </form>
      ) : (
        <form onSubmit={verify}>
          <p className="muted">Tumetuma namba ya siri kwa {mode === 'phone' ? toE164(id) : id}.</p>
          <label>Namba ya siri<input required inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} /></label>
          <button className="btn" disabled={busy}>Thibitisha</button>
        </form>
      )}
      {err && <p className="error">{err}</p>}
    </section>
  )
}
