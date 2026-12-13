# Tervero Website (泰帆诺)

Official website for **Tervero (泰帆诺)**: Europe FDE (forward-deployed engineering), AI transformation (deploying AI capabilities and applications into production-grade systems), and EU compliance consulting and implementation for companies expanding into Europe.

Legal entity: Tervero UG (haftungsbeschränkt), Berlin (in formation).

## Stack

- [Astro 5](https://astro.build), static output, TypeScript strict
- Three locales with path prefixes: `/en/` (default), `/zh/`, `/de/`
- Plain CSS with design tokens in `src/styles/global.css`, mobile first
- Self-hosted fonts (Hanken Grotesk, Noto Sans SC) via Fontsource: no Google services, so the site loads in mainland China
- No cookies, no analytics, no third-party scripts
- Hosting: Vercel (framework preset "Astro", no extra config needed)

## Develop

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # astro check + static build into dist/
npm run preview
```

## Structure

```
src/
  config.ts            site settings (contact email, booking link: TODO)
  i18n/en.ts           English copy, defines the content shape
  i18n/zh.ts, de.ts    translations, type-checked against en.ts
  i18n/index.ts        helpers: t(), href(), switchLocale()
  layouts/Base.astro   <head>, hreflang, header, footer, mobile CTA dock
  components/          Header, Footer, Dock, Route, ServiceCards, EprCheck
  pages/index.astro    root: redirects to the visitor's language (default en)
  pages/[lang]/        home, services, engagement, about, contact, impressum, privacy
```

## Content workflow

- Edit copy in `src/i18n/*.ts`. Adding a key to `en.ts` makes the build fail until `zh.ts` and `de.ts` have it too.
- Keep regulation names and codes (GPSR, CRA, AI Act...) consistent across languages.
- Legal pages (Impressum, Datenschutz) are German and binding for all locales.

## Deploy on Vercel

Live project: Vercel team **Novawerk**, project `tervero-website`. Every push to `main` deploys to production; other branches get preview URLs.

1. In Vercel, "Add New Project" and import `LengSaeb/tervero-website`.
2. Keep the detected "Astro" preset. Build command `npm run build`, output `dist`.
3. The site URL defaults to `https://tervero.io` (canonical, hreflang, og:url). Set `SITE_URL` only to override it.

## Before going public

- [ ] `src/config.ts`: set `contactEmail` (enables the contact form) and `bookingUrl`
- [ ] Impressum: address, managing director, register court and number, VAT ID (after register entry)
- [ ] Privacy policy: legal review
- [x] `src/config.ts`: `indexable: true` (search indexing on; `/sitemap.xml` and `/robots.txt` are generated)
- [ ] Test in the WeChat in-app browser and on a mid-range Android phone

## Related knowledge

- `LengSaeb/project-draco`: DPP (Digital Product Passport) knowledge base, source for the Insights section.
- `LengSaeb/draco-epr-check`: EPR registration self-check (WeChat mini program + registry verification backend).

## Insights (articles)

Articles live in `src/content/insights/<lang>/<slug>.md` (`en`, `zh`, `de`). The same file name in
several language folders marks translations of one article; a language without the file simply has no
version (hreflang and the language switcher handle that). Front matter (schema in `src/content.config.ts`):

```yaml
title: What VAT registrations does a retailer need in Germany?
description: One or two sentences; used as lead, meta description and in llms.txt.
date: 2027-01-15
updated: 2027-02-01        # optional
service: retail            # retail | compliance | ai
summary:                   # "In brief" box, answer first
  - ...
sources:                   # official sources, listed at the end and as citations
  - title: Bundeszentralamt für Steuern
    url: https://www.bzst.de/
draft: true                # optional; drafts show in `npm run dev` only
```

The list page `/<lang>/insights/` and the "Insights" navigation link appear only for languages with at
least one published article. Articles are added to the sitemap, `llms.txt` and get Article JSON-LD.

## Newsletter (Brevo)

Visitors can subscribe to Insights in the footer and under every article. The form posts to the
Vercel Function `api/subscribe.ts`, which starts Brevo's double opt-in; confirmed subscribers land
in the Brevo list of their language and then on `/<lang>/newsletter/confirmed/`.

When an article is published (pushed to `main` and not a draft), `.github/workflows/newsletter.yml`
runs `scripts/send-newsletter.ts`, which schedules a Brevo campaign to that language's list 20 minutes
later (time for the deploy). Each article is mailed once per language; editing it later sends nothing.
Run the workflow manually with `test_email` to send yourself a test.

Setup: fill `site.newsletter` in `src/config.ts` (list IDs, double opt-in template IDs, verified
sender) and set `enabled: true`; add `BREVO_API_KEY` to the Vercel project environment and to the
GitHub repository secrets.
