/**
 * Vercel Serverless Endpoint for Private Vault Access Requests
 * Route: POST /api/vault-request
 * Enforces CORS/Origin validation, honeypot filtering, Upstash Redis rate limiting,
 * Vercel edge IP/geolocation inspection, and Resend email delivery.
 */

import { consumeVaultRequest } from '../src/lib/vault-request-rate-limit.js';

declare const process: { env: Record<string, string | undefined> };

const ALLOWED_ORIGIN_PATTERNS = [
  /^https:\/\/ur1el0\.github\.io$/,
  /^https:\/\/roosc-zano\.vercel\.app$/,
  /^https:\/\/roosczano\.vercel\.app$/,
];

const LOCAL_ORIGIN_PATTERNS = [
  /^http:\/\/localhost(:\d+)?$/,
  /^http:\/\/127\.0\.0\.1(:\d+)?$/,
];

function escapeHtml(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSubject(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function sanitizeField(value: unknown, fallback: string, maxLength: number): string {
  const raw = typeof value === 'string' && value.trim() ? value.trim() : fallback;
  return escapeHtml(raw.slice(0, maxLength));
}

function matchesAllowedOrigin(origin: string): boolean {
  return ALLOWED_ORIGIN_PATTERNS.some((pattern) => pattern.test(origin))
    || (process.env.NODE_ENV !== 'production'
      && LOCAL_ORIGIN_PATTERNS.some((pattern) => pattern.test(origin)));
}

function resolveRequestOrigin(originHeader?: string, refererHeader?: string): string | null {
  if (originHeader) {
    return matchesAllowedOrigin(originHeader) ? originHeader : null;
  }
  if (!refererHeader) return null;
  try {
    const refererOrigin = new URL(refererHeader).origin;
    return matchesAllowedOrigin(refererOrigin) ? refererOrigin : null;
  } catch {
    return null;
  }
}

function applyCorsHeaders(res: any, originHeader?: string): void {
  res.setHeader('Vary', 'Origin');
  if (originHeader && matchesAllowedOrigin(originHeader)) {
    res.setHeader('Access-Control-Allow-Origin', originHeader);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
}

async function parseJsonBody(req: any): Promise<{ ok: true; body: any } | { ok: false; status: number; error: string }> {
  let body = req.body;
  if (body && typeof body !== 'string') {
    return { ok: true, body };
  }

  if (typeof body === 'string') {
    if (body.length > 8192) {
      return { ok: false, status: 413, error: 'Payload too large' };
    }
    try {
      return { ok: true, body: JSON.parse(body) };
    } catch {
      return { ok: false, status: 400, error: 'Invalid JSON payload' };
    }
  }

  if (req[Symbol.asyncIterator]) {
    let raw = '';
    try {
      for await (const chunk of req) {
        raw += typeof chunk === 'string' ? chunk : (chunk as any).toString('utf-8');
        if (raw.length > 8192) {
          return { ok: false, status: 413, error: 'Payload too large' };
        }
      }
      return { ok: true, body: raw ? JSON.parse(raw) : null };
    } catch {
      return { ok: false, status: 400, error: 'Invalid JSON payload' };
    }
  }

  return { ok: false, status: 400, error: 'Invalid request payload' };
}

export default async function handler(req: any, res: any) {
  const origin = req.headers['origin'] as string | undefined;
  const referer = req.headers['referer'] as string | undefined;
  applyCorsHeaders(res, origin);

  if (req.method === 'OPTIONS') {
    return origin && matchesAllowedOrigin(origin)
      ? res.status(204).end()
      : res.status(403).json({ error: 'Forbidden: Invalid origin' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!resolveRequestOrigin(origin, referer)) {
    return res.status(403).json({ error: 'Forbidden: Invalid origin' });
  }

  try {
    const parsed = await parseJsonBody(req);
    if (!parsed.ok) {
      return res.status(parsed.status).json({ error: parsed.error });
    }

    const body = parsed.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'Invalid request payload' });
    }

    // Silently discard automated submissions that populate the hidden honeypot field.
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return res.status(200).json({ status: 'delivered' });
    }

    if (typeof body.projects !== 'string' || !body.projects.trim() || body.projects.trim().length > 500) {
      return res.status(400).json({ error: 'Please select at least one project.' });
    }

    const clientIp = (
      (req.headers['x-vercel-forwarded-for'] as string | undefined)
      || (req.headers['x-forwarded-for'] as string | undefined)
      || ''
    ).split(',')[0].trim();

    if (!clientIp) {
      return res.status(503).json({ error: 'Vault requests temporarily unavailable' });
    }

    const rateLimit = await consumeVaultRequest(clientIp);
    if (rateLimit.status === 'unavailable') {
      console.error('[VaultRequest] Shared request limiter unavailable; request was not sent.');
      return res.status(503).json({ error: 'Vault requests temporarily unavailable' });
    }
    if (rateLimit.status === 'limited') {
      res.setHeader('Retry-After', String(rateLimit.retryAfterSeconds));
      return res.status(429).json({
        error: 'Too many requests. Please try again later.',
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      });
    }

    const projects = sanitizeField(body.projects, 'None', 500);
    const name = sanitizeField(body.name, 'Not provided', 120);
    const githubUsername = sanitizeField(body.githubUsername, 'Not provided', 100);
    const note = sanitizeField(body.note, 'Not provided', 2000);

    const deviceType = sanitizeField(body.deviceType, 'Unknown', 50);
    const os = sanitizeField(body.os, 'Unknown', 50);
    const browser = sanitizeField(body.browser, 'Unknown', 50);
    const screenResolution = sanitizeField(body.screenResolution, 'Unknown', 50);
    const viewport = sanitizeField(body.viewport, 'Unknown', 50);
    const language = sanitizeField(body.language, 'Unknown', 50);
    const referrer = sanitizeField(body.referrer, '(None)', 500);
    const path = sanitizeField(body.path, '/vault', 200);
    const timestamp = sanitizeField(body.timestamp, new Date().toISOString(), 100);

    const rawCountry = (req.headers['x-vercel-ip-country'] as string) || '';
    const rawRegion = (req.headers['x-vercel-ip-country-region'] as string) || '';
    const rawCityHeader = (req.headers['x-vercel-ip-city'] as string) || '';

    let decodedCity = rawCityHeader;
    try {
      decodedCity = decodeURIComponent(rawCityHeader);
    } catch {}

    const countryCode = escapeHtml(rawCountry.trim().toUpperCase()).slice(0, 2);
    let countryName = countryCode;
    if (/^[A-Z]{2}$/.test(countryCode)) {
      try {
        countryName = new Intl.DisplayNames(['en'], { type: 'region' }).of(countryCode) || countryCode;
      } catch {}
    }
    const country = escapeHtml(countryName).slice(0, 50);
    const region = escapeHtml(rawRegion).slice(0, 50);
    const cityEstimate = escapeHtml(decodedCity || 'Unavailable').slice(0, 100);
    const ip = escapeHtml(clientIp).slice(0, 50);
    const regionCountryText = [region, country].filter(Boolean).join(', ') || 'Unknown region/country';
    const subjectLocation = [rawRegion.trim(), countryName].filter(Boolean).join(', ') || 'Unknown region/country';

    const apiKey = process.env.RESEND_API_KEY;
    const recipientEmail = process.env.ALERT_RECIPIENT_EMAIL || 'zanoroosc@gmail.com';

    if (!apiKey) {
      console.error('[VaultRequest] RESEND_API_KEY environment variable is not configured.');
      return res.status(503).json({ error: 'Email service unavailable' });
    }

    const emailSubject = sanitizeSubject(`Vault Request: ${body.projects.trim().slice(0, 80)} (${subjectLocation})`);

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #0b0f19; color: #cbd5e1; margin: 0; padding: 24px; }
            .card { max-width: 560px; margin: 0 auto; background: #131b2e; border: 1px solid #1e293b; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }
            .header { background: linear-gradient(135deg, #0ea5e9, #10b981); padding: 20px 24px; color: #ffffff; }
            .header h2 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em; }
            .header p { margin: 4px 0 0 0; font-size: 13px; opacity: 0.9; }
            .content { padding: 24px; }
            .section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #38bdf8; margin: 18px 0 8px 0; }
            .section-title:first-child { margin-top: 0; }
            .data-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #1e293b; font-size: 14px; gap: 12px; }
            .label { color: #94a3b8; }
            .value { color: #f1f5f9; font-weight: 500; text-align: right; word-break: break-word; max-width: 65%; }
            .location-primary { color: #7dd3fc; font-size: 15px; font-weight: 700; }
            .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 12px; font-weight: 600; background: rgba(56, 189, 248, 0.15); color: #38bdf8; }
            .footer { padding: 16px 24px; background: #0c1222; font-size: 11px; text-align: center; color: #64748b; border-top: 1px solid #1e293b; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header">
              <h2>Private Vault Access Request</h2>
              <p>From <strong>${name}</strong> (${regionCountryText})</p>
            </div>
            <div class="content">
              <div class="section-title">Vault Access Request</div>
              <div class="data-row">
                <span class="label">Projects</span>
                <span class="value"><span class="badge">${projects}</span></span>
              </div>
              <div class="data-row">
                <span class="label">Name</span>
                <span class="value">${name}</span>
              </div>
              <div class="data-row">
                <span class="label">GitHub Username</span>
                <span class="value">${githubUsername}</span>
              </div>
              <div class="data-row">
                <span class="label">Note</span>
                <span class="value">${note}</span>
              </div>

              <div class="section-title">IP-based Location</div>
              <div class="data-row">
                <span class="label">Region</span>
                <span class="value location-primary">${region || 'Unavailable'}</span>
              </div>
              <div class="data-row">
                <span class="label">Country</span>
                <span class="value location-primary">${country || 'Unavailable'}${countryCode ? ` (${countryCode})` : ''}</span>
              </div>
              <div class="data-row">
                <span class="label">City (IP estimate)</span>
                <span class="value">${cityEstimate}</span>
              </div>
              <div class="data-row">
                <span class="label">IP Address</span>
                <span class="value">${ip}</span>
              </div>

              <div class="section-title">Device &amp; Browser</div>
              <div class="data-row">
                <span class="label">Device Type</span>
                <span class="value">${deviceType}</span>
              </div>
              <div class="data-row">
                <span class="label">Operating System</span>
                <span class="value">${os}</span>
              </div>
              <div class="data-row">
                <span class="label">Browser</span>
                <span class="value">${browser}</span>
              </div>
              <div class="data-row">
                <span class="label">Screen &amp; Viewport</span>
                <span class="value">${screenResolution} (View: ${viewport})</span>
              </div>
              <div class="data-row">
                <span class="label">Language</span>
                <span class="value">${language}</span>
              </div>
              <div class="data-row">
                <span class="label">Referrer</span>
                <span class="value">${referrer}</span>
              </div>
              <div class="data-row">
                <span class="label">Page</span>
                <span class="value"><code>${path}</code></span>
              </div>
              <div class="data-row">
                <span class="label">Timestamp</span>
                <span class="value">${timestamp}</span>
              </div>
            </div>
            <div class="footer">
              Rate-limited vault telemetry • Portfolio v2
            </div>
          </div>
        </body>
      </html>
    `;

    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Portfolio Vault <onboarding@resend.dev>',
        to: [recipientEmail],
        subject: emailSubject,
        html: emailHtml,
      }),
    });

    if (!resendResponse.ok) {
      const errText = await resendResponse.text();
      console.error('[VaultRequest] Resend API error:', errText);
      return res.status(502).json({ error: 'Email service error' });
    }

    const data = await resendResponse.json();
    return res.status(200).json({ status: 'delivered', id: data.id });
  } catch (error: any) {
    console.error('[VaultRequest] Unexpected error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
