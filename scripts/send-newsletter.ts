// Emails newly published Insights articles to the Brevo newsletter list of their language.
// Run by .github/workflows/newsletter.yml after a push to main (Node 24 runs TypeScript directly).
//
//   node scripts/send-newsletter.ts --before <sha>            articles published since <sha>
//   node scripts/send-newsletter.ts src/content/insights/en/x.md  these files
//   TEST_EMAIL=me@x.com node scripts/send-newsletter.ts ...    send a test to one address only
//
// "Newly published" means the file is not a draft now and was missing or a draft at <sha>.
// Each campaign is named "insight:<lang>/<slug>"; one that already exists is never sent again.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { parse } from 'yaml';
import { site, type Locale } from '../src/config.ts';

const API = 'https://api.brevo.com/v3';
const KEY = process.env.BREVO_API_KEY ?? '';
const TEST_EMAIL = process.env.TEST_EMAIL?.trim() ?? '';
// Leave Vercel time to deploy the article before the email goes out.
const DELAY_MIN = Number(process.env.DELAY_MINUTES ?? 20);
const SITE = (process.env.SITE_URL ?? 'https://tervero.io').replace(/\/$/, '');
const nl = site.newsletter;

type Meta = { title: string; description: string; date: Date | string; service: 'retail' | 'compliance' | 'ai'; summary?: string[]; draft?: boolean };

const L: Record<Locale, { tag: Record<Meta['service'], string>; brief: string; read: string; why: string; unsub: string }> = {
  en: {
    tag: { retail: 'Retail operations', compliance: 'Ongoing compliance', ai: 'AI deployment' },
    brief: 'In brief', read: 'Read the article',
    why: 'You receive this email because you subscribed to Tervero Insights.', unsub: 'Unsubscribe',
  },
  zh: {
    tag: { retail: '零售业务运营与部署', compliance: '持续合规', ai: 'AI 落地' },
    brief: '要点', read: '阅读全文',
    why: '您收到这封邮件，是因为您订阅了泰帆诺洞察文章。', unsub: '退订',
  },
  de: {
    tag: { retail: 'Retail-Betrieb', compliance: 'Laufende Compliance', ai: 'KI-Einführung' },
    brief: 'Kurz gesagt', read: 'Artikel lesen',
    why: 'Sie erhalten diese E-Mail, weil Sie Tervero Insights abonniert haben.', unsub: 'Abbestellen',
  },
};

function frontmatter(text: string): Meta {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) throw new Error('no frontmatter');
  return parse(m[1]) as Meta;
}

function git(...args: string[]): string | null {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function html(lang: Locale, meta: Meta, url: string): string {
  const t = L[lang];
  const font = lang === 'zh' ? "'PingFang SC','Microsoft YaHei',Arial,sans-serif" : 'Arial,Helvetica,sans-serif';
  const brief = meta.summary?.length
    ? `<tr><td style="padding:0 32px 8px"><div style="background:#f4f6f8;border-left:3px solid #1f4fd1;padding:16px 20px">
<div style="font:bold 12px/1.4 ${font};letter-spacing:.06em;text-transform:uppercase;color:#0b1f33;margin-bottom:6px">${t.brief}</div>
<ul style="margin:0;padding-left:18px;font:15px/1.6 ${font};color:#2b3a48">${meta.summary.map((s) => `<li style="margin:4px 0">${esc(s)}</li>`).join('')}</ul></div></td></tr>`
    : '';
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(meta.title)}</title></head>
<body style="margin:0;padding:0;background:#eef1f4">
<div style="display:none;max-height:0;overflow:hidden">${esc(meta.description)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef1f4"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff">
<tr><td style="background:#0a1e36;padding:22px 32px;font:bold 16px/1 ${font};letter-spacing:.12em;color:#ffffff">TERVERO <span style="font-weight:normal;letter-spacing:0;color:#9aa8b6;font-size:13px">&nbsp;${lang === 'zh' ? '泰帆诺 · 洞察' : 'Insights'}</span></td></tr>
<tr><td style="padding:32px 32px 8px;font:bold 12px/1.4 ${font};letter-spacing:.08em;text-transform:uppercase;color:#1f4fd1">${t.tag[meta.service]}</td></tr>
<tr><td style="padding:0 32px 12px;font:bold 26px/1.25 ${font};color:#0b1f33">${esc(meta.title)}</td></tr>
<tr><td style="padding:0 32px 20px;font:17px/1.6 ${font};color:#2b3a48">${esc(meta.description)}</td></tr>
${brief}
<tr><td style="padding:20px 32px 36px"><a href="${url}" style="display:inline-block;background:#1f4fd1;color:#ffffff;text-decoration:none;font:bold 15px/1 ${font};padding:14px 22px;border-radius:6px">${t.read}</a></td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #e2e6eb;font:12px/1.6 ${font};color:#5b6877">${t.why} <a href="{{ unsubscribe }}" style="color:#5b6877">${t.unsub}</a><br>${esc(site.legalName)} · ${esc(site.city)} · <a href="${SITE}/${lang}/impressum/" style="color:#5b6877">Impressum</a></td></tr>
</table></td></tr></table></body></html>`;
}

async function brevo(path: string, init: RequestInit = {}) {
  const res = await fetch(API + path, {
    ...init,
    headers: { 'api-key': KEY, 'Content-Type': 'application/json', Accept: 'application/json', ...init.headers },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Brevo ${init.method ?? 'GET'} ${path}: ${res.status} ${text}`);
  return text ? JSON.parse(text) : {};
}

