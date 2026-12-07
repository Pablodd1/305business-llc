import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT_DIR = path.join(ROOT, 'data', 'leads')

function csvEscape(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim()
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '')
  if (digits.length === 11 && digits.startsWith('1')) {
    return `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
  }
  return String(raw || '').trim()
}

async function fetchNpiPracticeOwners() {
  const queries = [
    { city: 'MIAMI', taxonomy_description: 'Dentist', segment: 'Dental Practice Owner' },
    { city: 'CORAL GABLES', taxonomy_description: 'Clinic', segment: 'Clinic / MedSpa Owner' },
    { city: 'MIAMI BEACH', taxonomy_description: 'Optometrist', segment: 'Optometry / Retail Clinic' },
    { city: 'DORAL', taxonomy_description: 'Chiropractor', segment: 'Chiropractic / Wellness Practice' },
  ]
  const seen = new Map()
  for (const q of queries) {
    const url = new URL('https://npiregistry.cms.hhs.gov/api/')
    url.searchParams.set('version', '2.1')
    url.searchParams.set('enumeration_type', 'NPI-2')
    url.searchParams.set('state', 'FL')
    url.searchParams.set('city', q.city)
    url.searchParams.set('taxonomy_description', q.taxonomy_description)
    url.searchParams.set('limit', '35')
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
      if (!res.ok) continue
      const data = await res.json()
      for (const item of data.results || []) {
        const org = String(item.basic?.organization_name || '').trim()
        if (!org) continue
        const loc =
          (item.addresses || []).find((a) => a.address_purpose === 'LOCATION') ||
          (item.addresses || [])[0] ||
          {}
        const phone = normalizePhone(loc.telephone_number || '')
        if (!phone) continue
        const key = org.toLowerCase().replace(/[^a-z0-9]/g, '')
        if (!seen.has(key)) {
          seen.set(key, {
            business_name: org,
            segment: q.segment,
            city: loc.city || q.city,
            address: [loc.address_1, loc.address_2, loc.city, loc.state, String(loc.postal_code || '').slice(0, 5)].filter(Boolean).join(', '),
            phone,
            email: '',
            website: '',
            source: 'cms_npi_v2_1',
            offer_hook: 'Acquire Healthcare/AI Venture or List Clinic Direct ($0 Broker Commission)',
          })
        }
      }
    } catch (err) {
      console.warn(`NPI warning (${q.city}):`, err.message)
    }
  }
  return Array.from(seen.values())
}

async function fetchMiamiLocalBusinessesAndBrokers() {
  const queries = [
    { q: 'real estate brokerage miami fl', segment: 'Real Estate / Commercial Brokerage', hook: 'Partner on $0-Fee Business Listings & Turnkey PropTech Acquisitions' },
    { q: 'restaurant brickell miami fl', segment: 'Miami Hospitality / Restaurant Owner', hook: 'List Business Direct ($0 Commission) or Get Free Valuation' },
    { q: 'accounting firm coral gables fl', segment: 'CPA / Business Advisory', hook: 'Refer Exit-Ready Clients ($0 Fee) & Acquisition Forecasting Tools' },
  ]
  const seen = new Map()
  for (const item of queries) {
    const url = new URL('https://nominatim.openstreetmap.org/search')
    url.searchParams.set('q', item.q)
    url.searchParams.set('format', 'jsonv2')
    url.searchParams.set('extratags', '1')
    url.searchParams.set('addressdetails', '1')
    url.searchParams.set('limit', '35')
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': '305business-LeadHarvester/1.0 (https://305business.llc)' },
        signal: AbortSignal.timeout(15000),
      })
      if (!res.ok) continue
      const rows = await res.json()
      for (const el of rows || []) {
        const name = String(el.name || el.display_name?.split(',')[0] || '').trim()
        if (!name) continue
        const extra = el.extratags || {}
        const addrObj = el.address || {}
        const phone = normalizePhone(extra.phone || extra['contact:phone'] || '')
        const email = String(extra.email || extra['contact:email'] || '').trim().toLowerCase()
        const website = String(extra.website || extra['contact:website'] || '').trim()
        const key = name.toLowerCase().replace(/[^a-z0-9]/g, '')
        if (!seen.has(key)) {
          seen.set(key, {
            business_name: name,
            segment: item.segment,
            city: addrObj.city || addrObj.town || 'Miami',
            address: [addrObj.house_number, addrObj.road].filter(Boolean).join(' '),
            phone,
            email,
            website,
            source: 'osm_nominatim',
            offer_hook: item.hook,
          })
        }
      }
      await new Promise((r) => setTimeout(r, 1100))
    } catch (err) {
      console.warn(`Nominatim warning (${item.q}):`, err.message)
    }
  }
  return Array.from(seen.values())
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true })
  const [npi, osm] = await Promise.all([
    fetchNpiPracticeOwners(),
    fetchMiamiLocalBusinessesAndBrokers(),
  ])
  const all = [...osm, ...npi]
  const headers = ['business_name', 'segment', 'city', 'address', 'phone', 'email', 'website', 'source', 'offer_hook']
  const lines = [headers.join(','), ...all.map((r) => headers.map((h) => csvEscape(r[h])).join(','))]
  const csvPath = path.join(OUT_DIR, '305business-miami-leads.csv')
  const jsonPath = path.join(OUT_DIR, '305business-miami-leads.json')
  fs.writeFileSync(csvPath, lines.join('\n'), 'utf8')
  fs.writeFileSync(jsonPath, JSON.stringify({ generated_at: new Date().toISOString(), count: all.length, leads: all }, null, 2), 'utf8')
  console.log(JSON.stringify({ total_leads: all.length, with_phone: all.filter((x) => x.phone).length, with_website: all.filter((x) => x.website).length, csvPath }, null, 2))
}

main()
