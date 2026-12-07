#!/usr/bin/env node
/**
 * 305business.llc — Free ($0) Website Discovery, Public Email Extraction & DNS MX Verifier
 * 1) Discovers missing official websites via DuckDuckGo HTML (skipping 40+ directory aggregators)
 * 2) Crawls /, /contact, /contact-us, /about for public business/partner emails
 * 3) Verifies MX DNS records (dns.resolveMx) on discovered email domains
 *
 * Output: gitignored data/leads/305business-miami-leads-enriched.{json,csv}
 */
import fs from 'node:fs'
import path from 'node:path'
import dns from 'node:dns/promises'

const ROOT = path.resolve(import.meta.dirname, '..')
const IN_JSON = path.join(ROOT, 'data', 'leads', '305business-miami-leads.json')
const OUT_JSON = path.join(ROOT, 'data', 'leads', '305business-miami-leads-enriched.json')
const OUT_CSV = path.join(ROOT, 'data', 'leads', '305business-miami-leads-enriched.csv')

const AGGREGATOR_HOSTS = new Set([
  'yelp.com', 'npidb.org', 'npiprofile.com', 'nppes.cms.hhs.gov', 'healthgrades.com',
  'zocdoc.com', 'yellowpages.com', 'facebook.com', 'instagram.com', 'linkedin.com',
  'mapquest.com', 'webmd.com', 'doximity.com', 'vitals.com', 'sharecare.com',
  'hipaaspace.com', 'opencorporates.com', 'bizapedia.com', 'sunbiz.org', 'manta.com',
  'bbb.org', 'whitepages.com', 'chamberofcommerce.com', 'wellness.com', 'doctor.com',
  'carecredit.com', 'usnews.com', 'medicare.gov', 'bloomberg.com', 'dnb.com',
  'zoominfo.com', 'rocketreach.co', 'apollo.io', 'duckduckgo.com', 'google.com',
  'bing.com', 'yahoo.com', 'youtube.com', 'x.com', 'twitter.com', 'tiktok.com',
  'wikipedia.org', 'foursquare.com', 'nextdoor.com', 'alignable.com', 'angi.com',
  'tripadvisor.com', 'opentable.com', 'ubereats.com', 'doordash.com', 'grubhub.com',
])

const BAD_EMAIL_PARTS = [
  'example.com', 'domain.com', 'wixpress.com', 'sentry.io', 'sentry-next.', 'schema.org',
  'w3.org', 'wordpress.org', 'squarespace.com', 'weebly.com', 'godaddy.com', 'cloudflare',
  'noreply@', 'no-reply@', 'donotreply@', '.png', '.jpg', '.jpeg', '.webp', '.svg',
  '.gif', '.css', '.js', 'filler@', 'you@', 'name@', 'email@', 'test@', 'user@',
]

const mxCache = new Map()
async function hasMxRecord(domainOrEmail) {
  const dom = String(domainOrEmail || '').includes('@')
    ? String(domainOrEmail).split('@')[1].toLowerCase().trim()
    : String(domainOrEmail).toLowerCase().trim()
  if (!dom || !dom.includes('.')) return false
  if (mxCache.has(dom)) return mxCache.get(dom)
  try {
    const recs = await dns.resolveMx(dom)
    const ok = Array.isArray(recs) && recs.length > 0
    mxCache.set(dom, ok)
    return ok
  } catch {
    mxCache.set(dom, false)
    return false
  }
}

function csvEscape(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim()
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function cleanEmailsFromHtml(html) {
  if (!html) return []
  const decoded = html.replace(/&#64;|\[at\]|\(at\)/gi, '@').replace(/&amp;/gi, '&')
  const matches = decoded.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,12}/g) || []
  const valid = []
  for (const raw of matches) {
    const e = raw.toLowerCase().trim()
    if (e.length > 80 || e.length < 6) continue
    if (BAD_EMAIL_PARTS.some((bad) => e.includes(bad))) continue
    if (!valid.includes(e)) valid.push(e)
  }
  const priority = (em) => {
    const local = em.split('@')[0]
    if (/^(info|contact|office|admin|hello|frontdesk|support)$/.test(local)) return 1
    if (/privacy|abuse|legal|dmca|webmaster|hostmaster|postmaster/.test(local)) return 3
    return 0
  }
  return valid.sort((a, b) => priority(a) - priority(b))
}

async function fetchTextSafe(url, timeoutMs = 5000) {
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (!res.ok) return ''
    const ct = res.headers.get('content-type') || ''
    if (!ct.includes('text') && !ct.includes('html') && !ct.includes('json')) return ''
    return await res.text()
  } catch {
    return ''
  }
}

