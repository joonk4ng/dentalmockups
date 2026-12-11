# Project Reminders & Roadmap — Sunrise Dental

> **Status:** Phase 1 (Host-Agnostic Sveltia CMS, `data/*.json`, safe `textContent` hydration, and `#contact-form` spam guards) is implemented; connect the OAuth Worker & external form endpoint whenever ready.

---

## 1. CMS & Staff System (Phase 1 Implemented — Host-Agnostic)

### A. Staff Options
- [x] Structured staff profiles live in `data/team.json` (Lead Dentist + Shannon RDH, Edna EFDA, Kim, Christina) with photo, role, bio, display order, and active/hidden toggle rendered safely on `about.html`.

### B. Secure No-Code Editing System for Dad (Sveltia CMS — Host-Agnostic)
- **Goal:** Let Dad add/edit/remove specific content (Clinic Hours & Announcement Banner, Doctor Bio & Staff, Office Pictures, Testimonials, Smile Gallery cases, FAQs) without touching HTML/CSS/JS, while keeping the live website 100% static and portable across any static host (Vercel today, Cloudflare Pages / Netlify / GitHub Pages later).
- **Implemented Files:**
  1. `data/*.json` (`clinic.json`, `team.json`, `office-photos.json`, `testimonials.json`, `faqs.json`, `gallery.json`).
  2. Safe `textContent`-only hydration in `app.js` (strict `.jpg`/`.png`/`.webp` path validation, zero `innerHTML`, static HTML fallback intact).
  3. `/admin/index.html` + `/admin/config.yml` (Sveltia CMS targeting `joonk4ng/dentalmockups`, image uploads restricted to `assets/uploads/` with automatic `.webp` optimization).
  4. `.github/CODEOWNERS` locking `*.html`, `style.css`, `app.js`, and `admin/` to `@joonk4ng`.
- **One-Time External Setup (Host-Independent, $0):**
  - Deploy `https://github.com/sveltia/sveltia-cms-auth` to Cloudflare Workers (Free tier), register a GitHub OAuth App pointing to `https://<worker>.workers.dev/callback`, set `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, and `ALLOWED_DOMAINS=dentalmockups.vercel.app`, and uncomment `base_url` in `admin/config.yml`. (Or sign in with a GitHub PAT for immediate testing.)

---

## 2. Verified Clinic Info (Updated Across All Pages)
- **Hours:** Tuesday – Friday, 8:00 AM – 5:00 PM
- **Phone:** `(458) 201-8471` (`tel:4582018471`)
- **Address:** `2550 Willakenzie Rd #3, Eugene, OR 97401`
- **Service Area:** Patients throughout **Oregon and Southern Washington**
- **Contact Handling:** Simple contact form (`contact.html#contact-form`) with **no** live scheduler or online patient database.

---

## 3. Content & Setup Still to Fill In
- [x] **Doctor Bio (`index.html`, `about.html`):** Dr. Jiyung Kang, DMD bio added (Western University of Health Sciences, U.S. Army Combat Medic / Iraq tour, family & Ducks).
- [ ] **Doctor & Staff Photos (`index.html`, `about.html`):** Added team portraits and roles for **Shannon (RDH)**, **Edna (EFDA)**, **Kim (Office Manager)**, and **Christina (Receptionist)**; still add Dr. Kang's 3 photos (Professional, Woodworking, Military) and optional personal team bios.
- [ ] **Dedicated Procedure Subpages:** [dental-implants.html](dental-implants.html) and [root-canals.html](root-canals.html) are live; split out the remaining 8 procedures from `services.html` (`general-dentistry.html`, etc.) as Dr. Kang's copy is shared.
- [ ] **Smile Gallery (`smile-gallery.html`):** Before & After photos and real case summaries.
- [x] **Office Pictures (`index.html`, `about.html`):** Added entrance, two treatment suites, consultation hub, and clinical corridor photos.
- [ ] **Clinic Email & Domain:** Email confirmed (`myeugenedentist@gmail.com`); confirm final custom domain.
- [ ] **Contact Form Delivery (Host-Agnostic):** Client-side honeypot, `>= 3s` min fill-time check, and input/length validation are live in `contact.html` + `app.js`. Paste your Formspree, Web3Forms, or standalone Cloudflare Worker + Resend URL into `data/clinic.json` (`contactFormEndpoint`) via `/admin` whenever ready to receive live emails at `myeugenedentist@gmail.com`.

