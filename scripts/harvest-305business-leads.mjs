#!/usr/bin/env node
/**
 * 305business.llc — Free ($0) South Florida Seller, CPA/Advisor & Investor Lead Harvester
 * Sources:
 *  1) CMS NPI Registry v2.1 (Practice & Clinic Owners + Authorized Official Decision-Makers)
 *  2) OpenStreetMap Overpass API (CPAs, Tax/Financial Advisors, M&A/Business Attorneys, Commercial Brokers & Miami Operating Businesses)
 *  3) OpenStreetMap Nominatim Supplement (Brickell, Coral Gables, Miami Beach, Wynwood, Doral, Fort Lauderdale)
 *
 * Output: gitignored data/leads/305business-miami-leads.{json,csv}
 */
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

function normKey(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

async function fetchNpiPracticeOwners() {
  const queries = [
    { city: 'MIAMI', taxonomy_description: 'Dentist', segment: 'Dental Practice Owner' },
    { city: 'CORAL GABLES', taxonomy_description: 'Clinic', segment: 'Clinic / MedSpa Owner' },
    { city: 'MIAMI BEACH', taxonomy_description: 'Dermatology', segment: 'Dermatology / Aesthetic Practice' },
    { city: 'MIAMI', taxonomy_description: 'Physical Therapist', segment: 'Rehab / Physical Therapy Clinic' },
    { city: 'DORAL', taxonomy_description: 'Chiropractor', segment: 'Chiropractic & Wellness Practice' },
    { city: 'AVENTURA', taxonomy_description: 'Optometrist', segment: 'Optometry / Medical Retail' },
    { city: 'FORT LAUDERDALE', taxonomy_description: 'Dentist', segment: 'Broward Dental Practice Owner' },
    { city: 'BOCA RATON', taxonomy_description: 'Clinic', segment: 'Palm Beach Clinic / MedSpa Owner' },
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
        const b = item.basic || {}
        const org = String(b.organization_name || '').trim()
        if (!org) continue
        const loc =
          (item.addresses || []).find((a) => a.address_purpose === 'LOCATION') ||
          (item.addresses || [])[0] ||
          {}
        const phone = normalizePhone(loc.telephone_number || '')
        if (!phone) continue
        const dm = [b.authorized_official_first_name, b.authorized_official_last_name]
          .filter(Boolean)
          .join(' ')
          .trim()
        const dmTitle = String(b.authorized_official_title_or_position || '').trim()
        let email = ''
        for (const ep of item.endpoints || []) {
          const val = String(ep.endpoint || '').trim()
          if (val.includes('@')) {
            email = val.toLowerCase()
            break
          }
        }
        const key = normKey(org)
        if (!seen.has(key)) {
          seen.set(key, {
            business_name: org,
            persona: 'practice_seller_or_buyer',
            segment: q.segment,
            city: loc.city || q.city,
            address: [loc.address_1, loc.address_2, loc.city, loc.state, String(loc.postal_code || '').slice(0, 5)]
              .filter(Boolean)
              .join(', '),
            phone,
            email,
            website: '',
            decision_maker: dm,
            decision_maker_title: dmTitle,
            source: 'cms_npi_v2_1',
            offer_hook: '$0-Commission Practice Exit Valuation + Turnkey Healthcare AI Ventures (PocketScribe / Dental AI)',
          })
        }
      }
    } catch (err) {
      console.warn(`NPI warning (${q.city}):`, err.message)
    }
  }
  return Array.from(seen.values())
}

async function fetchOverpassMiamiAdvisorsAndSellers() {
  const bbox = '25.70,-80.32,25.96,-80.11'
  const query = `[out:json][timeout:20];
(
  node["office"="accountant"](${bbox});
  way["office"="accountant"](${bbox});
  node["office"="tax_advisor"](${bbox});
  node["office"="financial"](${bbox});
  node["office"="estate_agent"](${bbox});
  way["office"="estate_agent"](${bbox});
  node["office"="lawyer"](${bbox});
  way["office"="lawyer"](${bbox});
  node["tourism"="hotel"]["website"](25.75,-80.20,25.87,-80.11);
  way["tourism"="hotel"]["website"](25.75,-80.20,25.87,-80.11);
  node["amenity"="restaurant"]["website"](25.74,-80.27,25.82,-80.12);
  node["shop"="car_repair"]["website"](${bbox});
  node["shop"="beauty"]["website"](${bbox});
);
out center tags 260;`

  const endpoints = [
    'https://overpass.kumi.systems/api/interpreter',
    'https://overpass-api.de/api/interpreter',
  ]
  const seen = new Map()
  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': '305business-LeadHarvester/2.0 (https://305business.llc)',
        },
        body: 'data=' + encodeURIComponent(query),
        signal: AbortSignal.timeout(22000),
      })
      if (!res.ok) continue
      const data = await res.json()
      for (const el of data.elements || []) {
        const tags = el.tags || {}
        const name = String(tags.name || '').trim()
        if (!name || name.length < 3) continue
        const key = normKey(name)
        if (seen.has(key)) continue

        const office = tags.office || ''
        const isAdvisor = Boolean(office)
        const persona = isAdvisor ? 'cpa_broker_investor_partner' : 'miami_business_seller'
        const segment = isAdvisor
          ? office === 'accountant' || office === 'tax_advisor'
            ? 'CPA & Tax Advisory Firm'
            : office === 'estate_agent'
            ? 'Commercial & Real Estate Brokerage'
            : office === 'lawyer'
            ? 'Business / M&A Law Office'
            : 'Financial & Business Advisory'
          : tags.tourism === 'hotel'
          ? 'Boutique Hotel / Hospitality Owner'
          : tags.amenity === 'restaurant'
          ? 'Miami Restaurant / Hospitality Group'
          : 'Miami Operating Retail / Service Business'

        const website = String(tags.website || tags['contact:website'] || '').trim()
        const email = String(tags.email || tags['contact:email'] || '').trim().toLowerCase()
        const phone = normalizePhone(tags.phone || tags['contact:phone'] || '')
        if (!website && !email && !phone) continue

        seen.set(key, {
          business_name: name,
          persona,
          segment,
          city: tags['addr:city'] || 'Miami',
          address: [tags['addr:housenumber'], tags['addr:street'], tags['addr:city'], 'FL', tags['addr:postcode']]
            .filter(Boolean)
            .join(' '),
          phone,
          email,
          website,
          decision_maker: '',
          decision_maker_title: '',
          source: 'osm_overpass',
          offer_hook: isAdvisor
            ? '$0-Fee Client Exit Valuation Partner + 26 Turnkey Software/AI Acquisitions ($1.5K–$18.5K)'
            : 'Keep 100% of Exit Proceeds ($0 Broker Commission vs 10% Broker Fee) + Free Miami Valuation',
        })
      }
      if (seen.size > 0) break
    } catch (err) {
      console.warn(`Overpass warning (${endpoint}):`, err.message)
    }
  }
  return Array.from(seen.values())
}

