const RESEND_API_KEY = (process.env.RESEND_API_KEY || '').trim();
const RESEND_FROM_EMAIL = (process.env.RESEND_FROM_EMAIL || 'hola@305business.llc').trim();
const RESEND_FROM_NAME = (process.env.RESEND_FROM_NAME || '305business.llc').trim();
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'jasmelacosta@gmail.com').trim();
const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const TELEGRAM_CHAT_ID = (process.env.TELEGRAM_CHAT_ID || '').trim();
const GOOGLE_REVIEW_URL = (
  process.env.GOOGLE_REVIEW_URL ||
  'https://www.google.com/maps/search/?api=1&query=305business.llc+401+69th+St+Miami+Beach+FL+33141'
).trim();

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtUsd(value) {
  const n = Number(String(value ?? '').replace(/[^0-9.-]/g, ''));
  if (!Number.isFinite(n) || n <= 0) return String(value || 'Not specified');
  return '$' + Math.round(n).toLocaleString('en-US');
}

function reviewFooterHtml(lang) {
  const isEs = lang === 'es';
  return `
    <div style="margin-top: 24px; padding-top: 16px; border-top: 1px dashed #cbd5e1; font-size: 13px; color: #475569;">
      <strong>${isEs ? '¿Le resultó útil nuestra plataforma sin comisiones?' : 'Helpful experience with our $0-commission Miami platform?'}</strong><br>
      <a href="${esc(GOOGLE_REVIEW_URL)}" style="color: #0284c7; font-weight: 600; text-decoration: none;">
        ⭐ ${isEs ? 'Déjenos una reseña rápida en Google →' : 'Leave a 30-second Google Review for 305business.llc →'}
      </a>
    </div>`;
}

async function sendResendEmail(toEmail, subject, htmlContent, textContent, replyTo) {
  if (!RESEND_API_KEY) {
    return { ok: false, error: 'RESEND_API_KEY not configured' };
  }
  const payload = {
    from: `${RESEND_FROM_NAME} <${RESEND_FROM_EMAIL}>`,
    to: [toEmail],
    reply_to: replyTo || 'hola@305business.llc',
    subject,
    html: htmlContent,
    ...(textContent ? { text: textContent } : {}),
  };

  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  return { ok: resp.ok, status: resp.status };
}

async function sendTelegramAlert(title, lines) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    return { ok: false, skipped: true, reason: 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set' };
  }
  const text = [
    `🔔 *305business.llc* — ${title}`,
    '',
    ...lines.filter(Boolean),
    '',
    '🌐 https://305business.llc',
  ].join('\n');

  try {
    const resp = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text,
        disable_web_page_preview: true,
      }),
    });
    return { ok: resp.ok, status: resp.status };
  } catch (err) {
    console.warn('Telegram alert error:', err.message);
    return { ok: false, error: err.message };
  }
}

