# 305business.llc — Agent Rules & Growth Handoff

- **Independent Execution Spec:** Read [MARKETING_EXECUTION_SPEC.md](MARKETING_EXECUTION_SPEC.md) first in any standalone `305business-llc` chat.
- **Unified Free vs. Paid Stack & Namecheap DNS:** Read [UNIFIED_MARKETING_STACK.md](UNIFIED_MARKETING_STACK.md).
- **Hosting & Bilingual Integrity:**
  - Static site deployed from `master` (GitHub Pages via `CNAME` `305business.llc` + serverless `/api/notify.js` on Vercel `305business-llc`).
  - Keep strict bilingual parity between [index.html](index.html) (`canonical: https://305business.llc/`) and [es.html](es.html) (`canonical: https://305business.llc/es.html`), with bidirectional `hreflang`.
- **Cross-Ecosystem:** Linked with **AI Dynamic Pro** (`https://www.aidynamic.pro`), **Medical Billing Miami Beach** (`https://medicalbillingmb.com`), and **HotelRateIntel** (`https://hotelrateintel.com`).
- **Interactive Growth Suite:** `js/growth-tools.js` renders `#deal-calculator` (Seller Commission-Savings Calculator + 26-Venture Matcher) and `#google-review-bar` on `index.html` and `es.html`, relaying leads to Vercel `/api/notify` (Resend + Telegram) with RFC 8058 `/api/unsubscribe`.
- **Lead Harvesting & `$0` Ollama Outbound:**
  1. `node scripts/harvest-305business-leads.mjs`
  2. `node scripts/enrich-305business-leads.mjs`
  3. `node scripts/personalize-305business-outreach.mjs` (`qwen2.5:3b` on `localhost:11434`)
  4. `node scripts/send-305business-outreach.mjs` (dry-run default; blocks primary `@305business.llc` domain)
- **Hand-Drawn Animated Social Ads:** Source renderer `scripts/render-hand-drawn-ads.mjs` -> exports `1080×1350` (`4:5`) animated `.mp4` Reels + `.png` feed posts and captions in `marketing/hand-drawn-ads/` (`README.md` + `index.html` preview).
- **Compliance Notice:** Always preserve the platform-only non-brokerage disclaimer (`$0` commissions, `$0` finder's fee, direct buyer-seller transactions).