---

## 4. SEO Plan: Google Search & AI Models (GEO / AEO)

### A. Google Search & Google Maps (Local SEO)
1. **Google Business Profile (GBP) — #1 Local Driver:**
   - Match **NAP** (Name, Address, Phone) and **Hours** character-for-character with the site:
     - `2550 Willakenzie Rd #3, Eugene, OR 97401`
     - `(458) 201-8471`
     - `Tue–Fri: 8:00 AM – 5:00 PM`
   - Primary category: *Dentist*; Secondary categories: *Emergency dental service*, *Cosmetic dentist*, *Dental clinic*.
   - Upload real office/team photos and actively collect Google reviews.
2. **Technical & On-Page Foundations (Once Domain Is Live):**
   - Add `<link rel="canonical" href="https://yourdomain.com/...">` to each of the 8 HTML pages.
   - Ensure unique `<title>` and `<meta name="description">` per page targeting high-intent terms (e.g., *emergency dentist Eugene OR*, *affordable dentist Oregon Southern Washington*, *dental implants Eugene*).
   - Add **`sitemap.xml`** and **`robots.txt`** at the site root, and verify in **Google Search Console** and **Bing Webmaster Tools**.
   - Expand **`JSON-LD` Structured Data** across pages:
     - `index.html`: `Dentist` schema with exact address, geo-coordinates for `2550 Willakenzie Rd #3`, Tue–Fri hours, and `areaServed` (Eugene, Lane County, Oregon, Southern Washington).
     - `services.html`: `Service` / `MedicalProcedure` items for the 10 treatments.
     - `patient-info.html`: `FAQPage` schema matching the visible FAQs.
     - `about.html`: `Person` / `Physician` schema for the doctor (and future staff).
3. **Media Performance:**
   - Convert clinic/doctor/gallery photos to `.webp` or `.avif` and add explicit `width` and `height` attributes on `<img>` tags to keep Core Web Vitals (LCP & CLS) green.

### B. AI Search & Answer Engines (ChatGPT, Perplexity, Claude, Google AI Overviews)
1. **Allow AI Search Crawlers in `robots.txt`:**
   - Explicitly allow `OAI-SearchBot` (ChatGPT Search), `PerplexityBot`, `Claude-SearchBot`, and `Googlebot` (and register in **Bing Webmaster Tools**, since ChatGPT Search pulls heavily from Bing's index).
2. **Add `/llms.txt` at Site Root:**
   - Provide a concise, structured Markdown overview at `https://yourdomain.com/llms.txt` containing clinic name, exact address/phone/hours, Oregon & Southern Washington service area, emergency policy, services offered, insurance accepted, doctor credentials, and direct links to each page.
3. **Fact-First, Quotable Page Structure:**
   - Keep direct question-and-answer headings (`patient-info.html`) and structured service bullets (`services.html`) with clear pricing/value statements so LLMs can extract accurate answers without hallucinating.
4. **Off-Site Citation Consistency:**
   - Keep identical NAP + Tue–Fri hours across **Apple Business Connect, Bing Places, Yelp, Healthgrades, Zocdoc, and ADA Find-a-Dentist**—LLMs cross-check these sources to decide who to recommend.

### C. Keeping SEO Automatically Updated
- When Dad's `content.json` editing workflow is implemented, pair it with a lightweight build/CI script (GitHub Action or Cloudflare Pages build step) that **auto-updates** `sitemap.xml` (`lastmod` dates), `llms.txt`, and page JSON-LD directly from `content.json` whenever Hours, Services, or Staff change—preventing SEO/AI facts from ever going stale.
