#!/usr/bin/env node
/**
 * 305business.llc — Free ($0) Local Ollama Bilingual (EN/ES) Outbound Personalizer
 * Uses local Ollama (qwen2.5:3b / qwen2.5:7b at http://127.0.0.1:11434) to generate
 * tailored peer outreach for:
 *  - CPAs, Tax Advisors & Commercial Brokers (referral & capital-buyer turnkey ventures deck)
 *  - Practice & Clinic Owners ($0-commission practice exit valuation + turnkey healthcare AI)
 *  - Miami Operating Business Sellers ($0 broker fee vs 10% commission savings calculator)
 *
 * Output: gitignored data/leads/305business-outreach-ready.{json,csv}
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const ENRICHED_JSON = path.join(ROOT, 'data', 'leads', '305business-miami-leads-enriched.json')
const HARVESTED_JSON = path.join(ROOT, 'data', 'leads', '305business-miami-leads.json')
const OUT_JSON = path.join(ROOT, 'data', 'leads', '305business-outreach-ready.json')
const OUT_CSV = path.join(ROOT, 'data', 'leads', '305business-outreach-ready.csv')

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0.1:11434/api/generate'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:3b'
const MAX_BATCH = Number(process.env.OUTREACH_BATCH_SIZE || 35)

function csvEscape(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ').trim()
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function firstNameOf(dm) {
  if (!dm) return ''
  const clean = String(dm).replace(/^(dr\.?|mr\.?|ms\.?|mrs\.?|cpa)\s+/i, '').trim()
  const first = clean.split(/\s+/)[0] || ''
  return first.length >= 2 ? first[0].toUpperCase() + first.slice(1).toLowerCase() : ''
}

async function generateCopyWithOllama(lead) {
  const first = firstNameOf(lead.decision_maker) || 'Team'
  const angle =
    lead.persona === 'cpa_broker_investor_partner'
      ? 'peer partnership for Miami clients planning an exit ($0 platform commission vs 10% broker fee) or looking to acquire one of 26 turnkey software/AI businesses ($1.5K-$18.5K)'
      : lead.persona === 'practice_seller_or_buyer'
      ? 'keeping 100% of practice exit proceeds ($0 broker commission) or deploying turnkey clinical AI tools built in Miami Beach'
      : 'keeping 100% of exit proceeds ($0 broker commission vs losing 10% to a traditional broker) with a free Miami valuation'

  const prompt = `You are Jasmel Acosta, Founder of 305business.llc in Miami Beach, writing a calm peer note to ${first} at "${lead.business_name}" (${lead.segment} in ${lead.city || 'Miami'}).
Focus angle: ${angle}.
Rules:
- Write FROM Jasmel TO ${first} at ${lead.business_name}. Never pretend to work at ${lead.business_name}.
- No hype words, no exclamation marks, no emojis.
- Return strictly valid JSON with keys:
{
  "subject_en": "lowercase 3 to 6 word peer subject mentioning ${lead.business_name} or miami",
  "opener_en": "one natural sentence (max 24 words) relevant to ${lead.business_name} in ${lead.city || 'Miami'}",
  "ps_es": "one short Spanish sentence (max 20 words) offering the Spanish calculator/portfolio at 305business.llc/es.html"
}`

  try {
    const res = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt,
        stream: false,
        format: 'json',
        options: { temperature: 0.25, num_predict: 140 },
      }),
      signal: AbortSignal.timeout(22000),
    })
    if (res.ok) {
      const data = await res.json()
      const parsed = JSON.parse(String(data.response || '{}'))
      if (parsed.subject_en && parsed.opener_en) {
        return {
          subject: String(parsed.subject_en).trim().toLowerCase().replace(/[!]/g, ''),
          opener: String(parsed.opener_en).trim(),
          ps_es:
            String(parsed.ps_es || '').trim() ||
            'P.D. También puede revisar nuestra calculadora y portafolio en español en https://305business.llc/es.html#deal-calculator',
          generated_by: `ollama:${OLLAMA_MODEL}`,
        }
      }
    }
  } catch {}

  return {
    subject: `miami direct deal note for ${lead.business_name.toLowerCase().slice(0, 28)}`,
    opener: `I came across ${lead.business_name} in ${lead.city || 'Miami'} and wanted to share a local $0-commission resource we built in Miami Beach.`,
    ps_es: 'P.D. También disponible 100% en español en https://305business.llc/es.html#deal-calculator',
    generated_by: 'deterministic_fallback',
  }
}

function buildBody(lead, copy) {
  const greeting = firstNameOf(lead.decision_maker) || 'there'
  const unsubUrl = `https://305business-llc.vercel.app/api/unsubscribe?email=${encodeURIComponent(lead.email)}&campaign=${encodeURIComponent(lead.persona)}`

  let coreOffer
  if (lead.persona === 'cpa_broker_investor_partner') {
    coreOffer = [
      'I run 305business.llc out of Miami Beach—a direct South Florida business marketplace ($0 broker commission, $0 finder\'s fee) plus a portfolio of 26 ready-to-own software & AI businesses ($1,500–$18,500 outright or from $105/mo lease-to-own with maintenance included).',
      '',
      'Whenever you have a client preparing an exit who wants to avoid a 10% broker fee—or an investor looking for a cash-flowing digital asset without hiring developers—feel free to run the numbers on our free calculator or request a private Mutual NDA deck:',
      '• Commission-Savings Calculator & Venture Matcher: https://305business.llc/#deal-calculator',
      '• 26 Turnkey Ventures Catalog: https://305business.llc/ventures/',
    ].join('\n')
  } else if (lead.persona === 'practice_seller_or_buyer') {
    coreOffer = [
      'I founded 305business.llc in Miami Beach (alongside our healthcare RCM team at medicalbillingmb.com). We give South Florida practice owners two direct options with $0 broker commissions:',
      '1) Confidential preliminary practice valuation & direct buyer matching (saving the typical 10% broker fee on exit).',
      '2) Turnkey clinical AI & encounter-scribe assets ready to deploy under your own brand ($105–$590/mo lease-to-own).',
      '',
      'Run a 10-second exit savings check or browse the healthcare ventures here: https://305business.llc/#deal-calculator',
    ].join('\n')
  } else {
    coreOffer = [
      'I founded 305business.llc in Miami Beach (sister team to hotelrateintel.com and aidynamic.pro) so South Florida owners can value and sell businesses directly—with $0 broker commission and $0 finder\'s fee instead of losing 10% at closing.',
      '',
      'Even if an exit is a year or two out, you can check your net proceeds and request a free preliminary Miami valuation here: https://305business.llc/#deal-calculator',
    ].join('\n')
  }

  const textBody = [
    `Hi ${greeting},`,
    '',
    copy.opener,
    '',
    coreOffer,
    '',
    copy.ps_es.startsWith('P.D.') ? copy.ps_es : `P.D. ${copy.ps_es}`,
    '',
    'Best,',
    'Jasmel Acosta',
    'Founder, 305business.llc · +1 (786) 643-2099',
    '401 69th St, Miami Beach, FL 33141',
    `Unsubscribe (1-click): ${unsubUrl}`,
  ].join('\n')

  return { textBody, unsubUrl }
}

async function main() {
  const srcPath = fs.existsSync(ENRICHED_JSON) ? ENRICHED_JSON : HARVESTED_JSON
  const raw = JSON.parse(fs.readFileSync(srcPath, 'utf8'))
  const all = Array.isArray(raw) ? raw : raw.leads || []
  const eligible = all.filter((l) => l.email && (l.mx_verified !== false)).slice(0, MAX_BATCH)

  console.log(`Personalizing ${eligible.length} MX-verified leads with ${OLLAMA_MODEL}...`)

  const batch = []
  for (const lead of eligible) {
    const copy = await generateCopyWithOllama(lead)
    const { textBody, unsubUrl } = buildBody(lead, copy)
    batch.push({
      business_name: lead.business_name,
      persona: lead.persona,
      segment: lead.segment,
      city: lead.city || 'Miami',
      decision_maker: lead.decision_maker || '',
      email: lead.email,
      phone: lead.phone || '',
      website: lead.website || '',
      subject: copy.subject,
      opener: copy.opener,
      ps_es: copy.ps_es,
      text_body: textBody,
      unsubscribe_url: unsubUrl,
      generated_by: copy.generated_by,
    })
  }

  const headers = [
    'business_name',
    'persona',
    'segment',
    'city',
    'decision_maker',
    'email',
    'phone',
    'website',
    'subject',
    'opener',
    'ps_es',
    'unsubscribe_url',
    'generated_by',
  ]
  const csvLines = [headers.join(','), ...batch.map((r) => headers.map((h) => csvEscape(r[h])).join(','))]
  fs.writeFileSync(OUT_CSV, csvLines.join('\n'), 'utf8')
  fs.writeFileSync(
    OUT_JSON,
    JSON.stringify({ generated_at: new Date().toISOString(), count: batch.length, batch }, null, 2),
    'utf8'
  )

  console.log(
    JSON.stringify(
      {
        total_outreach_ready: batch.length,
        ollama_personalized: batch.filter((b) => b.generated_by.startsWith('ollama:')).length,
        by_persona: batch.reduce((a, b) => ((a[b.persona] = (a[b.persona] || 0) + 1), a), {}),
        outJson: OUT_JSON,
        outCsv: OUT_CSV,
        sample: batch[0]
          ? {
              business: batch[0].business_name,
              persona: batch[0].persona,
              email: batch[0].email,
              subject: batch[0].subject,
              opener: batch[0].opener,
              ps_es: batch[0].ps_es,
            }
          : null,
      },
      null,
      2
    )
  )
}

main()
