const crypto = require('crypto');

const RESEND_API_KEY = (process.env.RESEND_API_KEY || '').trim();
const RESEND_FROM_EMAIL = (process.env.RESEND_FROM_EMAIL || 'hola@305business.llc').trim();
const RESEND_FROM_NAME = (process.env.RESEND_FROM_NAME || '305business.llc').trim();
const SIGNING_SECRET = (process.env.AUTH_SECRET || process.env.RESEND_API_KEY || '').trim();

const OTP_TTL_MS = 15 * 60 * 1000; // 15 minutes
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function b64urlEncode(input) {
  return Buffer.from(input).toString('base64url');
}

function b64urlDecode(str) {
  return Buffer.from(str, 'base64url').toString('utf8');
}

function signPayload(obj) {
  if (!SIGNING_SECRET) throw new Error('Server signing secret not configured');
  const data = b64urlEncode(JSON.stringify(obj));
  const sig = crypto.createHmac('sha256', SIGNING_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyPayload(token) {
  if (!SIGNING_SECRET || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SIGNING_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(b64urlDecode(data));
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) return null;
    return parsed;
  } catch (_) {
    return null;
  }
}

function hashOtp(email, code, nonce) {
  return crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(`${String(email).trim().toLowerCase()}:${String(code).trim()}:${nonce}`)
    .digest('hex');
}

async function sendAuthEmail(email, name, code, challenge, redirect) {
  if (!RESEND_API_KEY) throw new Error('RESEND_API_KEY not configured');
  const verifyParams = new URLSearchParams({
    email,
    code,
    challenge,
    ...(redirect ? { redirect } : {}),
  });
  const verifyUrl = `https://305business.llc/reset-password.html?${verifyParams.toString()}`;
  const html = `<html>
<body style="font-family: Inter, -apple-system, sans-serif; max-width: 560px; margin: 0 auto; padding: 20px; background: #f8fafc;">
  <div style="background: #0a1628; padding: 24px; border-radius: 10px 10px 0 0; text-align: center;">
    <h2 style="color: #ffffff; margin: 0;">305business.llc</h2>
    <p style="color: #23d9b0; margin: 6px 0 0 0; font-size: 13px;">Secure Passwordless Sign-In</p>
  </div>
  <div style="background: #ffffff; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 10px 10px;">
    <p style="margin-top: 0; color: #0f172a;">Hi${name ? ' ' + esc(name) : ''},</p>
    <p style="color: #475569; font-size: 14px; line-height: 1.6;">Use the 6-digit verification code below or click the button to sign in to 305business.llc (valid for 15 minutes):</p>
    <div style="margin: 22px 0; padding: 18px; background: #0a1628; border-radius: 8px; text-align: center;">
      <span style="font-family: monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #23d9b0;">${esc(code)}</span>
    </div>
    <p style="text-align: center; margin: 24px 0;">
      <a href="${esc(verifyUrl)}" style="background: #23d9b0; color: #050249; padding: 13px 26px; border-radius: 8px; text-decoration: none; font-weight: 700; display: inline-block;">Verify &amp; Sign In Now →</a>
    </p>
    <p style="color: #94a3b8; font-size: 12px; margin-bottom: 0;">If you didn't request this login email, you can safely ignore it.</p>
  </div>
</body>
</html>`;

  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: `${RESEND_FROM_NAME} <${RESEND_FROM_EMAIL}>`,
      to: [email],
      reply_to: 'hola@305business.llc',
      subject: `Your 305business.llc login code: ${code}`,
      html,
      text: `Your 305business.llc verification code is: ${code}\nOr click to sign in: ${verifyUrl}\n(Valid for 15 minutes)`,
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Email delivery error (${resp.status})${errText ? ': ' + errText.slice(0, 120) : ''}`);
  }
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (!SIGNING_SECRET) {
    res.status(500).json({ error: 'Authentication service credentials not configured' });
    return;
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const action = String(req.query?.action || body.action || '').trim();

  try {
    // ── GET /api/auth?action=me ──
    if (req.method === 'GET' && action === 'me') {
      const authHdr = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
      const token = String(req.query?.token || authHdr || '').trim();
      const payload = verifyPayload(token);
      if (!payload || payload.typ !== 'session') {
        res.status(401).json({ error: 'Invalid or expired session' });
        return;
      }
      res.status(200).json({
        email: payload.email,
        name: payload.name || '',
        full_name: payload.name || '',
        phone: payload.phone || '',
        role: payload.role || 'seller',
      });
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }

    // ── POST action=send_code ──
    if (action === 'send_code') {
      const email = String(body.email || '').trim().toLowerCase();
      const name = String(body.name || '').trim().slice(0, 80);
      const role = String(body.role || 'seller').trim().slice(0, 24);
      const redirect = String(body.redirect || '').trim().slice(0, 120);
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ error: 'Please enter a valid email address' });
        return;
      }

      const code = String(crypto.randomInt(100000, 999999));
      const nonce = crypto.randomBytes(12).toString('hex');
      const challenge = signPayload({
        typ: 'otp',
        email,
        name,
        role,
        nonce,
        codeHash: hashOtp(email, code, nonce),
        exp: Date.now() + OTP_TTL_MS,
      });

      await sendAuthEmail(email, name, code, challenge, redirect);
      res.status(200).json({ ok: true, challenge, expires_in_seconds: OTP_TTL_MS / 1000 });
      return;
    }

    // ── POST action=verify ──
    if (action === 'verify') {
      const email = String(body.email || '').trim().toLowerCase();
      const code = String(body.code || '').replace(/\s+/g, '').trim();
      const challenge = String(body.challenge || '').trim();
      const ch = verifyPayload(challenge);
      if (!ch || ch.typ !== 'otp' || ch.email !== email) {
        res.status(400).json({ error: 'Verification challenge expired or invalid. Please request a new code.' });
        return;
      }

      const expectedHash = hashOtp(email, code, ch.nonce);
      const gotBuf = Buffer.from(expectedHash, 'hex');
      const expBuf = Buffer.from(String(ch.codeHash || ''), 'hex');
      if (gotBuf.length !== expBuf.length || !crypto.timingSafeEqual(gotBuf, expBuf)) {
        res.status(400).json({ error: 'Invalid 6-digit code. Please check your email and try again.' });
        return;
      }

      const user = {
        email,
        name: ch.name || '',
        full_name: ch.name || '',
        phone: '',
        role: ch.role || 'seller',
      };
      const token = signPayload({
        typ: 'session',
        ...user,
        exp: Date.now() + SESSION_TTL_MS,
      });

      res.status(200).json({ ok: true, token, user });
      return;
    }

    // ── POST action=profile ──
    if (action === 'profile') {
      const payload = verifyPayload(String(body.token || '').trim());
      if (!payload || payload.typ !== 'session') {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }
      const user = {
        email: payload.email,
        name: body.name !== undefined ? String(body.name || '').trim().slice(0, 80) : (payload.name || ''),
        full_name: body.name !== undefined ? String(body.name || '').trim().slice(0, 80) : (payload.name || ''),
        phone: body.phone !== undefined ? String(body.phone || '').trim().slice(0, 30) : (payload.phone || ''),
        role: body.role !== undefined ? String(body.role || 'seller').trim().slice(0, 24) : (payload.role || 'seller'),
      };
      const token = signPayload({
        typ: 'session',
        ...user,
        exp: Date.now() + SESSION_TTL_MS,
      });
      res.status(200).json({ ok: true, user, token });
      return;
    }

    // ── POST action=logout ──
    if (action === 'logout') {
      res.status(200).json({ ok: true });
      return;
    }

    res.status(400).json({ error: `Unknown auth action: ${action}` });
  } catch (err) {
    console.error('Auth error:', err);
    res.status(500).json({ error: err.message || 'Authentication request failed' });
  }
};