async function notifyNewInquiry(data) {
  const businessName = data.business_name || 'Your listing';
  const buyerName = data.buyer_name || 'A potential buyer';
  const buyerEmail = data.buyer_email || '';
  const buyerPhone = data.buyer_phone || '';
  const message = data.message || '';
  const sellerEmail = data.seller_email || ADMIN_EMAIL;

  const subject = `📨 New inquiry on ${businessName} — 305business.llc`;
  const html = `<html>
<body style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0a1628; padding: 20px; border-radius: 8px 8px 0 0;">
    <h2 style="color: white; margin: 0;">305business.llc</h2>
    <p style="color: #23d9b0; margin: 5px 0 0 0;">Miami Direct Business Marketplace · $0 Broker Fee</p>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;">
    <h3 style="color: #1a4a7a;">🔔 New Direct Inquiry Received</h3>
    <p><strong>Business / Venture:</strong> ${esc(businessName)}</p>
    <p><strong>From:</strong> ${esc(buyerName)} (${esc(buyerEmail)})</p>
    ${buyerPhone ? `<p><strong>Phone:</strong> ${esc(buyerPhone)}</p>` : ''}
    <p><strong>Message:</strong></p>
    <blockquote style="background: #f7fafc; padding: 15px; border-left: 3px solid #1a4a7a; margin: 0; white-space: pre-wrap;">${esc(message)}</blockquote>
    <p style="margin-top: 20px;">
      <a href="https://305business.llc/admin.html" style="background: #1a4a7a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Open Admin Dashboard →</a>
    </p>
  </div>
</body>
</html>`;

  const tasks = [
    sendResendEmail(sellerEmail, subject, html, undefined, buyerEmail || undefined),
    sendTelegramAlert('New Buyer / Venture Inquiry', [
      `🏢 Asset: ${businessName}`,
      `👤 Buyer: ${buyerName}`,
      `✉️ Email: ${buyerEmail || 'N/A'}`,
      buyerPhone ? `📱 Phone: ${buyerPhone}` : '',
      message ? `💬 Note: ${String(message).slice(0, 280)}` : '',
    ]),
  ];
  if (buyerEmail && buyerEmail.includes('@')) {
    const confirmHtml = `<html><body style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:20px;color:#1e293b;"><h3 style="color:#1a4a7a;">✅ Inquiry Received — 305business.llc</h3><p>Hi ${esc(buyerName)},</p><p>We forwarded your direct inquiry on <strong>${esc(businessName)}</strong> with $0 broker commission.</p><p>Need direct help from our Miami team? Email <a href="mailto:hola@305business.llc">hola@305business.llc</a> or call/text <strong>(786) 643-2099</strong>.</p>${reviewFooterHtml(data.lang)}</body></html>`;
    tasks.push(sendResendEmail(buyerEmail, `✅ Inquiry received: ${businessName} — 305business.llc`, confirmHtml));
  }
  const [emailRes, tgRes] = await Promise.all(tasks);
  return { emailRes, tgRes };
}

async function notifyNewListing(data) {
  const businessName = data.business_name || 'New listing';
  const sellerName = data.seller_name || 'Seller';
  const sellerEmail = data.seller_email || '';
  const sellerPhone = data.seller_phone || '';
  const category = data.category || 'Unknown';
  const askingPrice = fmtUsd(data.asking_price);

  const subject = `📋 New $0-Fee Listing Submission: ${businessName}`;
  const html = `<html>
<body style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0a1628; padding: 20px; border-radius: 8px 8px 0 0;">
    <h2 style="color: white; margin: 0;">305business.llc</h2>
    <p style="color: #23d9b0; margin: 5px 0 0 0;">New Direct Seller Listing</p>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;">
    <h3 style="color: #1a4a7a;">📋 New Listing Submission</h3>
    <p><strong>Business:</strong> ${esc(businessName)}</p>
    <p><strong>Category:</strong> ${esc(category)}</p>
    <p><strong>Asking Price:</strong> ${esc(askingPrice)}</p>
    <p><strong>Seller:</strong> ${esc(sellerName)} (${esc(sellerEmail)})</p>
    ${sellerPhone ? `<p><strong>Phone:</strong> ${esc(sellerPhone)}</p>` : ''}
    <p style="margin-top: 20px;">
      <a href="https://305business.llc/admin.html" style="background: #1a4a7a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Review in Admin →</a>
    </p>
  </div>
</body>
</html>`;

  const tasks = [
    sendResendEmail(ADMIN_EMAIL, subject, html, undefined, sellerEmail || undefined),
    sendTelegramAlert('New Direct Business Listing', [
      `🏪 Business: ${businessName} (${category})`,
      `💰 Asking: ${askingPrice}`,
      `👤 Seller: ${sellerName}`,
      `✉️ Email: ${sellerEmail || 'N/A'}`,
      sellerPhone ? `📱 Phone: ${sellerPhone}` : '',
    ]),
  ];

  if (sellerEmail) {
    const confirmHtml = `<html>
<body style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0a1628; padding: 20px; border-radius: 8px 8px 0 0;">
    <h2 style="color: white; margin: 0;">305business.llc</h2>
    <p style="color: #23d9b0; margin: 5px 0 0 0;">$0 Broker Commission · $0 Finder's Fee</p>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;">
    <h3 style="color: #1a4a7a;">✅ Listing Received for Verification</h3>
    <p>Hi ${esc(sellerName)},</p>
    <p>We received your direct listing for <strong>${esc(businessName)}</strong> (${esc(askingPrice)}). Our Miami team reviews new submissions within 24 hours—and you keep 100% of your exit proceeds.</p>
    <p style="margin-top: 20px;">
      <a href="https://305business.llc/legal-support.html#digital-nda" style="background: #1a4a7a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Prepare Your Mutual NDA →</a>
    </p>
    ${reviewFooterHtml(data.lang)}
  </div>
</body>
</html>`;
    tasks.push(sendResendEmail(sellerEmail, `✅ Direct listing received: ${businessName} — 305business.llc`, confirmHtml));
  }

  const [emailRes, tgRes] = await Promise.all(tasks);
  return { emailRes, tgRes };
}

