// Vercel Function: POST /api/subscribe  { email, lang, website }
// Starts Brevo's double opt-in: Brevo emails a confirmation link, and only after the click is the
// address added to the newsletter list of that language. Needs BREVO_API_KEY in the Vercel env.
import { site, locales, type Locale } from '../src/config.js'; // .js: Vercel compiles config.ts next to this function

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const json = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function POST(request: Request): Promise<Response> {
  const nl = site.newsletter;
  const key = process.env.BREVO_API_KEY;
  if (!nl.enabled || !key) return json(503, { ok: false, error: 'unavailable' });

  let data: { email?: unknown; lang?: unknown; website?: unknown };
  try {
    data = await request.json();
  } catch {
    return json(400, { ok: false, error: 'invalid' });
  }
  // Honeypot: real visitors never see or fill the "website" field. Pretend success for bots.
  if (typeof data.website === 'string' && data.website.trim()) return json(200, { ok: true });

  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  const lang = (locales as readonly string[]).includes(String(data.lang)) ? (data.lang as Locale) : 'en';
  if (!email || email.length > 254 || !EMAIL.test(email)) return json(400, { ok: false, error: 'email' });

  const listId = nl.lists[lang];
  const templateId = nl.doiTemplates[lang];
  if (!listId || !templateId) return json(503, { ok: false, error: 'unavailable' });

  const origin = new URL(request.url).origin;
  const res = await fetch('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
    method: 'POST',
    headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      email,
      includeListIds: [listId],
      templateId,
      redirectionUrl: `${origin}/${lang}/newsletter/confirmed/`,
    }),
  });
  if (!res.ok) {
    console.error('Brevo double opt-in failed', res.status, await res.text());
    return json(502, { ok: false, error: 'upstream' });
  }
  return json(200, { ok: true });
}
