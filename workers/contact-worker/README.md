# Sunrise Dental Contact Email Worker ($0/mo, Host-Agnostic)

Forwards patient inquiries from `contact.html` directly to `myeugenedentist@gmail.com` using **Cloudflare Workers** (free tier: 100,000 req/day) + **Resend** (free tier: 3,000 emails/month) with **zero stored data**.

## Security Built In
- **CORS Origin Lock:** Rejects requests not coming from `ALLOWED_ORIGINS`.
- **Rate Limiting:** Caps repeat submits to 5 per 10 minutes per IP.
- **Honeypot + Input Sanitization:** Strips HTML/control characters and enforces field length limits.
- **Optional Cloudflare Turnstile:** Add `TURNSTILE_SECRET_KEY` anytime for invisible server-side bot verification.
- **Zero Retention:** Forwards the email and immediately discards the request payload.

## 5-Minute Setup (Browser Only — No CLI Needed)
1. **Create a free Resend API key:**
   - Sign up at [resend.com](https://resend.com) using `myeugenedentist@gmail.com` (free tier works immediately for sending to your own account email using `onboarding@resend.dev`; once your custom domain is on Cloudflare, verify the domain in Resend to send from `website@yourdomain.com`).
   - Go to **API Keys → Create API Key** (permission: **Sending access**) and copy the key (`re_...`).
2. **Create the Cloudflare Worker:**
   - In Cloudflare Dashboard: **Workers & Pages → Create → Create Worker** → name it `sunrise-dental-contact` → **Deploy**.
   - Click **Edit code**, paste the contents of `worker.js`, and click **Deploy**.
3. **Add Variables & Secrets (Worker → Settings → Variables and Secrets):**
   - `RESEND_API_KEY` *(Secret)* → paste your `re_...` key from Step 1.
   - `TO_EMAIL` *(Text)* → `myeugenedentist@gmail.com`
   - `FROM_EMAIL` *(Text)* → `Sunrise Dental Website <onboarding@resend.dev>` *(change to `Sunrise Dental Website <website@yourdomain.com>` after verifying your custom domain in Resend)*
   - `ALLOWED_ORIGINS` *(Text)* → `https://dentalmockups.vercel.app` *(later add your production domain comma-separated, e.g., `https://yourdomain.com,https://www.yourdomain.com`)*
   - *(Optional)* `TURNSTILE_SECRET_KEY` *(Secret)* → add if you enable Cloudflare Turnstile on `contact.html`.
4. **Connect to the Website:**
   - Copy your Worker URL (`https://sunrise-dental-contact.<your-subdomain>.workers.dev`).
   - Paste it into `contactFormEndpoint` in `data/clinic.json` (or inside `/admin/` → **Clinic Details & Hours**).
   - Submit a test inquiry on `contact.html` and check `myeugenedentist@gmail.com`!