async function notifyNewValuation(data) {
  const businessName = data.business_name || 'Miami Business';
  const contactName = data.contact_name || 'Owner';
  const contactEmail = data.contact_email || '';
  const contactPhone = data.contact_phone || '';
  const tier = data.tier_requested || 'Free Preliminary + Commission-Savings Sheet';
  const askingPrice = data.asking_price ? fmtUsd(data.asking_price) : '';
  const commissionSaved = data.commission_saved ? fmtUsd(data.commission_saved) : '';
  const isEs = data.lang === 'es';

  const adminSubject = `📊 Valuation / Exit Savings Lead: ${businessName}`;
  const adminHtml = `<html>
<body style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0a1628; padding: 20px; border-radius: 8px 8px 0 0;">
    <h2 style="color: white; margin: 0;">305business.llc</h2>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;">
    <h3 style="color: #1a4a7a;">📊 New Valuation / Seller Savings Request</h3>
    <p><strong>Business:</strong> ${esc(businessName)}</p>
    <p><strong>Requester:</strong> ${esc(contactName)} (${esc(contactEmail)})</p>
    ${contactPhone ? `<p><strong>Phone:</strong> ${esc(contactPhone)}</p>` : ''}
    <p><strong>Tier:</strong> ${esc(tier)}</p>
    ${askingPrice ? `<p><strong>Target Exit Price:</strong> ${esc(askingPrice)} (Est. Broker Fee Saved: ${esc(commissionSaved || '10%')})</p>` : ''}
    <p style="margin-top: 20px;">
      <a href="https://305business.llc/admin.html" style="background: #1a4a7a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">View in Admin →</a>
    </p>
  </div>
</body>
</html>`;

  const tasks = [
    sendResendEmail(ADMIN_EMAIL, adminSubject, adminHtml, undefined, contactEmail || undefined),
    sendTelegramAlert('New Seller Valuation / Commission-Savings Lead', [
      `🏢 Business: ${businessName}`,
      `👤 Owner: ${contactName}`,
      `✉️ Email: ${contactEmail || 'N/A'}`,
      contactPhone ? `📱 Phone: ${contactPhone}` : '',
      `📊 Tier: ${tier}`,
      askingPrice ? `💰 Exit Target: ${askingPrice} (Saves ${commissionSaved || '10%'})` : '',
    ]),
  ];

  if (contactEmail) {
    const confirmSubject = isEs
      ? `✅ Solicitud de valoración recibida — 305business.llc`
      : `✅ Valuation & $0-Commission Exit Summary — 305business.llc`;
    const confirmHtml = `<html>
<body style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0a1628; padding: 20px; border-radius: 8px 8px 0 0;">
    <h2 style="color: white; margin: 0;">305business.llc</h2>
    <p style="color: #23d9b0; margin: 5px 0 0 0;">${isEs ? '0% Comisión de Bróker · Miami, FL' : '$0 Broker Commission · Miami, FL'}</p>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;">
    <h3 style="color: #1a4a7a;">${isEs ? '✅ Solicitud de Valoración Recibida' : '✅ Valuation Request Received'}</h3>
    <p>${isEs ? 'Hola' : 'Hi'} ${esc(contactName)},</p>
    <p>${
      isEs
        ? `Recibimos su solicitud de valoración para <strong>${esc(businessName)}</strong> (${esc(tier)}). Nuestro equipo en Miami le responderá en menos de 24 horas.`
        : `We received your valuation request for <strong>${esc(businessName)}</strong> (${esc(tier)}). Our Miami team will review your numbers and follow up within 24 hours.`
    }</p>
    ${
      askingPrice && commissionSaved
        ? `<div style="background: #f0fdf4; border: 1px solid #86efac; padding: 14px 16px; border-radius: 6px; margin: 16px 0;">
            <strong style="color: #166534;">${isEs ? 'Ahorro Estimado vs. Bróker Tradicional:' : 'Estimated Savings vs. Traditional Broker:'} ${esc(commissionSaved)}</strong><br>
            <span style="font-size: 13px; color: #15803d;">${isEs ? 'Precio objetivo:' : 'Target exit:'} ${esc(askingPrice)} · 305business.llc: $0 ${isEs ? 'comisión' : 'commission'}</span>
          </div>`
        : ''
    }
    <p style="margin-top: 20px;">
      <a href="https://305business.llc/list-business.html" style="background: #1a4a7a; color: white; padding: 12px 20px; text-decoration: none; border-radius: 6px; display: inline-block; margin-right: 8px;">
        ${isEs ? 'Listar Mi Negocio ($0 Comisión) →' : 'List Direct ($0 Commission) →'}
      </a>
      <a href="https://www.aidynamic.pro/booking?service=free_ai_consultation" style="background: #0f766e; color: white; padding: 12px 20px; text-decoration: none; border-radius: 6px; display: inline-block;">
        ${isEs ? 'Agendar Llamada 15 Min →' : 'Book 15-Min Exit Call →'}
      </a>
    </p>
    ${reviewFooterHtml(data.lang)}
  </div>
</body>
</html>`;
    tasks.push(sendResendEmail(contactEmail, confirmSubject, confirmHtml));
  }

  const [emailRes, tgRes] = await Promise.all(tasks);
  return { emailRes, tgRes };
}

