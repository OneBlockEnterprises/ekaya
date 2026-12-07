import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CATEGORIES, fetchListings, type Category, type Listing } from '../lib'
import { Card } from '../components'

export default function Home() {
  const [params, setParams] = useSearchParams()
  const cat = (params.get('c') as Category) || 'short-stay'
  const [items, setItems] = useState<Listing[] | null>(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')

  useEffect(() => {
    setItems(null)
    fetchListings(cat).then(setItems).catch((e) => setError(e.message))
  }, [cat])

  const shown = (items ?? []).filter((l) =>
    (l.title + ' ' + l.location).toLowerCase().includes(q.trim().toLowerCase()))

  return (
    <>
      <section className="hero">
        <h1>Karibu nyumbani.</h1>
        <p>Stays, rentals, homes and land across Tanzania. Every place photographed by One Block, so what you see is what you get.</p>
        <input className="search" placeholder="Tafuta eneo au jina… (Mikocheni, Paje)" value={q} onChange={(e) => setQ(e.target.value)} />
      </section>

      <div className="tabs" role="tablist">
        {CATEGORIES.map((c) => (
          <button key={c.id} role="tab" aria-selected={c.id === cat}
            className={c.id === cat ? 'tab on' : 'tab'} onClick={() => setParams({ c: c.id })}>
            {c.sw}<small>{c.en}</small>
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}
      {!items && !error && <p className="muted pad">Inapakia…</p>}
      {items && shown.length === 0 && <p className="muted pad">Hakuna matangazo hapa bado.</p>}
      <div className="grid">{shown.map((l) => <Card key={l.id} l={l} />)}</div>
    </>
  )
}
