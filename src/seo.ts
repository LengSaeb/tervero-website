// Structured data (schema.org JSON-LD) for search engines and AI answer engines.
// Only facts that are on the site: no street address, phone or founders until they are published.
import { site, htmlLang, type Locale } from './config';
import { t, details, href, serviceKeys, type ServiceKey } from './i18n';
import { parseId, isoDate, type Insight } from './insights';

type Json = Record<string, unknown>;

const abs = (path: string, base: URL | string | undefined) => new URL(path, base).href;

export const orgId = (base: URL | undefined) => abs('/#organization', base);
const webSiteId = (base: URL | undefined) => abs('/#website', base);

/** Organization + WebSite, emitted on every page. */
export function siteGraph(locale: Locale, base: URL | undefined): Json[] {
  const d = t(locale);
  const org: Json = {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': orgId(base),
    name: site.brand,
    alternateName: site.brandZh,
    legalName: site.legalName,
    url: abs('/', base),
    logo: { '@type': 'ImageObject', url: abs('/icon-512.png', base), width: 512, height: 512 },
    image: abs('/og-image.png', base),
    description: d.meta.description,
    address: { '@type': 'PostalAddress', addressLocality: site.city, addressCountry: 'DE' },
    areaServed: { '@type': 'Place', name: 'Europe' },
    knowsLanguage: ['en', 'es', 'de', 'fr', 'zh'],
    knowsAbout: d.home.topics.map((x) => x.t),
    makesOffer: serviceKeys.map((k) => ({
      '@type': 'Offer',
      itemOffered: { '@id': abs(`${href(locale, `services/${k}`)}#service`, base) },
    })),
  };
  if (site.contactEmail) org.email = site.contactEmail;
  if (site.sameAs.length) org.sameAs = site.sameAs;
  if (site.bookingUrl) {
    org.potentialAction = { '@type': 'ScheduleAction', name: d.cta.book, target: site.bookingUrl };
  }
  const webSite: Json = {
    '@type': 'WebSite',
    '@id': webSiteId(base),
    url: abs('/', base),
    name: site.brand,
    alternateName: site.brandZh,
    publisher: { '@id': orgId(base) },
    inLanguage: Object.values(htmlLang),
  };
  return [org, webSite];
}

/** Service, FAQPage and BreadcrumbList for one service detail page. */
export function serviceGraph(locale: Locale, key: ServiceKey, base: URL | undefined): Json[] {
  const d = t(locale);
  const x = details(locale);
  const s = d.services[key];
  const c = x[key];
  const url = abs(href(locale, `services/${key}`), base);
  return [
    {
      '@type': 'Service',
      '@id': `${url}#service`,
      name: s.title,
      serviceType: s.tag,
      description: c.intro,
      url,
      inLanguage: htmlLang[locale],
      provider: { '@id': orgId(base) },
      areaServed: { '@type': 'Place', name: 'Europe' },
      audience: { '@type': 'BusinessAudience', name: c.audience },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: s.title,
        itemListElement: c.modules.map((m) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: m.t, description: m.d },
        })),
      },
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      url,
      inLanguage: htmlLang[locale],
      mainEntity: c.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    breadcrumbs(locale, base, [
      [s.title, href(locale, `services/${key}`)],
    ]),
  ];
}

/** Article for one Insights page. Author and publisher are the firm (no named authors yet). */
export function articleGraph(locale: Locale, entry: Insight, slug: string, minutes: number, base: URL | undefined): Json {
  const a = entry.data;
  const url = abs(href(locale, `insights/${slug}`), base);
  const node: Json = {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: a.title,
    description: a.description,
    url,
    mainEntityOfPage: url,
    inLanguage: htmlLang[locale],
    datePublished: isoDate(a.date),
    dateModified: isoDate(a.updated ?? a.date),
    author: { '@id': orgId(base) },
    publisher: { '@id': orgId(base) },
    image: abs('/og-image.png', base),
    timeRequired: `PT${minutes}M`,
    articleSection: t(locale).services[a.service].title,
    about: { '@id': abs(`${href(locale, `services/${a.service}`)}#service`, base) },
    isPartOf: { '@id': abs(`${href(locale, 'insights')}#list`, base) },
  };
  if (a.summary.length) node.abstract = a.summary.join(' ');
  if (a.sources.length) node.citation = a.sources.map((s) => ({ '@type': 'CreativeWork', name: s.title, url: s.url }));
  return node;
}

/** CollectionPage + ItemList for the Insights list page. */
export function insightsListGraph(locale: Locale, items: Insight[], base: URL | undefined): Json {
  const url = abs(href(locale, 'insights'), base);
  return {
    '@type': 'CollectionPage',
    '@id': `${url}#list`,
    url,
    name: t(locale).insights.title,
    description: t(locale).insights.lead,
    inLanguage: htmlLang[locale],
    publisher: { '@id': orgId(base) },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: items.map((e, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: abs(href(locale, `insights/${parseId(e.id).slug}`), base),
        name: e.data.title,
      })),
    },
  };
}

/** BreadcrumbList starting at the locale home page. */
export function breadcrumbs(locale: Locale, base: URL | undefined, trail: [string, string][]): Json {
  const items: [string, string][] = [[site.brand, href(locale)], ...trail];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: abs(path, base),
    })),
  };
}

/** Serialise a graph for a <script type="application/ld+json"> tag. */
export function ldJson(graph: Json[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

const officeGeo = [
  { city: 'Berlin', country: 'DE' },
  { city: 'Munich', country: 'DE' },
  { city: 'Nanjing', country: 'CN' },
] as const;

/** JobPosting for one careers page. No street address or salary is published yet. */
export function jobGraph(locale: Locale, slug: string, base: URL | undefined): Json {
  const d = t(locale);
  const j = d.careers.jobs.list.find((x) => x.slug === slug)!;
  const L = d.careers.jobs.labels;
  const list = (h: string, items: string[]) => `<h3>${h}</h3><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  return {
    '@type': 'JobPosting',
    title: j.t,
    description: `<p>${j.about}</p>${list(L.responsibilities, j.resp)}${list(L.requirements, j.req)}${list(L.niceToHave, j.plus)}`,
    datePosted: '2026-12-16',
    employmentType: 'FULL_TIME',
    hiringOrganization: { '@id': orgId(base), '@type': 'Organization', name: site.legalName, sameAs: abs('/', base) },
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: officeGeo[j.office].city, addressCountry: officeGeo[j.office].country } },
    inLanguage: htmlLang[locale],
    url: abs(href(locale, `careers/${slug}`), base),
  };
}