async function notifyVentureMatch(data) {
  const investorName = data.investor_name || data.name || 'Investor';
  const investorEmail = data.investor_email || data.email || '';
  const investorPhone = data.investor_phone || data.phone || '';
  const budgetLabel = data.budget_label || data.budget || 'Flexible';
  const paymentMode = data.payment_mode === 'buyout' ? '100% Outright Buyout' : '18-Mo Lease-to-Own (incl. maintenance)';
  const industry = data.industry || 'All Industries';
  const matches = Array.isArray(data.matches) ? data.matches.slice(0, 3) : [];
  const isEs = data.lang === 'es';

  const matchListHtml = matches.length
    ? `<ul style="padding-left: 18px; line-height: 1.6;">${matches
        .map(
          (m) =>
            `<li><strong><a href="https://305business.llc/ventures/${esc(m.slug)}.html" style="color:#1a4a7a;">${esc(m.name)}</a></strong> — ${fmtUsd(m.price)} ${isEs ? 'o' : 'or'} ${fmtUsd(m.monthly)}/mo × 18 (${esc(m.status || 'READY')})<br><span style="color:#64748b;font-size:13px;">${esc(m.tagline || '')}</span></li>`
        )
        .join('')}</ul>`
    : '<p>27 Turnkey Software & AI Businesses ($1,500–$18,500 or $105–$1,290/mo)</p>';

  const adminSubject = `🚀 Turnkey Venture Match Lead: ${investorName} (${budgetLabel})`;
  const adminHtml = `<html>
<body style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0a1628; padding: 20px; border-radius: 8px 8px 0 0;">
    <h2 style="color: white; margin: 0;">305business.llc · Venture Matcher</h2>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;">
    <h3 style="color: #1a4a7a;">🚀 New Turnkey Venture Buyer Match</h3>
    <p><strong>Investor:</strong> ${esc(investorName)} (${esc(investorEmail)})</p>
    ${investorPhone ? `<p><strong>Phone:</strong> ${esc(investorPhone)}</p>` : ''}
    <p><strong>Budget Tier:</strong> ${esc(budgetLabel)} · <strong>Terms:</strong> ${esc(paymentMode)}</p>
    <p><strong>Target Industry:</strong> ${esc(industry)}</p>
    <p><strong>Top 3 Matched Ventures:</strong></p>
    ${matchListHtml}
  </div>
</body>
</html>`;

  const tasks = [
    sendResendEmail(ADMIN_EMAIL, adminSubject, adminHtml, undefined, investorEmail || undefined),
    sendTelegramAlert('New Turnkey Venture Matcher Lead', [
      `👤 Investor: ${investorName}`,
      `✉️ Email: ${investorEmail || 'N/A'}`,
      investorPhone ? `📱 Phone: ${investorPhone}` : '',
      `💵 Budget: ${budgetLabel} (${paymentMode})`,
      `🏷️ Sector: ${industry}`,
      matches.length ? `🎯 Matches: ${matches.map((m) => m.name).join(', ')}` : '',
    ]),
  ];

  if (investorEmail) {
    const confirmSubject = isEs
      ? `🎯 Sus 3 Negocios Llave en Mano + NDA Mutual — 305business.llc`
      : `🎯 Your Top 3 Turnkey Venture Matches + Mutual NDA — 305business.llc`;
    const confirmHtml = `<html>
<body style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0a1628; padding: 20px; border-radius: 8px 8px 0 0;">
    <h2 style="color: white; margin: 0;">305business.llc</h2>
    <p style="color: #23d9b0; margin: 5px 0 0 0;">${isEs ? '27 Negocios Llave en Mano · 0% Comisión' : '27 Turnkey Businesses · $0 Broker Commission'}</p>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;">
    <h3 style="color: #1a4a7a;">${isEs ? '🎯 Sus Negocios Recomendados' : '🎯 Your Matched Turnkey Businesses'}</h3>
    <p>${isEs ? 'Hola' : 'Hi'} ${esc(investorName)},</p>
    <p>${
      isEs
        ? 'Aquí están sus 3 mejores opciones según su presupuesto y sector—listas para operar bajo su propia marca sin programar:'
        : 'Here are your top 3 ready-to-own software & AI businesses matched to your budget and target industry—deployed under your brand with zero coding required:'
    }</p>
    ${matchListHtml}
    <p style="margin-top: 20px;">
      <a href="https://305business.llc/legal-support.html#digital-nda" style="background: #1a4a7a; color: white; padding: 12px 20px; text-decoration: none; border-radius: 6px; display: inline-block; margin-right: 8px;">
        ${isEs ? 'Firmar NDA Mutual Online →' : 'Sign Mutual NDA Online →'}
      </a>
      <a href="https://www.aidynamic.pro/booking?service=free_ai_consultation" style="background: #0f766e; color: white; padding: 12px 20px; text-decoration: none; border-radius: 6px; display: inline-block;">
        ${isEs ? 'Agendar Llamada 15 Min →' : 'Book 15-Min Walkthrough →'}
      </a>
    </p>
    ${reviewFooterHtml(data.lang)}
  </div>
</body>
</html>`;
    tasks.push(sendResendEmail(investorEmail, confirmSubject, confirmHtml));
  }

  const [emailRes, tgRes] = await Promise.all(tasks);
  return { emailRes, tgRes };
}

