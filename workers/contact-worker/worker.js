/**
 * Sunrise Dental of Eugene — Host-Agnostic Contact Form Worker
 * Stack: Cloudflare Workers (Free) + Resend API (Free 3,000 emails/mo)
 * Zero database / zero data retention: validates, sends email, discards payload.
 *
 * Required Secrets / Env Vars in Cloudflare Worker Settings:
 *   RESEND_API_KEY       (Secret)  - API key from resend.com
 *   TO_EMAIL             (Text)    - myeugenedentist@gmail.com
 *   FROM_EMAIL           (Text)    - onboarding@resend.dev (or website@yourdomain.com once verified)
 *   ALLOWED_ORIGINS      (Text)    - https://dentalmockups.vercel.app (comma-separated when adding custom domain)
 *   TURNSTILE_SECRET_KEY (Secret, optional) - Cloudflare Turnstile secret key for server-side bot check
 */

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_MAX_REQUESTS = 5;
const ipHits = new Map();

function sanitizeLine(value, maxLen) {
  return String(value || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function sanitizeMessage(value, maxLen) {
  return String(value || '')
    .replace(/\r\n/g, '\n')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getAllowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

function corsHeaders(origin, allowed) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Vary': 'Origin',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Access-Control-Max-Age': '86400',
  };
  if (origin && allowed.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

async function verifyTurnstile(secret, token, ip) {
  const body = new URLSearchParams({
    secret,
    response: token || '',
    remoteip: ip || '',
  });
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
  if (!res.ok) return false;
  const data = await res.json();
  return Boolean(data && data.success);
}

export default {
  async fetch(request, env) {
    const origin = (request.headers.get('Origin') || '').replace(/\/$/, '');
    const allowedOrigins = getAllowedOrigins(env);
    const headers = corsHeaders(origin, allowedOrigins);

    if (request.method === 'OPTIONS') {
      if (!origin || !allowedOrigins.includes(origin)) {
        return new Response(null, { status: 403 });
      }
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
    }

    // 1. Origin check (prevents third-party sites from abusing your mailer)
    if (!origin || !allowedOrigins.includes(origin)) {
      return new Response(JSON.stringify({ error: 'Origin not allowed' }), { status: 403, headers });
    }

    // 2. Per-IP rate limit
    const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (isRateLimited(clientIp)) {
      return new Response(JSON.stringify({ error: 'Too many requests. Please call (458) 201-8471.' }), {
        status: 429,
        headers,
      });
    }

    // 3. Parse JSON payload safely
    let payload;
    try {
      payload = await request.json();
    } catch (_) {
      return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), { status: 400, headers });
    }

    // 4. Server-side honeypot check (silently accept bots without sending email)
    if (payload.companyWebsite && String(payload.companyWebsite).trim() !== '') {
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
    }

    // 5. Optional Cloudflare Turnstile verification
    if (env.TURNSTILE_SECRET_KEY) {
      const turnstileOk = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, payload.turnstileToken, clientIp);
      if (!turnstileOk) {
        return new Response(JSON.stringify({ error: 'Bot verification failed. Please try again.' }), {
          status: 400,
          headers,
        });
      }
    }

    // 6. Validate & sanitize fields
    const name = sanitizeLine(payload.name, 80);
    const phone = sanitizeLine(payload.phone, 30);
    const email = sanitizeLine(payload.email, 120);
    const contactMethod = sanitizeLine(payload.contactMethod || 'Phone Call', 40);
    const topic = sanitizeLine(payload.topic || 'General Inquiry', 80);
    const message = sanitizeMessage(payload.message, 800);

    if (name.length < 2) {
      return new Response(JSON.stringify({ error: 'Please provide your name.' }), { status: 400, headers });
    }
    if (phone.replace(/\D/g, '').length < 7) {
      return new Response(JSON.stringify({ error: 'Please provide a valid phone number.' }), { status: 400, headers });
    }
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (email && !emailValid) {
      return new Response(JSON.stringify({ error: 'Please provide a valid email address.' }), { status: 400, headers });
    }
    if (contactMethod === 'Email' && !emailValid) {
      return new Response(JSON.stringify({ error: 'Email is required for email replies.' }), { status: 400, headers });
    }

    if (!env.RESEND_API_KEY || !env.TO_EMAIL) {
      return new Response(JSON.stringify({ error: 'Email service is not configured yet.' }), { status: 500, headers });
    }

    const fromAddress = env.FROM_EMAIL || 'Sunrise Dental Website <onboarding@resend.dev>';
    const subject = `[Website Inquiry] ${topic} — ${name}`;
    const timestamp = new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' });

    const textBody = [
      'New Patient Inquiry — Sunrise Dental of Eugene',
      '----------------------------------------------',
      `Name:              ${name}`,
      `Phone:             ${phone}`,
      `Email:             ${email || 'Not provided'}`,
      `Preferred Contact: ${contactMethod}`,
      `Topic:             ${topic}`,
      `Submitted (PT):    ${timestamp}`,
      '',
      'Message:',
      message || '(No additional message provided)',
      '',
      'Note: Sent via Sunrise Dental website inquiry form. Do not reply with sensitive PHI over standard email.',
    ].join('\n');

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; color: #111827; line-height: 1.5;">
        <h2 style="margin: 0 0 12px; color: #0f172a;">New Website Inquiry — Sunrise Dental</h2>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
          <tr><td style="padding: 6px 0; font-weight: 600; width: 150px;">Name:</td><td>${escapeHtml(name)}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: 600;">Phone:</td><td><a href="tel:${escapeHtml(phone.replace(/\D/g, ''))}">${escapeHtml(phone)}</a></td></tr>
          <tr><td style="padding: 6px 0; font-weight: 600;">Email:</td><td>${email ? `<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>` : 'Not provided'}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: 600;">Preferred Reply:</td><td>${escapeHtml(contactMethod)}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: 600;">Topic:</td><td><strong>${escapeHtml(topic)}</strong></td></tr>
          <tr><td style="padding: 6px 0; font-weight: 600;">Received (PT):</td><td>${escapeHtml(timestamp)}</td></tr>
        </table>
        <div style="padding: 12px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
          <div style="font-weight: 600; margin-bottom: 6px;">Patient Note:</div>
          <div style="white-space: pre-wrap;">${escapeHtml(message || '(No additional message provided)')}</div>
        </div>
        <p style="font-size: 12px; color: #64748b; margin-top: 16px;">
          Submitted via Sunrise Dental of Eugene contact form (${escapeHtml(origin)}).
        </p>
      </div>
    `;

    const resendPayload = {
      from: fromAddress,
      to: [env.TO_EMAIL],
      subject,
      text: textBody,
      html: htmlBody,
    };
    if (emailValid) {
      resendPayload.reply_to = email;
    }

    // 7. Send via Resend API
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(resendPayload),
    });

    if (!resendRes.ok) {
      return new Response(JSON.stringify({ error: 'Unable to deliver message right now.' }), {
        status: 502,
        headers,
      });
    }

    return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
  },
};
