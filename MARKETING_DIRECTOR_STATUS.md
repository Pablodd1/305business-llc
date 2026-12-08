# 305business.llc — Marketing Director Launch & Advertising Readiness

**Last Audited:** 2026-12-08  
**Repo:** `C:\Users\jasme\projects\305business-llc` (`master`)  
**Live Domains:** `https://305business.llc/` (EN), `https://305business.llc/es.html` (ES), `https://305business.llc/valuation.html`, `https://305business.llc/list-business.html`, Vercel Notification API (`305business-api`)

---

## 1. Mission, Target Population & Offer

- **Mission:** Enable Miami & South Florida business owners and investors to buy, sell, or launch vetted turnkey businesses and digital ventures with **0% broker commissions**, bilingual transparency (`EN` / `ES`), and direct AI-assisted matching (strictly retaining non-brokerage disclosure).
- **Target Population:**
  1. **South Florida SMB Owners / Sellers** wanting to exit or value a business while saving 8%–12% traditional broker commissions (`$200k–$2M` asking range).
  2. **Cash Buyers, Serial Founders & Hispanic/Bilingual Entrepreneurs** looking for acquired SMBs or turnkey ventures via the 26-venture portfolio & interactive matcher.
  3. **Venture / SMB Buyers Needing Operational AI** — routed smoothly into ecosystem partners **AI Dynamic Pro** (`aidynamic.pro`), **MBMB** (`medicalbillingmb.com`), and **HotelRateIntel** (`hotelrateintel.com`).
- **Monetization & Client-to-Cash / Demo / Contact Funnel:**
  - **Free Listing (`list-business.html`):** Direct Supabase capture + instant seller email/Telegram alert.
  - **Featured Listing Upgrade (`$99`):** Priority placement selection inside Step 4 of `list-business.html`.
  - **Business Valuation (`valuation.html`):** Tiered valuation intake (`$199+`) + free initial calculator estimate on `/` and `/es.html`.
  - **Bilingual Commission-Savings Calculator & Venture Matcher (`js/growth-tools.js`):** Interactive commission savings + venture matcher posting to `api/notify.js` and routing directly to venture scorecards or `/booking` on AI Dynamic Pro.

---

## 2. Verified Department Status

| Area | Status | Verified Details |
| :--- | :---: | :--- |
| **Websites (EN / ES / Forms)** | READY | `index.html`, `es.html`, `valuation.html`, `list-business.html`, and `/ventures/` live with self-referencing canonicals, bidirectional `hreflang`, non-brokerage disclaimer, and ecosystem bridges. |
| **Ad Tracking & Analytics** | READY | GA4 `G-WTHCPMC25C` loaded; confirmed-success `generate_lead` conversion events wired on Contact (`index.html`, `es.html`), Exit Calculator & Venture Matcher (`js/growth-tools.js`), Valuation (`valuation.html`), and List Business (`list-business.html`) with optional `window.fbq` guard. |
| **Notification API (`api/notify.js`)** | PARTIAL | Resend email + Telegram alert + Google Review loop code implemented; Vercel env has `RESEND_API_KEY`, `DEEPSEEK_API_KEY`, `ADMIN_EMAIL`, `BREVO_*`, but is **missing** `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `GOOGLE_REVIEW_URL`, `BUFFER_API_TOKEN`. |
| **DNS & Email Deliverability** | BLOCKED FOR RESEND | `305business.llc` currently only has Namecheap `eforward*.registrar-servers.com` MX. **Missing** Resend `send.305business.llc` MX/SPF, `resend._domainkey` DKIM, and `_dmarc`. |
| **Outbound Lead Engine** | READY LOCALLY | **132 Miami leads** harvested; `scripts/personalize-305business-outreach.mjs` & `scripts/send-305business-outreach.mjs` ready with local **Ollama `qwen2.5:3b`** verified installed on PC. |
| **Social Automation** | PENDING CHANNEL | No dedicated 305business social channel connected in Buffer (`shadowjas@gmail.com`) yet. |

---

## 3. Remaining User-Only Actions (Required Before High-Volume Outbound / Paid Ads)

1. **Namecheap Advanced DNS (`305business.llc`)** — Add the Resend `send` MX/TXT (SPF), `resend._domainkey` TXT (DKIM), and `_dmarc` TXT record:
   - https://ap.www.namecheap.com/domains/domaincontrolpanel/305business.llc/advancedns
   - https://resend.com/domains
2. **Vercel Env Vars (`305business-api`)** — Add `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `GOOGLE_REVIEW_URL`, and `BUFFER_API_TOKEN`:
   - https://vercel.com/pablos-projects-0f79dff2/305business-api/settings/environment-variables
3. **Optional Meta Pixel ID** — If running Meta Lead Ads to `305business.llc`, add the verified Pixel snippet in `<head>` (form `fbq('track', 'Lead')` hooks are already wired):
   - https://business.facebook.com/events_manager2/
4. **Buffer Social Channel** — Connect an Instagram/LinkedIn/GBP profile for 305business when ready:
   - https://publish.buffer.com/channels