async function notifyNewContact(data) {
  const name = data.name || 'Visitor';
  const email = data.email || '';
  const phone = data.phone || '';
  const subjectLine = data.subject || 'General inquiry';
  const message = data.message || '';

  const subject = `📩 Contact form: ${subjectLine}`;
  const html = `<html>
<body style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0a1628; padding: 20px; border-radius: 8px 8px 0 0;">
    <h2 style="color: white; margin: 0;">305business.llc</h2>
    <p style="color: #23d9b0; margin: 5px 0 0 0;">Contact Form Notification</p>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;">
    <h3 style="color: #1a4a7a;">📩 New Contact Message</h3>
    <p><strong>From:</strong> ${esc(name)} (${esc(email)})</p>
    ${phone ? `<p><strong>Phone:</strong> ${esc(phone)}</p>` : ''}
    <p><strong>Subject:</strong> ${esc(subjectLine)}</p>
    <p><strong>Message:</strong></p>
    <blockquote style="background: #f7fafc; padding: 15px; border-left: 3px solid #1a4a7a; margin: 0; white-space: pre-wrap;">${esc(message)}</blockquote>
    <p style="margin-top: 20px;">
      <a href="https://305business.llc/admin.html" style="background: #1a4a7a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">View in Admin →</a>
    </p>
  </div>
</body>
</html>`;

  const [emailRes, tgRes] = await Promise.all([
    sendResendEmail(ADMIN_EMAIL, subject, html, undefined, email || undefined),
    sendTelegramAlert('New Contact Form Submission', [
      `👤 Name: ${name}`,
      `✉️ Email: ${email || 'N/A'}`,
      phone ? `📱 Phone: ${phone}` : '',
      `📌 Topic: ${subjectLine}`,
      message ? `💬 Message: ${String(message).slice(0, 280)}` : '',
    ]),
  ]);
  return { emailRes, tgRes };
}

