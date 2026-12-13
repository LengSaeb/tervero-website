import type { APIRoute } from 'astro';
import { site } from '../config';
import { t, details, href, serviceKeys } from '../i18n';
import { insights, parseId } from '../insights';

// llms.txt (https://llmstxt.org): a plain Markdown summary of the site for AI assistants,
// built from the same English content as the pages so it never drifts.
export const GET: APIRoute = async ({ site: base }) => {
  const d = t('en');
  const x = details('en');
  const url = (p: string) => new URL(p, base).href;
  const lines: string[] = [
    `# ${site.brand} (${site.brandZh})`,
    '',
    `> ${d.about.lead} ${d.footer.tagline}`,
    '',
    ...d.about.facts.map(([k, v]) => `- ${k}: ${v}`),
    `- Website languages: English (${url('/en/')}), German (${url('/de/')}), Chinese (${url('/zh/')})`,
    ...(site.bookingUrl ? [`- Book a 30-minute call: ${site.bookingUrl}`] : []),
    ...(site.contactEmail ? [`- Email: ${site.contactEmail}`] : []),
    '',
    '## Services',
    '',
    ...serviceKeys.map((k) => `- [${d.services[k].title}](${url(href('en', `services/${k}`))}): ${d.services[k].short}`),
    '',
  ];
  for (const k of serviceKeys) {
    const c = x[k];
    lines.push(
      `## ${d.services[k].title}`,
      '',
      c.intro,
      '',
      `Who it is for: ${c.audience}`,
      '',
      `How we engage: ${c.engagement}`,
      '',
      `Rules we work with: ${c.rules}`,
      '',
      '### What we offer',
      '',
      ...c.modules.map((m) => `- ${m.t}: ${m.d}`),
      '',
      '### FAQ',
      '',
      ...c.faq.flatMap((f) => [`**${f.q}**`, '', f.a, '']),
    );
  }
  // Articles: English versions, or the first available language when there is no English one.
  const articles = new Map<string, string>();
  for (const e of await insights()) {
    const { lang, slug } = parseId(e.id);
    if (articles.has(slug) && lang !== 'en') continue;
    articles.set(slug, `- [${e.data.title}](${url(href(lang, `insights/${slug}`))})${lang === 'en' ? '' : ` (${lang})`}: ${e.data.description}`);
  }
  if (articles.size) lines.push('## Insights', '', ...articles.values(), '');
  lines.push(
    '## How we engage',
    '',
    d.engagement.lead,
    '',
    ...d.engagement.models.map((m) => `- ${m.t} (${m.billing}): ${m.d}`),
    '',
    '## Partners and projects',
    '',
    ...d.work.items.map((w) => `- [${w.name}](${w.url}) (${w.kind}): ${w.d}`),
    '',
    '## Pages',
    '',
    `- [Home](${url(href('en'))})`,
    `- [Services](${url(href('en', 'services'))})`,
    `- [How we engage](${url(href('en', 'engagement'))})`,
    `- [About](${url(href('en', 'about'))})`,
    `- [Contact](${url(href('en', 'contact'))})`,
    '',
    '## Optional',
    '',
    `- [Legal notice](${url(href('de', 'impressum'))})`,
    `- [Privacy policy](${url(href('de', 'privacy'))})`,
    '',
  );
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