async function fetchNominatimSupplement() {
  const queries = [
    {
      q: 'accountant coral gables fl',
      persona: 'cpa_broker_investor_partner',
      segment: 'CPA & Tax Advisory Firm',
      hook: '$0-Fee Client Exit Valuation Partner + 26 Turnkey Software/AI Acquisitions',
    },
    {
      q: 'real estate miami beach fl',
      persona: 'cpa_broker_investor_partner',
      segment: 'Commercial & Real Estate Brokerage',
      hook: 'Co-List Direct Deals ($0 Platform Fee) & PropTech Turnkey Ventures',
    },
    {
      q: 'restaurant brickell miami fl',
      persona: 'miami_business_seller',
      segment: 'Miami Hospitality & Restaurant Owner',
      hook: 'List Direct ($0 Commission) or Get Free Miami Valuation',
    },
    {
      q: 'hotel miami beach fl',
      persona: 'miami_business_seller',
      segment: 'Miami Beach Boutique Hotel Owner',
      hook: 'Keep 100% of Exit Proceeds ($0 Commission) + HotelRateIntel Parity Engine',
    },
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
        headers: { 'User-Agent': '305business-LeadHarvester/2.0 (https://305business.llc)' },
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
        const key = normKey(name)
        if (!seen.has(key)) {
          seen.set(key, {
            business_name: name,
            persona: item.persona,
            segment: item.segment,
            city: addrObj.city || addrObj.town || 'Miami',
            address: [addrObj.house_number, addrObj.road, addrObj.city || 'Miami', 'FL'].filter(Boolean).join(' '),
            phone,
            email,
            website,
            decision_maker: '',
            decision_maker_title: '',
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
  const [npi, overpass, nominatim] = await Promise.all([
    fetchNpiPracticeOwners(),
    fetchOverpassMiamiAdvisorsAndSellers(),
    fetchNominatimSupplement(),
  ])

  const deduped = new Map()
  for (const row of [...overpass, ...nominatim, ...npi]) {
    const k = normKey(row.business_name)
    if (!k) continue
    if (!deduped.has(k)) {
      deduped.set(k, row)
    } else {
      const prev = deduped.get(k)
      deduped.set(k, {
        ...prev,
        email: prev.email || row.email,
        website: prev.website || row.website,
        phone: prev.phone || row.phone,
        decision_maker: prev.decision_maker || row.decision_maker,
        decision_maker_title: prev.decision_maker_title || row.decision_maker_title,
      })
    }
  }

  const all = Array.from(deduped.values())
  const headers = [
    'business_name',
    'persona',
    'segment',
    'city',
    'address',
    'phone',
    'email',
    'website',
    'decision_maker',
    'decision_maker_title',
    'source',
    'offer_hook',
  ]
  const lines = [headers.join(','), ...all.map((r) => headers.map((h) => csvEscape(r[h])).join(','))]
  const csvPath = path.join(OUT_DIR, '305business-miami-leads.csv')
  const jsonPath = path.join(OUT_DIR, '305business-miami-leads.json')
  fs.writeFileSync(csvPath, lines.join('\n'), 'utf8')
  fs.writeFileSync(
    jsonPath,
    JSON.stringify({ generated_at: new Date().toISOString(), count: all.length, leads: all }, null, 2),
    'utf8'
  )

  const byPersona = all.reduce((acc, r) => {
    acc[r.persona] = (acc[r.persona] || 0) + 1
    return acc
  }, {})

  console.log(
    JSON.stringify(
      {
        total_leads: all.length,
        by_persona: byPersona,
        with_decision_maker: all.filter((x) => x.decision_maker).length,
        with_phone: all.filter((x) => x.phone).length,
        with_website: all.filter((x) => x.website).length,
        with_email: all.filter((x) => x.email).length,
        jsonPath,
        csvPath,
      },
      null,
      2
    )
  )
}

main()