async function notifyNdaSigned(data) {
  const fullName = data.full_name || data.name || 'Buyer';
  const company = data.company || '';
  const email = data.email || '';
  const phone = data.phone || '';
  const listing = data.listing || data.listing_title || 'Confidential Business / Venture';
  const signature = data.signature || fullName;
  const certId = data.cert_id || data.certId || ('NDA-305-' + Date.now().toString(36).toUpperCase());

  const adminSubject = `✍️ Mutual NDA Signed (${certId}): ${fullName} — ${listing}`;
  const adminHtml = `<html>
<body style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0a1628; padding: 20px; border-radius: 8px 8px 0 0;">
    <h2 style="color: white; margin: 0;">305business.llc · Digital NDA</h2>
    <p style="color: #23d9b0; margin: 5px 0 0 0;">Certificate: ${esc(certId)}</p>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;">
    <h3 style="color: #1a4a7a;">✍️ Mutual NDA Executed Online</h3>
    <p><strong>Signer:</strong> ${esc(fullName)}${company ? ' (' + esc(company) + ')' : ''}</p>
    <p><strong>Email:</strong> ${esc(email || 'N/A')}</p>
    ${phone ? `<p><strong>Phone:</strong> ${esc(phone)}</p>` : ''}
    <p><strong>Target Asset:</strong> ${esc(listing)}</p>
    <p><strong>Electronic Signature:</strong> <code>${esc(signature)}</code></p>
    <p><strong>Certificate ID:</strong> <code>${esc(certId)}</code></p>
  </div>
</body>
</html>`;

  const tasks = [
    sendResendEmail(ADMIN_EMAIL, adminSubject, adminHtml, undefined, email || undefined),
    sendTelegramAlert('Mutual NDA Executed', [
      `✍️ Signer: ${fullName}${company ? ' · ' + company : ''}`,
      `✉️ Email: ${email || 'N/A'}`,
      phone ? `📱 Phone: ${phone}` : '',
      `🏢 Asset: ${listing}`,
      `🆔 Cert: ${certId}`,
    ]),
  ];

  if (email) {
    const receiptHtml = `<html>
<body style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0a1628; padding: 20px; border-radius: 8px 8px 0 0;">
    <h2 style="color: white; margin: 0;">305business.llc</h2>
    <p style="color: #23d9b0; margin: 5px 0 0 0;">Executed Mutual NDA Receipt · ${esc(certId)}</p>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;">
    <h3 style="color: #1a4a7a;">✅ Mutual NDA Confirmation</h3>
    <p>Hi ${esc(fullName)},</p>
    <p>Your electronic Mutual NDA for <strong>${esc(listing)}</strong> has been recorded under Certificate ID <strong>${esc(certId)}</strong>.</p>
    <p>Our team will coordinate confidential financial &amp; walkthrough access cleanly—with $0 buyer or broker commissions.</p>
    <p style="margin-top: 20px;">
      <a href="https://www.aidynamic.pro/booking?service=free_ai_consultation" style="background: #1a4a7a; color: white; padding: 12px 20px; text-decoration: none; border-radius: 6px; display: inline-block;">Book 15-Min Walkthrough →</a>
    </p>
    ${reviewFooterHtml(data.lang)}
  </div>
</body>
</html>`;
    tasks.push(sendResendEmail(email, `✅ Signed Mutual NDA Receipt (${certId}) — 305business.llc`, receiptHtml));
  }

  const [emailRes, tgRes] = await Promise.all(tasks);
  return { emailRes, tgRes };
}