async function existingNames(): Promise<Set<string>> {
  const out = new Set<string>();
  for (const status of ['sent', 'queued', 'inProcess', 'draft']) {
    const r = await brevo(`/emailCampaigns?type=classic&status=${status}&limit=100&sort=desc&excludeHtmlContent=true`);
    for (const c of r.campaigns ?? []) out.add(c.name);
  }
  return out;
}

// --- which articles ---
const args = process.argv.slice(2);
let files: string[];
let before: string | null = null;
if (args[0] === '--before') {
  before = args[1] && !/^0+$/.test(args[1]) ? args[1] : null;
  const diff = before ? git('diff', '--name-only', '--diff-filter=AM', before, 'HEAD', '--', 'src/content/insights') : null;
  files = (diff ?? '').split('\n').filter((f) => /^src\/content\/insights\/(en|zh|de)\/[^/]+\.md$/.test(f));
} else files = args;

const jobs = files.filter(existsSync).flatMap((file) => {
  const [, lang, slug] = file.match(/insights\/(en|zh|de)\/([^/]+)\.md$/) ?? [];
  if (!lang) return [];
  const meta = frontmatter(readFileSync(file, 'utf8'));
  if (meta.draft) return [];
  if (before) {
    const old = git('show', `${before}:${file}`);
    if (old && !frontmatter(old).draft) return []; // was already published: an edit, not a new article
  }
  return [{ lang: lang as Locale, slug, meta }];
});

if (!jobs.length) {
  console.log('No newly published articles.');
  process.exit(0);
}
if (!nl.enabled || !KEY || !nl.sender.email) {
  console.log(`Newsletter not configured (enabled, BREVO_API_KEY, sender); would send: ${jobs.map((j) => `${j.lang}/${j.slug}`).join(', ')}`);
  process.exit(0);
}

const names = TEST_EMAIL ? new Set<string>() : await existingNames();
for (const { lang, slug, meta } of jobs) {
  const name = `insight:${lang}/${slug}${TEST_EMAIL ? ':test' : ''}`;
  const listId = nl.lists[lang];
  if (!listId) { console.log(`Skip ${name}: no list for ${lang}`); continue; }
  if (names.has(name)) { console.log(`Skip ${name}: already sent`); continue; }
  const url = `${SITE}/${lang}/insights/${slug}/?utm_source=newsletter&utm_medium=email&utm_campaign=${slug}`;
  const body: Record<string, unknown> = {
    name,
    subject: meta.title,
    previewText: meta.description.slice(0, 140),
    sender: nl.sender,
    htmlContent: html(lang, meta, url),
    recipients: { listIds: [listId] },
  };
  if (!TEST_EMAIL) body.scheduledAt = new Date(Date.now() + DELAY_MIN * 60_000).toISOString();
  const { id } = await brevo('/emailCampaigns', { method: 'POST', body: JSON.stringify(body) });
  if (TEST_EMAIL) {
    await brevo(`/emailCampaigns/${id}/sendTest`, { method: 'POST', body: JSON.stringify({ emailTo: [TEST_EMAIL] }) });
    await brevo(`/emailCampaigns/${id}`, { method: 'DELETE' });
    console.log(`Test of ${name} sent to ${TEST_EMAIL}`);
  } else console.log(`Scheduled ${name} (campaign ${id}) for ${body.scheduledAt}`);
}
