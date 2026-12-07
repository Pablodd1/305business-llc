const RESEND_API_KEY = (process.env.RESEND_API_KEY || '').trim();
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'jasmelacosta@gmail.com').trim();
const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const TELEGRAM_CHAT_ID = (process.env.TELEGRAM_CHAT_ID || '').trim();

function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function logOptOut(email, campaign) {
  if (!email) return;
  const tasks = [];
  if (RESEND_API_KEY) {
    tasks.push(
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: '305business Opt-Out <hola@305business.llc>',
          to: [ADMIN_EMAIL],
          subject: `🔕 Outbound Unsubscribe: ${email}`,
          text: `Email unsubscribed from outbound outreach:\nEmail: ${email}\nCampaign: ${campaign || 'miami_outbound'}\nTimestamp: ${new Date().toISOString()}`,
        }),
      }).catch(() => {})
    );
  }
  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    tasks.push(
      fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: `🔕 *305business Outbound Unsubscribe*\n✉️ ${email}\n📌 ${campaign || 'miami_outbound'}`,
        }),
      }).catch(() => {})
    );
  }
  await Promise.allSettled(tasks);
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const email = String(req.query?.email || req.body?.email || '').trim().toLowerCase();
  const campaign = String(req.query?.campaign || req.body?.campaign || '305business_miami').trim();

  await logOptOut(email, campaign);

  // RFC 8058 One-Click POST returns 200 JSON immediately
  if (req.method === 'POST') {
    res.status(200).json({ unsubscribed: true, email });
    return;
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Unsubscribed — 305business.llc</title>
  <style>
    body { margin: 0; font-family: Inter, -apple-system, sans-serif; background: #0a1628; color: #f8fafc; display: grid; place-items: center; min-height: 100vh; padding: 24px; }
    .card { max-width: 480px; background: #10243e; border: 1px solid rgba(35,217,176,0.35); border-radius: 10px; padding: 32px; text-align: center; }
    h1 { margin: 0 0 12px; font-size: 22px; color: #23d9b0; }
    p { margin: 0 0 14px; font-size: 14px; line-height: 1.6; color: #cbd5e1; }
    a { color: #00d4ff; text-decoration: none; font-weight: 600; }
  </style>
</head>
<body>
  <div class="card">
    <h1>✓ You Have Been Unsubscribed</h1>
    <p>${email ? `<strong>${esc(email)}</strong> has been removed from future outreach messages.` : 'Your email address has been removed from future outreach messages.'}</p>
    <p>Su correo ha sido dado de baja inmediatamente de futuras comunicaciones comerciales.</p>
    <p style="font-size:12px;color:#94a3b8;margin-top:20px;">305business.llc · 401 69th St, Miami Beach, FL 33141</p>
    <p><a href="https://305business.llc">Return to 305business.llc →</a></p>
  </div>
</body>
</html>`);
};
