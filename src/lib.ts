import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_KEY as string,
)

export type Category = 'short-stay' | 'long-term' | 'buy-home' | 'land'

export type Photo = { storage_path: string; position: number }
export type Check = {
  id: number; visited_on: string
  power_backup: 'pass' | 'fail' | 'na' | null
  water: 'pass' | 'fail' | 'na' | null
  wifi: 'pass' | 'fail' | 'na' | null
  wifi_mbps: number | null; notes: string | null
}
export type Listing = {
  id: string; title: string; category: Category; location: string; city: string | null
  price_tzs: number | null; period: 'night' | 'month' | 'sale' | null
  bedrooms: number | null; baths: number | null; guests: number | null
  tagline: string | null; description: string | null
  is_hotel: boolean; featured: boolean; featured_priority: number | null
  owner_consent: boolean; published: boolean; sample_data: boolean
  listing_photos: Photo[]; verifications?: Check[]
}

export const CATEGORIES: { id: Category; sw: string; en: string }[] = [
  { id: 'short-stay', sw: 'Malazi', en: 'Stays' },
  { id: 'long-term', sw: 'Kupanga', en: 'Rentals' },
  { id: 'buy-home', sw: 'Nyumba', en: 'Homes' },
  { id: 'land', sw: 'Viwanja', en: 'Land' },
]

const SELECT = '*, listing_photos(storage_path, position), verifications(*)'

export async function fetchListings(category?: Category) {
  let q = supabase.from('listings').select(SELECT)
    .order('featured', { ascending: false }).order('featured_priority', { ascending: true, nullsFirst: false })
  if (category) q = q.eq('category', category)
  const { data, error } = await q
  if (error) throw error
  return (data as Listing[]).map(sortPhotos)
}

export async function fetchListing(id: string) {
  const { data, error } = await supabase.from('listings').select(SELECT).eq('id', id).maybeSingle()
  if (error) throw error
  return data ? sortPhotos(data as Listing) : null
}

function sortPhotos(l: Listing): Listing {
  return { ...l, listing_photos: [...(l.listing_photos ?? [])].sort((a, b) => a.position - b.position) }
}

// Photos live in /public/images/listings for now; Supabase Storage later.
export const photoUrl = (p?: Photo) => (p ? `/images/${p.storage_path}` : '')

export function price(l: Listing) {
  if (l.price_tzs == null) return 'Bei kwa ombi · Rate on request'
  const n = 'TZS ' + l.price_tzs.toLocaleString('en-US')
  return l.period === 'night' ? `${n} / usiku` : l.period === 'month' ? `${n} / mwezi` : n
}

export function latestCheck(l: Listing) {
  return [...(l.verifications ?? [])].sort((a, b) => b.visited_on.localeCompare(a.visited_on))[0]
}
