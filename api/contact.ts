// Vercel Function: POST /api/contact  { name, company?, email, product?, markets?, message?, lang, website }
// Emails the enquiry from the contact page to site.contactForm.inbox through Resend (reply-to = visitor).
// Nothing is stored on our side. Needs RESEND_API_KEY in the Vercel env.
import { site, locales } from '../src/config.js'; // .js: Vercel compiles the .ts files next to this function
import { send, json, esc } from './_mail.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request): Promise<Response> {
  const c = site.contactForm;
  const key = process.env.RESEND_API_KEY;
  if (!c.enabled || !c.inbox || !site.mailFrom.email || !key) return json(503, { ok: false, error: 'unavailable' });

  let data: Record<string, unknown>;
  try {
    data = await request.json();
  } catch {
    return json(400, { ok: false, error: 'invalid' });
  }
  const field = (k: string, max: number) => (typeof data[k] === 'string' ? (data[k] as string).trim().slice(0, max) : '');
  // Honeypot: real visitors never see or fill the "website" field. Pretend success for bots.
  if (field('website', 200)) return json(200, { ok: true });

  const name = field('name', 120);
  const email = field('email', 254).toLowerCase();
  if (!name || !EMAIL.test(email)) return json(400, { ok: false, error: 'invalid' });
  const lang = (locales as readonly string[]).includes(field('lang', 5)) ? field('lang', 5) : 'en';
  const rows: [string, string][] = [
    ['Name', name],
    ['Company', field('company', 200)],
    ['Email', email],
    ['Service', field('product', 300)],
    ['Markets', field('markets', 300)],
    ['Site language', lang],
  ];
  const message = field('message', 5000);
  const html =
    `<table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">${rows
      .filter(([, v]) => v)
      .map(([k, v]) => `<tr><td style="color:#667"><b>${k}</b></td><td>${esc(v)}</td></tr>`)
      .join('')}</table>` + (message ? `<p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${esc(message)}</p>` : '');

  const sent = await send(key, {
    from: `${site.mailFrom.name} <${site.mailFrom.email}>`,
    to: [c.inbox],
    reply_to: email,
    subject: `Website enquiry – ${name}${rows[1][1] ? ` (${rows[1][1]})` : ''}`,
    html,
  });
  return sent ? json(200, { ok: true }) : json(502, { ok: false, error: 'upstream' });
}