function extractDuckDuckGoCandidateUrls(html) {
  const urls = []
  const re = /uddg=([^"&]+)/g
  let m
  while ((m = re.exec(html)) !== null) {
    try {
      const target = decodeURIComponent(m[1])
      if (!target.startsWith('http')) continue
      const u = new URL(target)
      const host = u.hostname.replace(/^www\./, '').toLowerCase()
      if ([...AGGREGATOR_HOSTS].some((bad) => host === bad || host.endsWith('.' + bad))) continue
      if (!urls.includes(u.origin)) urls.push(u.origin)
    } catch {}
  }
  return urls.slice(0, 2)
}

async function scrapeWebsiteEmails(websiteUrl) {
  let base
  try {
    const u = new URL(websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`)
    base = u.origin
  } catch {
    return { emails: [], pageTitle: '' }
  }
  const paths = ['', '/contact', '/contact-us', '/about']
  const found = []
  let pageTitle = ''
  for (const p of paths) {
    const html = await fetchTextSafe(`${base}${p}`, 4800)
    if (!html) continue
    if (!pageTitle) {
      const tm = html.match(/<title[^>]*>([^<]{3,120})<\/title>/i)
      if (tm) pageTitle = tm[1].replace(/\s+/g, ' ').trim()
    }
    for (const e of cleanEmailsFromHtml(html)) {
      if (!found.includes(e)) found.push(e)
    }
    if (found.length > 0) break
  }
  return { emails: found, pageTitle }
}

async function runWithConcurrency(items, limit, fn) {
  let idx = 0
  const workers = Array.from({ length: Math.min(limit, Math.max(1, items.length)) }, async () => {
    while (idx < items.length) {
      const cur = idx++
      await fn(items[cur], cur)
    }
  })
  await Promise.all(workers)
}

async function main() {
  const raw = JSON.parse(fs.readFileSync(IN_JSON, 'utf8'))
  const leads = (Array.isArray(raw) ? raw : raw.leads || []).map((x) => ({
    ...x,
    discovered_emails: [],
    site_title: '',
    mx_verified: false,
  }))

  // Discover missing websites via DuckDuckGo HTML for top 45 leads lacking a site (prioritizing CPAs/advisors & practice owners)
  const missingSite = leads
    .filter((l) => !l.website)
    .sort((a, b) => (a.persona === 'cpa_broker_investor_partner' ? -1 : 1) - (b.persona === 'cpa_broker_investor_partner' ? -1 : 1))
    .slice(0, 45)

  await runWithConcurrency(missingSite, 3, async (lead) => {
    const q = `"${lead.business_name}" ${lead.city || 'Miami'} FL`
    const ddgHtml = await fetchTextSafe(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`, 6000)
    const cands = extractDuckDuckGoCandidateUrls(ddgHtml)
    if (cands[0]) {
      lead.website = cands[0]
      lead.website_discovered = true
    }
  })

  // Scrape public emails on leads that have a website (up to 90 sites per pass for fast execution)
  const withWeb = leads.filter((l) => l.website && !l.email).slice(0, 90)
  await runWithConcurrency(withWeb, 10, async (lead) => {
    const { emails, pageTitle } = await scrapeWebsiteEmails(lead.website)
    if (pageTitle) lead.site_title = pageTitle
    if (emails.length > 0) {
      lead.discovered_emails = emails
      lead.email = emails[0]
    }
  })

  // Verify DNS MX records on all leads with email
  await runWithConcurrency(
    leads.filter((l) => l.email),
    12,
    async (lead) => {
      lead.mx_verified = await hasMxRecord(lead.email)
    }
  )

  const headers = [
    'business_name',
    'persona',
    'segment',
    'city',
    'address',
    'phone',
    'email',
    'mx_verified',
    'website',
    'decision_maker',
    'decision_maker_title',
    'source',
    'offer_hook',
  ]
  const csvLines = [headers.join(','), ...leads.map((r) => headers.map((h) => csvEscape(r[h])).join(','))]
  fs.writeFileSync(OUT_CSV, csvLines.join('\n'), 'utf8')
  fs.writeFileSync(
    OUT_JSON,
    JSON.stringify({ generated_at: new Date().toISOString(), count: leads.length, leads }, null, 2),
    'utf8'
  )

  console.log(
    JSON.stringify(
      {
        total_leads: leads.length,
        with_website: leads.filter((l) => l.website).length,
        with_email: leads.filter((l) => l.email).length,
        mx_verified_emails: leads.filter((l) => l.email && l.mx_verified).length,
        outJson: OUT_JSON,
        outCsv: OUT_CSV,
      },
      null,
      2
    )
  )
}

main()
