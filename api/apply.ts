// Vercel Function: POST /api/apply  (multipart/form-data from the form on each job page)
// Fields: job, lang, name, email, phone?, link?, message?, consent, cv (file), website (honeypot).
// Emails the application with the CV attached to site.careers.inbox through Brevo, then sends the
// candidate a short confirmation. Nothing is stored on our side. Needs BREVO_API_KEY in the Vercel env.
import { site, locales, type Locale } from '../src/config.js'; // .js: Vercel compiles the .ts files next to this function
import en from '../src/i18n/jobs/en.js';
import zh from '../src/i18n/jobs/zh.js';
import de from '../src/i18n/jobs/de.js';

const jobsByLang = { en, zh, de } as const;
const offices = ['Berlin', 'Munich', 'Nanjing'];
// Vercel caps request bodies at 4.5 MB; the CV is also sent base64-encoded (+33 %) to Brevo.
const MAX_CV = 3 * 1024 * 1024;
const CV_TYPES: Record<string, string> = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const json = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const field = (data: FormData, key: string, max: number) => {
  const v = data.get(key);
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
};

async function brevo(key: string, payload: object): Promise<boolean> {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) console.error('Brevo send failed', res.status, await res.text());
  return res.ok;
}

export async function POST(request: Request): Promise<Response> {
  const c = site.careers;
  const key = process.env.BREVO_API_KEY;
  if (!c.enabled || !c.inbox || !c.sender.email || !key) return json(503, { ok: false, error: 'unavailable' });

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return json(400, { ok: false, error: 'invalid' });
  }
  // Honeypot: real visitors never see or fill the "website" field. Pretend success for bots.
  if (field(data, 'website', 200)) return json(200, { ok: true });

  const lang: Locale = (locales as readonly string[]).includes(field(data, 'lang', 5)) ? (field(data, 'lang', 5) as Locale) : 'en';
  const slug = field(data, 'job', 100);
  const job = en.list.find((j) => j.slug === slug);
  const name = field(data, 'name', 120);
  const email = field(data, 'email', 254).toLowerCase();
  const phone = field(data, 'phone', 40);
  const link = field(data, 'link', 300);
  const message = field(data, 'message', 5000);
  const cv = data.get('cv');
  if (!job || !name || !EMAIL.test(email) || data.get('consent') !== 'yes' || !(cv instanceof File) || cv.size === 0) {
    return json(400, { ok: false, error: 'invalid' });
  }
  if (cv.size > MAX_CV) return json(400, { ok: false, error: 'size' });
  const ext = cv.name.split('.').pop()?.toLowerCase() ?? '';
  if (!CV_TYPES[ext]) return json(400, { ok: false, error: 'type' });

  const city = offices[job.office];
  const role = `${job.t} (${city})`;
  const base = new URL(request.url).origin;
  const rows: [string, string][] = [
    ['Role', role],
    ['Name', name],
    ['Email', email],
    ['Phone', phone],
    ['Link', link],
    ['Site language', lang],
    ['Job page', `${base}/${lang}/careers/${slug}/`],
  ];
  const html =
    `<table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">${rows
      .filter(([, v]) => v)
      .map(([k, v]) => `<tr><td style="color:#667"><b>${k}</b></td><td>${esc(v)}</td></tr>`)
      .join('')}</table>` + (message ? `<p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${esc(message)}</p>` : '');
  const safeName = name.replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, '_') || 'candidate';

  const sent = await brevo(key, {
    sender: c.sender,
    to: [{ email: c.inbox }],
    replyTo: { email, name },
    subject: `Application: ${role} – ${name}`,
    htmlContent: html,
    attachment: [{ name: `CV_${safeName}.${ext}`, content: Buffer.from(await cv.arrayBuffer()).toString('base64') }],
  });
  if (!sent) return json(502, { ok: false, error: 'upstream' });

  // Confirmation to the candidate, in the language they applied in. A failure here is only logged:
  // the application itself has already reached the inbox.
  const F = jobsByLang[lang].form;
  const localRole = jobsByLang[lang].list.find((j) => j.slug === slug)?.t ?? job.t;
  await brevo(key, {
    sender: c.sender,
    to: [{ email, name }],
    replyTo: { email: c.inbox },
    subject: `${F.confirmSubject} · Tervero`,
    htmlContent: `<p style="font-family:sans-serif;font-size:15px">${esc(F.confirmBody.replace('{role}', localRole))}</p><p style="font-family:sans-serif;font-size:15px">Tervero</p>`,
  }).catch(() => false);

  return json(200, { ok: true });
}
