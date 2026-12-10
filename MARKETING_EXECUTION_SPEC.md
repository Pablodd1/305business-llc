# 305business.llc — Independent Marketing & Client Acquisition Execution Spec

> **Handoff Context:** Created so a dedicated agent chat inside `C:\Users\jasme\projects\305business-llc` can execute independently with zero lost context from the cross-portfolio marketing strategy session.

---

## 1. Verified Baseline (Already Built & Live on `https://305business.llc`)

* **Bilingual Static + Serverless Architecture:**
  * English root ([index.html](file:///C:/Users/jasme/projects/305business-llc/index.html)), Spanish root ([es.html](file:///C:/Users/jasme/projects/305business-llc/es.html)), Venture Studio catalog ([ventures/](file:///C:/Users/jasme/projects/305business-llc/ventures/)), [valuation.html](file:///C:/Users/jasme/projects/305business-llc/valuation.html), [list-business.html](file:///C:/Users/jasme/projects/305business-llc/list-business.html), [pitch-decks.html](file:///C:/Users/jasme/projects/305business-llc/pitch-decks.html), [financial-forecasting.html](file:///C:/Users/jasme/projects/305business-llc/financial-forecasting.html), [legal-support.html](file:///C:/Users/jasme/projects/305business-llc/legal-support.html), [broker-portal.html](file:///C:/Users/jasme/projects/305business-llc/broker-portal.html), [how-it-works.html](file:///C:/Users/jasme/projects/305business-llc/how-it-works.html) (`PendulumHero`), [llms.txt](file:///C:/Users/jasme/projects/305business-llc/llms.txt), `robots.txt`, `sitemap.xml`.
  * Notification & email relay (`api/notify.js`, `email_server.py`) migrated to **Resend**.
* **4-Company Ecosystem Links (Now Complete):**
  * `index.html`, `es.html`, and `llms.txt` link across **AI Dynamic Pro** (`https://www.aidynamic.pro`), **Medical Billing Miami Beach** (`https://medicalbillingmb.com`), **HotelRateIntel** (`https://hotelrateintel.com`), and **PocketScribe** (`https://pocketscribe.online`).
* **Vercel Env Vars Verified Present (`prj_eg229iB0Un0EAzUD6kJ6LWL6yp6X`):** `RESEND_API_KEY`, `DEEPSEEK_API_KEY`, `ADMIN_EMAIL`, `BREVO_SENDER_EMAIL`, `BREVO_API_KEY`.
* **Missing / Needed From User:** `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` (copy from `ai-dynamics-v2` Vercel), `BUFFER_API_TOKEN` / `CONTENT360_API_KEY` for `@305business` IG/FB/LinkedIn, verified **Google Business Profile Review URL** for 305business.llc, and a Namecheap secondary cold-outreach domain (e.g., `try305business.com`).
* **Free Lead Harvester (`$0`):** [scripts/harvest-305business-leads.mjs](file:///C:/Users/jasme/projects/305business-llc/scripts/harvest-305business-leads.mjs) pulls South Florida practice owners (CMS NPI v2.1) + Miami brokerages, restaurants, and CPAs (OpenStreetMap Nominatim) into gitignored `data/leads/`.

---

## 2. Target Populations, Psychology & Core Offers

1. **Persona A — Capital Investors & First-Time Founders (`26` Turnkey Software/AI Ventures):**
   * **Psychology:** Speed-to-Ownership + Capital Efficiency ("Acquire 100% of a production software/AI business for `$1,500–$18,500` or `$105–$1,290/mo` lease-to-own—zero coding, zero 12-month agency burn").
   * **Cross-Sell Bridge:** Investors who want custom modifications or staff training flow naturally into **AI Dynamic Pro** (`$99` Audit / `$497` Bootcamp); clinic buyers see **MBMB**; hospitality investors see **HotelRateIntel**.
2. **Persona B — South Florida Business Sellers & Direct Buyers (`$0` Commission Marketplace):**
   * **Psychology:** Loss Aversion against traditional 10–12% broker commissions ("Keep 100% of your exit proceeds—`$0` broker commission, `$0` finder's fee, direct buyer-seller deals").
   * **Lead Magnets:** Free Business Valuation (`/valuation.html`), Mutual NDA Generator (`/legal-support.html`), and Financial Forecast (`/financial-forecasting.html`).

---

## 3. Brainstormed Features & Next Execution Specs (Build in This Repo)

### Spec 1: Instant "Exit Commission Savings Calculator" + "Match Me to a Turnkey Venture" Quiz
* Add an interactive two-mode widget on `index.html` and `es.html`:
  * **For Sellers:** Enter asking price -> instantly shows `$15,000–$120,000` saved vs. a 10% traditional broker -> 1-click **"Get Free Valuation & List Direct"** (`/valuation.html` / `/list-business.html`).
  * **For Investors:** Pick budget (`<$3K`, `$3K–$10K`, `$10K–$18.5K` or monthly lease-to-own) + industry (`Healthcare`, `Hospitality`, `Real Estate`, `AI Services`) -> recommends top 3 ventures from `/ventures/data.js` and opens a 1-click NDA / Discovery Call form -> sends Resend + Telegram alert.

### Spec 2: Wire Telegram Instant Alerts Into `api/notify.js` & Add Google Review Loop
* Update `api/notify.js` to also fire a Telegram alert (`TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`) whenever a seller requests a valuation, submits a listing, or requests an investor deck.
* Add 305business's verified **Google Review URL** to `index.html`, `es.html`, and post-submission confirmation messages.

### Spec 3: Local Ollama `$0` Outbound Engine for Miami Exit-Ready Owners, CPAs & Brokers
* Expand `scripts/harvest-305business-leads.mjs` with **Florida Sunbiz** / CPA / M&A advisor lists + website email extraction + DNS MX check.
* Add a local **Ollama (`qwen2.5:3b` / `qwen2.5:7b`)** personalizer script to send bilingual (EN/ES) peer emails from a Namecheap secondary domain (`try305business.com`) via Resend (`$0` commission listing hook for sellers + `26` turnkey ventures deck for local investors/CPAs).

### Spec 4: Bilingual Social Automation (`@305business` IG / FB / LinkedIn / GBP)
* Schedule 1 EN + 1 ES weekly post via **Buffer** or **Content360** showcasing (1) featured turnkey venture of the week from `/ventures/` and (2) `$0` broker commission seller math in Miami.
* **Saved Hand-Drawn Creative Kit (Ready to Post When Launching):** [marketing/hand-drawn-ads/](file:///C:/Users/jasme/projects/305business-llc/marketing/hand-drawn-ads/README.md) (`4` `1080×1350` animated `.mp4` Reels + `.png` stills + captions, rendered locally by [scripts/render-hand-drawn-ads.mjs](file:///C:/Users/jasme/projects/305business-llc/scripts/render-hand-drawn-ads.mjs)).

---

## 4. Exact Prompt for Jasmel to Use Inside This Repo's Independent Chat

> *"Read `AGENTS.md`, `UNIFIED_MARKETING_STACK.md`, and `MARKETING_EXECUTION_SPEC.md`. Let's add my Telegram keys and Google Review URL, build the Seller Commission-Savings Calculator & Turnkey Venture Matcher on `index.html` + `es.html`, expand our free Miami seller/CPA/investor harvester + Ollama outbound script for a secondary Namecheap domain, and deploy live."*
