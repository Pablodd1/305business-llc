#!/usr/bin/env node
/**
 * 305business.llc — Secondary Namecheap Domain Outbound Dispatcher (Resend + RFC 8058)
 *
 * SAFETY GUARD:
 *   Strictly blocks sending cold outreach from primary portfolio domains
 *   (305business.llc, aidynamic.pro, medicalbillingmb.com, hotelrateintel.com, cedexx.net, buildingapp.us).
 *   Requires a secondary Namecheap domain verified in Resend (e.g. try305business.com / 305ventures.co).
 *
 * Usage:
 *   node scripts/send-305business-outreach.mjs                # Safe dry-run preview (default)
 *   node scripts/send-305business-outreach.mjs --send --limit=15 --from=jasmel@try305business.com
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const BATCH_JSON = path.join(ROOT, 'data', 'leads', '305business-outreach-ready.json')
const LEDGER_JSON = path.join(ROOT, 'data', 'leads', 'sent-ledger.json')
const UNSUB_JSON = path.join(ROOT, 'data', 'leads', 'unsubscribed.json')

const PROTECTED_PRIMARY_DOMAINS = new Set([
  '305business.llc',
  'aidynamic.pro',
  'aidynamics.art',
  'medicalbillingmb.com',
  'hotelrateintel.com',
  'cedexx.net',
  'buildingapp.us',
  'pocketscribe.online',
  'aiscribers.com',
])

function loadEnvFiles() {
  for (const name of ['.env.local', '.env']) {
    const fp = path.join(ROOT, name)
    if (!fs.existsSync(fp)) continue
    for (const line of fs.readFileSync(fp, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/)
      if (!m) continue
      const k = m[1]
      const v = m[2].trim().replace(/^["']|["']$/g, '')
      if (!process.env[k] && v && !/^<sensitive>$/i.test(v)) process.env[k] = v
    }
  }
}

function parseArg(flag, fallback) {
  const hit = process.argv.find((a) => a.startsWith(`${flag}=`))
  return hit ? hit.slice(flag.length + 1) : fallback
}

async function main() {
  loadEnvFiles()

  const isLiveSend = process.argv.includes('--send')
  const limit = Math.max(1, Number(parseArg('--limit', '20')) || 20)
  const fromEmail = String(
    parseArg('--from', process.env.OUTBOUND_FROM_EMAIL || 'jasmel@try305business.com')
  )
    .trim()
    .toLowerCase()
  const fromName = String(process.env.OUTBOUND_FROM_NAME || 'Jasmel Acosta · 305business Miami').trim()
  const replyTo = String(process.env.OUTBOUND_REPLY_TO || 'hola@305business.llc').trim()
  const resendKey = String(process.env.RESEND_API_KEY || '').trim()

  const senderDomain = (fromEmail.split('@')[1] || '').toLowerCase()
  if (!senderDomain || PROTECTED_PRIMARY_DOMAINS.has(senderDomain)) {
    console.error(
      `[SAFETY BLOCK] Refusing to send cold outbound from protected primary domain "${senderDomain}". ` +
        `Configure a secondary Namecheap domain in OUTBOUND_FROM_EMAIL (e.g. jasmel@try305business.com).`
    )
    process.exit(1)
  }

  if (!fs.existsSync(BATCH_JSON)) {
    console.error(`Missing outreach batch at ${BATCH_JSON}. Run personalize-305business-outreach.mjs first.`)
    process.exit(1)
  }

  const raw = JSON.parse(fs.readFileSync(BATCH_JSON, 'utf8'))
  const batch = Array.isArray(raw) ? raw : raw.batch || []
  const sentLedger = fs.existsSync(LEDGER_JSON) ? JSON.parse(fs.readFileSync(LEDGER_JSON, 'utf8')) : {}
  const unsubscribed = new Set(
    (fs.existsSync(UNSUB_JSON) ? JSON.parse(fs.readFileSync(UNSUB_JSON, 'utf8')) : []).map((e) =>
      String(e).toLowerCase()
    )
  )

  const queue = batch
    .filter((item) => item.email && !sentLedger[item.email.toLowerCase()] && !unsubscribed.has(item.email.toLowerCase()))
    .slice(0, limit)

  if (!isLiveSend) {
    console.log(
      JSON.stringify(
        {
          mode: 'DRY_RUN_SAFE',
          secondary_sender: `${fromName} <${fromEmail}>`,
          reply_to: replyTo,
          queued_count: queue.length,
          already_sent_skipped: Object.keys(sentLedger).length,
          next_command_when_dns_ready: `node scripts/send-305business-outreach.mjs --send --limit=${limit} --from=${fromEmail}`,
          preview_first_2: queue.slice(0, 2).map((q) => ({
            to: q.email,
            persona: q.persona,
            subject: q.subject,
            unsubscribe_header: `<${q.unsubscribe_url}>`,
          })),
        },
        null,
        2
      )
    )
    return
  }

  if (!resendKey) {
    console.error('Missing RESEND_API_KEY in .env.local or environment.')
    process.exit(1)
  }

  // Deliverability circuit breaker: inspect recent Resend bounces/complaints before sending
  const recentRes = await fetch('https://api.resend.com/emails?limit=100', {
    headers: { Authorization: `Bearer ${resendKey}` },
  })
  const liveSuppressed = new Set()
  if (recentRes.ok) {
    const recentJson = await recentRes.json()
    const rows = recentJson.data || []
    let bounces = 0
    let complaints = 0
    for (const r of rows) {
      if (r.last_event === 'bounced' || r.last_event === 'complained') {
        if (r.last_event === 'bounced') bounces += 1
        if (r.last_event === 'complained') complaints += 1
        for (const toAddr of r.to || []) liveSuppressed.add(String(toAddr || '').toLowerCase().trim())
      }
    }
    const bounceRate = rows.length ? (bounces / rows.length) * 100 : 0
    if (complaints > 0 || bounceRate >= 5.0) {
      console.error(
        `[CIRCUIT BREAKER] Resend account bounce rate ${bounceRate.toFixed(1)}% (complaints=${complaints}) >= 5%. Refusing --send to protect account.`
      )
      process.exit(1)
    }
  }

  let sentCount = 0
  for (const item of queue) {
    if (liveSuppressed.has(item.email.toLowerCase())) {
      console.log(`Skipped known bounce: ${item.email}`)
      continue
    }
    const payload = {
      from: `${fromName} <${fromEmail}>`,
      to: [item.email],
      reply_to: replyTo,
      subject: item.subject,
      text: item.text_body,
      headers: {
        'List-Unsubscribe': `<${item.unsubscribe_url}>, <mailto:${replyTo}?subject=unsubscribe>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error(`Failed sending to ${item.email} (${res.status}): ${errText}`)
      break
    }

    const out = await res.json()
    sentLedger[item.email.toLowerCase()] = {
      id: out.id || '',
      sent_at: new Date().toISOString(),
      from: fromEmail,
      subject: item.subject,
    }
    fs.writeFileSync(LEDGER_JSON, JSON.stringify(sentLedger, null, 2), 'utf8')
    sentCount++
    await new Promise((r) => setTimeout(r, 750))
  }

  console.log(JSON.stringify({ mode: 'LIVE_SENT', sent: sentCount, sender: fromEmail }, null, 2))
}

main()
