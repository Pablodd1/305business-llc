# Unified Marketing Stack, Namecheap DNS & Links (`305business.llc`)

## 1. Domain & DNS (Namecheap -> Resend)
All portfolio domains live in **Namecheap**. Never run cold outbound from primary `305business.llc`; use a secondary Namecheap domain (e.g., `305ventures.co` / `try305business.com`) with Resend SPF/DKIM/DMARC records in **Namecheap Advanced DNS** (`Host=send` MX & SPF, `<selector>._domainkey` DKIM, `_dmarc` TXT): https://resend.com/docs/dashboard/domains/namecheap

## 2. `$0/mo` Free Local + Cloud Stack
- **Antigravity + Node.js + Python + `ffmpeg 8.1.2`** (local PC)
- **Ollama Local LLM (`localhost:11434`):** Run `ollama pull qwen2.5:3b` (fast 4GB RTX 3050 VRAM) or `qwen2.5:7b` for `$0` bilingual EN/ES investor & seller outreach personalization.
- **Free Lead Harvester:** `node scripts/harvest-305business-leads.mjs` (CMS NPI v2.1 + OpenStreetMap Nominatim).
- **Resend Free (`3,000 emails/mo`):** Already active in `api/notify.js` & `email_server.py` (`RESEND_API_KEY` set in Vercel Production).
- **Telegram Alerts (`@BotFather`):** `$0/mo` instant founder mobile notifications -> https://t.me/BotFather
- **Google Business Profile & Search Console:** `$0` local Miami SEO & reviews -> https://business.google.com/ & https://search.google.com/search-console
- **Buffer Free (`3 channels`) / Content360:** Automated IG/FB/LinkedIn/GBP publishing -> https://publish.buffer.com/

## 3. Optional Paid Upgrades
- **Namecheap Secondary Domain:** `~$10–$14/yr` — https://www.namecheap.com/domains/registration/
- **Reply Inbox (Zoho Mail Lite `~$1/mo` / Google Workspace `~$7/mo`)** — https://www.zoho.com/mail/zohomail-pricing.html
- **Twilio (305/786 SMS + WhatsApp):** `$1.15/mo` + A2P 10DLC — https://console.twilio.com/
- **Stripe Payment Links:** `2.9% + $0.30` per paid listing / venture deposit — https://dashboard.stripe.com/
