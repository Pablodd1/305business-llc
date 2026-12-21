/**
 * 305business.llc — Authentication Module (v3 — Stateless Vercel /api/auth)
 * Passwordless 6-digit email code + 1-click verification link backed by Resend.
 */

const AUTH_API_URL = (typeof window !== 'undefined' && window.AUTH_API_URL) || 'https://305business-llc.vercel.app/api/auth';

class AuthManager {
  constructor() {
    this.user = null;
    this.session = null; // { token, user }
    this._initialized = false;
  }

  async _api(queryOrBody, method = 'POST') {
    const url = method === 'GET' ? `${AUTH_API_URL}${queryOrBody}` : AUTH_API_URL;
    const r = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      ...(method === 'POST' ? { body: JSON.stringify(queryOrBody) } : {})
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      throw new Error(data.error || `HTTP ${r.status}`);
    }
    return data;
  }

  // ── Initialize ──
  async init() {
    const saved = localStorage.getItem('sb-session');
    if (saved) {
      try {
        this.session = JSON.parse(saved);
        if (this.session && this.session.token) {
          const me = await this._api(`?action=me&token=${encodeURIComponent(this.session.token)}`, 'GET');
          this.user = me;
        } else {
          this.clearSession();
        }
      } catch (e) {
        this.clearSession();
      }
    }
    this._initialized = true;
    document.dispatchEvent(new CustomEvent('auth:ready', { detail: { user: this.user } }));
    return this.user;
  }

  // ── Send 6-digit code + 1-click verification link ──
  async sendMagicLink(email, meta = {}) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const data = await this._api({
      action: 'send_code',
      email: normalizedEmail,
      name: meta.name || undefined,
      role: meta.role || undefined,
      redirect: meta.redirect || undefined
    });
    if (data.challenge) {
      try {
        sessionStorage.setItem(`auth_challenge_${normalizedEmail}`, data.challenge);
      } catch (_) {}
    }
    return {
      success: true,
      challenge: data.challenge,
      message: 'Verification code and sign-in link sent — check your email.'
    };
  }

  // ── Verify 6-digit code (with signed challenge token) ──
  async verifyOTP(email, code, challengeOverride) {
    const normalizedEmail = String(email || '').trim().toLowerCase();
    let challenge = challengeOverride || '';
    if (!challenge) {
      try {
        challenge = sessionStorage.getItem(`auth_challenge_${normalizedEmail}`) || '';
      } catch (_) {}
    }
    const data = await this._api({
      action: 'verify',
      email: normalizedEmail,
      code: String(code || '').trim(),
      challenge
    });
    try { sessionStorage.removeItem(`auth_challenge_${normalizedEmail}`); } catch (_) {}

    this.session = { token: data.token, user: data.user };
    this.user = data.user;
    localStorage.setItem('sb-session', JSON.stringify(this.session));

    // Apply profile captured during signup (name/phone/role)
    const pending = localStorage.getItem('pendingProfile');
    if (pending) {
      try {
        const p = JSON.parse(pending);
        await this.updateProfile({ name: p.full_name, phone: p.phone, role: p.role });
        localStorage.removeItem('pendingProfile');
      } catch (e) { /* non-fatal */ }
    }
    return this.user;
  }

  // ── Set Session (compat) ──
  setSession(sessionData) {
    this.session = { token: sessionData.token || sessionData.access_token, user: sessionData.user };
    this.user = sessionData.user;
    localStorage.setItem('sb-session', JSON.stringify(this.session));
  }

  // ── Refresh user ──
  async refreshUser() {
    if (!this.session || !this.session.token) return null;
    try {
      this.user = await this._api(`?action=me&token=${encodeURIComponent(this.session.token)}`, 'GET');
      this.session.user = this.user;
      localStorage.setItem('sb-session', JSON.stringify(this.session));
      return this.user;
    } catch (e) {
      this.clearSession();
      return null;
    }
  }

  // ── Profile (signed user claims) ──
  async ensureProfile() { /* handled statelessly in signed session token */ }

  async getProfile() {
    return this.user;
  }

  async updateProfile(updates = {}) {
    if (!this.session || !this.session.token) throw new Error('Not authenticated');
    const data = await this._api({
      action: 'profile',
      token: this.session.token,
      ...updates
    });
    this.user = data.user;
    this.session = { token: data.token || this.session.token, user: data.user };
    localStorage.setItem('sb-session', JSON.stringify(this.session));
    return true;
  }

  // ── Status helpers ──
  isAuthenticated() {
    return !!this.user && !!this.session;
  }

  getUser() { return this.user; }
  getEmail() { return this.user?.email || null; }
  getHeaders() { return { 'Content-Type': 'application/json' }; }

  // ── Logout ──
  async logout() {
    this.clearSession();
    window.location.href = '/';
  }

  clearSession() {
    this.user = null;
    this.session = null;
    localStorage.removeItem('sb-session');
  }

  requireAuth(redirectUrl = '/login.html') {
    if (!this.isAuthenticated()) {
      window.location.href = redirectUrl;
      return false;
    }
    return true;
  }

  // ── Navigation UI ──
  updateNav() {
    const navAuth = document.getElementById('nav-auth');
    if (!navAuth) return;

    if (this.isAuthenticated()) {
      const label = this.user.name || this.user.email?.split('@')[0] || 'Usuario';
      navAuth.innerHTML = `
        <div class="relative group">
          <button class="flex items-center gap-2 text-white/80 hover:text-white transition">
            <div class="w-8 h-8 rounded-full bg-[#23d9b0] flex items-center justify-center text-[#050249] font-bold text-sm">
              ${label.charAt(0).toUpperCase()}
            </div>
            <span class="hidden md:inline text-sm">${label}</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
          </button>
          <div class="absolute right-0 mt-2 w-48 bg-[#0a0a1a] border border-white/10 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
            <a href="/dashboard.html" class="block px-4 py-2 text-sm text-white/80 hover:text-white hover:bg-white/5">Dashboard</a>
            <a href="/list-business.html" class="block px-4 py-2 text-sm text-white/80 hover:text-white hover:bg-white/5">List Business</a>
            <div class="border-t border-white/10"></div>
            <button onclick="auth.logout()" class="w-full text-left px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-white/5">Logout</button>
          </div>
        </div>
      `;
    } else {
      navAuth.innerHTML = `
        <a href="/login.html" class="text-white/80 hover:text-white transition text-sm font-medium">Log In</a>
        <a href="/signup.html" class="bg-[#23d9b0] text-[#050249] px-4 py-2 rounded-lg text-sm font-bold hover:bg-[#1bc9a0] transition">Get Started</a>
      `;
    }
  }
}

// ── Global Instance ──
const auth = new AuthManager();

document.addEventListener('DOMContentLoaded', async () => {
  await auth.init();
  auth.updateNav();
});

window.auth = auth;
export { AuthManager, auth };
