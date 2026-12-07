# 305business.llc — Agent Rules & Growth Handoff

- **Independent Execution Spec:** Read [MARKETING_EXECUTION_SPEC.md](MARKETING_EXECUTION_SPEC.md) first in any standalone `305business-llc` chat.
- **Unified Free vs. Paid Stack & Namecheap DNS:** Read [UNIFIED_MARKETING_STACK.md](UNIFIED_MARKETING_STACK.md).
- **Hosting & Bilingual Integrity:**
  - Static site deployed from `master` (GitHub Pages via `CNAME` `305business.llc` + serverless `/api/notify.js` on Vercel `305business-llc`).
  - Keep strict bilingual parity between [index.html](index.html) (`canonical: https://305business.llc/`) and [es.html](es.html) (`canonical: https://305business.llc/es.html`), with bidirectional `hreflang`.
- **Cross-Ecosystem:** Linked with **AI Dynamic Pro** (`https://www.aidynamic.pro`), **Medical Billing Miami Beach** (`https://medicalbillingmb.com`), and **HotelRateIntel** (`https://hotelrateintel.com`).
- **Lead Harvesting (`$0`):** Run `node scripts/harvest-305business-leads.mjs` (saves to gitignored `data/leads/`).
- **Compliance Notice:** Always preserve the platform-only non-brokerage disclaimer (`$0` commissions, `$0` finder's fee, direct buyer-seller transactions).