async function notifyLoiSent(data) {
  const listing = data.listing_title || data.business_name || data.listing_id || 'Business Acquisition';
  const buyerName = data.buyer_name || data.name || 'Buyer';
  const buyerEmail = data.buyer_email || data.email || '';
  const amount = fmtUsd(data.amount);
  const terms = data.terms || 'Standard terms';

  const html = `<html>
<body style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: #0a1628; padding: 20px; border-radius: 8px 8px 0 0;">
    <h2 style="color: white; margin: 0;">305business.llc · Letter of Intent</h2>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 8px 8px;">
    <h3 style="color: #1a4a7a;">📄 New Letter of Intent (LOI)</h3>
    <p><strong>Asset:</strong> ${esc(listing)}</p>
    <p><strong>Offer Amount:</strong> ${esc(amount)}</p>
    <p><strong>Buyer:</strong> ${esc(buyerName)} (${esc(buyerEmail || 'N/A')})</p>
    <p><strong>Terms:</strong> ${esc(terms)}</p>
  </div>
</body>
</html>`;

  const [emailRes, tgRes] = await Promise.all([
    sendResendEmail(ADMIN_EMAIL, `📄 LOI Submitted (${amount}): ${listing}`, html, undefined, buyerEmail || undefined),
    sendTelegramAlert('New Letter of Intent (LOI)', [
      `🏢 Asset: ${listing}`,
      `💰 Offer: ${amount}`,
      `👤 Buyer: ${buyerName}`,
      `📋 Terms: ${String(terms).slice(0, 260)}`,
    ]),
  ]);
  return { emailRes, tgRes };
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  if (!RESEND_API_KEY && !TELEGRAM_BOT_TOKEN) {
    res.status(500).json({ error: 'Notification credentials not configured' });
    return;
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const { event_type, ...data } = body;

  const subHoneypot = String(data.website_url || data._hp || '').trim();
  const subEmail = String(data.email || data.buyer_email || data.seller_email || data.contact_email || data.investor_email || '').trim().toLowerCase();
  const subLocal = subEmail.split('@')[0] || '';
  const subPhone = String(data.phone || data.buyer_phone || data.seller_phone || data.contact_phone || '').replace(/\D/g, '');
  const subNanp = subPhone.length === 11 && subPhone.startsWith('1') ? subPhone.slice(1) : subPhone;
  const badNanp = /^(?:[01]\d\d|\d11|555|532)/.test(subNanp) || /^(\d)\1{9}$/.test(subNanp);
  if (subHoneypot || (subEmail && (subLocal.match(/\./g) || []).length >= 4) || (subNanp.length === 10 && badNanp)) {
    res.status(200).json({ success: true, filtered: true });
    return;
  }

  const handlers = {
    new_inquiry: notifyNewInquiry,
    new_listing: notifyNewListing,
    new_valuation: notifyNewValuation,
    venture_match: notifyVentureMatch,
    new_contact: notifyNewContact,
    nda_signed: notifyNdaSigned,
    loi_sent: notifyLoiSent,
  };

  const handler = handlers[event_type];
  if (!handler) {
    res.status(400).json({ error: `Unknown event type: ${event_type}` });
    return;
  }

  try {
    const out = await handler(data);
    res.status(200).json({
      success: true,
      email_sent: Boolean(out?.emailRes?.ok),
      telegram_sent: Boolean(out?.tgRes?.ok),
      google_review_url: GOOGLE_REVIEW_URL,
    });
  } catch (err) {
    console.error('Notification error:', err);
    res.status(500).json({ error: err.message });
  }
};
