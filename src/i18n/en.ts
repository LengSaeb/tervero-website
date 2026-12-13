// English is the default locale and the source of the content shape.
// zh.ts and de.ts must provide the same keys (enforced by the Dictionary type).

const en = {
  meta: {
    title: 'Tervero: retail operations, ongoing compliance and AI deployment in Europe',
    // Search-result titles (the <title> tag) for inner pages; " · Tervero" is appended.
    titles: {
      services: 'Consulting services in Europe: retail, compliance, AI',
      retail: 'Retail expansion in Europe: entity, locations, VAT, PSP',
      compliance: 'Ongoing EU compliance: GPSR, CRA, AI Act, EPR',
      ai: 'AI deployment: AI agents in production, AI Act ready',
      engagement: 'How we engage: projects, FDE and ongoing support',
      about: 'About Tervero, consulting and delivery firm in Berlin',
      contact: 'Contact Tervero in Berlin',
    },
    description:
      'Retail business operation and deployment, ongoing EU compliance and AI deployment for companies doing business in Europe. Consultants and engineers based in Berlin.',
  },
  nav: {
    services: 'Services',
    engagement: 'How we engage',
    about: 'About',
    contact: 'Contact',
    menu: 'Open menu',
    close: 'Close menu',
    skip: 'Skip to content',
    language: 'Language',
  },
  cta: {
    book: 'Book a 30-min call',
    contact: 'Get in touch',
    services: 'See how each service works',
    servicesShort: 'Our services',
    engagement: 'How we engage',
    more: 'Learn more',
    about: 'About Tervero',
  },
  home: {
    h1: 'Your operations, compliance and AI team in Europe.',
    caption: 'Consulting and delivery in Europe',
    lead: 'Tervero helps companies establish, operate and grow their business in Europe. We set up entities and locations, keep tax, payments and regulation in order as rules change, and put AI to work in day-to-day operations.',
    servicesPanel: 'What we do',
    proof: ['Based in Berlin', 'English, German and Chinese', 'Consultants and engineers in one team', 'Scope and price agreed in writing'],
    servicesCaption: 'Services',
    servicesTitle: 'Three services, one team from plan to operation.',
    servicesLead: 'Each service starts with advice and a written plan. Then our consultants and engineers carry it out with your team.',
    whyCaption: 'Why Tervero',
    whyTitle: 'Advice you can act on, delivery you can rely on.',
    why: [
      { t: 'One team, plan to operation', d: 'The consultants who map the rules work alongside the engineers who change the systems. Nothing gets lost in a handover.' },
      { t: 'Engineers inside your team', d: 'Our engineers work on your real systems and stay until things run, then hand over with documentation and training.' },
      { t: 'Three working languages', d: 'We work in English, German and Chinese, with your headquarters, your partners in Europe and the authorities.' },
      { t: 'Fixed scope, in writing', d: 'Every project starts with a 30-minute diagnosis. Scope, milestones and price are agreed before work starts.' },
    ],
    engageCaption: 'Approach',
    engageTitle: 'How a project runs.',
    engageLead: 'Project-based. Scope, milestones and price agreed in writing up front.',
    aboutCaption: 'About us',
    aboutTitle: 'A Berlin firm for companies doing business in Europe.',
    topicsCaption: 'Topics',
    topicsTitle: 'Quick access to our expertise.',
    topics: [{ t: 'Company formation', k: 'retail' as const }, { t: 'Site selection', k: 'retail' as const }, { t: 'VAT and OSS', k: 'retail' as const }, { t: 'E-invoicing', k: 'retail' as const }, { t: 'Payment providers (PSP)', k: 'retail' as const }, { t: 'Fiscal tills (TSE)', k: 'retail' as const }, { t: 'GPSR', k: 'compliance' as const }, { t: 'Cyber Resilience Act', k: 'compliance' as const }, { t: 'Packaging and EPR', k: 'compliance' as const }, { t: 'AI Act', k: 'ai' as const }, { t: 'AI agents in operations', k: 'ai' as const }],
    ctaTitle: 'Talk to our consultants.',
    ctaText: 'Tell us what you are planning in Europe. In a first 30-minute call we assess where you stand and suggest the next steps.',
  },
  services: {
    retail: {
      title: 'Retail business operation & deployment',
      tag: 'Entity, locations, tax and payments',
      short: 'We take your retail brand into Europe: setting up the legal entity, choosing and expanding locations based on geographic data, and keeping tax and payments (PSP) compliant across EU countries.',
      advise: ['Market entry and entity structure in Europe', 'Location strategy based on geographic and market data', 'Tax and payment set-up across EU countries (VAT, OSS, PSP)'],
      deliver: ['Legal entity set up, registered and ready to trade', 'Location shortlist with catchment and competitor analysis', 'VAT registrations, filings and fiscal till compliance', 'Payment service providers selected and integrated'],
    },
    compliance: {
      title: 'Ongoing compliance',
      tag: 'Kept current, not checked once',
      short: 'EU rules keep changing. We identify which apply to your products and business, handle what they require, and keep documents, registrations and systems current as rules and products change.',
      advise: ['Applicable rules and gap assessment', 'Compliance roadmap and priorities', 'Monitoring of rule changes (GPSR, CRA, AI Act, EPR)'],
      deliver: ['Technical files, declarations and labels', 'Registrations, filings and EU representatives', 'Requirements built into processes and systems', 'Regular reviews and updates as rules change'],
    },
    ai: {
      title: 'AI deployment',
      tag: 'Into the systems you already run',
      short: 'We put AI agents to work inside the systems you already run, with monitoring, evaluation and the controls the EU AI Act requires.',
      advise: ['Use-case selection and feasibility', 'Architecture, data and AI Act design'],
      deliver: ['AI agents integrated into existing production systems', 'Assistants, document processing and automation in live workflows', 'Monitoring, evaluation and rollback in production'],
    },
  },
  servicesPage: {
    title: 'Services',
    lead: 'Each service has two parts. First we advise and agree the plan and scope with you in writing. Then our consultants and engineers carry it out.',
    advise: 'Advise',
    deliver: 'Deliver',
  },
  engagement: {
    title: 'How we engage',
    lead: 'We work on a project basis. Every project starts with a 30-minute diagnosis, and scope, milestones and price are agreed in writing before work starts. There are three ways to work with us, depending on where you are.',
    fitLabel: 'Suits',
    billingLabel: 'Billing',
    models: [
      { t: 'Project delivery', d: 'A fixed scope from diagnosis to go-live, delivered by our consultants and engineers.', fit: 'One clear goal, such as getting a product line compliant or a system into production.', billing: 'Fixed price per project' },
      { t: 'FDE project', d: 'Our forward-deployed engineers embed in your team, deliver against agreed goals and milestones, and hand the system and know-how over to your team.', fit: 'Engineering work that has to be built, integrated or deployed inside your existing systems.', billing: 'Priced per project phase' },
      { t: 'Support after go-live', d: 'We keep systems, documents and processes up to date as rules and products change.', fit: 'Products and systems already on the EU market.', billing: 'Monthly retainer' },
    ],
  },
  // Partners and past work. Only facts the founders confirmed; add descriptions, links and logos as they are supplied.
  work: {
    caption: 'Work',
    title: 'Partners and projects.',
    lead: 'Partners we work with and projects we have worked on.',
    items: [
      { name: 'Novawerk', kind: 'Partner · AI in operations', d: 'An open, non-profit community. We built the AI agents that run its day-to-day work: drafting emails, preparing meetings and keeping the task board in order. Nothing goes out until a member has approved it.', url: 'https://novawerk.io', logo: '/logos/novawerk.svg' },
      { name: 'Aaden POS', kind: 'Project · AI in operations', d: 'Point-of-sale system for retail and restaurants in Europe. We deployed several AI agents in Aaden’s day-to-day operations, lowering operating and automation costs.', url: 'https://aaden-pos.com', logo: '/logos/aaden.png' },
      { name: 'Lengsaeb Booking', kind: 'Our product · Compliance and AI', d: 'Tickets, till and loyalty for leisure venues such as trampoline parks and climbing gyms, compliant with German till rules (TSE, DSFinV-K). We are building an AI phone assistant for it that answers calls, handles questions and books directly into the system.', url: 'https://site.lengsaeb.com', logo: '/logos/lengsaeb.svg' },
    ],
  },
  steps: [
    { t: 'Diagnose', d: '30-minute call on goals and constraints' },
    { t: 'Plan', d: 'Scope, architecture and price, in writing' },
    { t: 'Deliver', d: 'Our consultants and engineers work with your team' },
    { t: 'Support', d: 'Handover, training and iteration' },
  ],
  about: {
    title: 'About Tervero',
    lead: 'Tervero (泰帆诺) is a consulting and delivery firm based in Berlin, working with companies that sell, operate or expand in the EU.',
    paras: [
      'We work in English, German and Chinese and talk directly with your headquarters, your partners in Europe and the authorities.',
    ],
    factsTitle: 'At a glance',
    facts: [
      ['Company', 'Tervero UG (haftungsbeschränkt)'],
      ['Based in', 'Berlin, Germany'],
      ['Working languages', 'English, German, Chinese'],
      ['What we do', 'Retail operations, ongoing compliance, AI deployment'],
    ],
  },
  contact: {
    title: 'Contact',
    lead: 'Tell us briefly about your product and target markets. We reply within two working days.',
    name: 'Name',
    company: 'Company',
    email: 'Email',
    product: 'Service you are interested in',
    markets: 'Target markets',
    message: 'What do you need?',
    send: 'Send',
    privacy: 'We only use your details to answer your request. See the privacy policy.',
    pending: 'The contact form will go live with our company email address. Until then, please reach us through the person who referred you.',
    bookTitle: 'Prefer a call?',
    bookText: 'Book a 30-minute call directly in our calendar.',
  },
  consent: {
    text: 'We would like to use Google Analytics cookies to understand how visitors use this site. They are only set if you agree.',
    accept: 'Accept',
    decline: 'Decline',
    more: 'Privacy policy',
    settings: 'Cookie settings',
  },
  legal: {
    heading: 'Legal',
    impressum: 'Legal notice',
    privacy: 'Privacy policy',
    germanBinding: 'The German version of this page is legally binding.',
    draft: 'Draft. Company details will be completed after commercial register entry.',
  },
  footer: {
    tagline: 'Retail operations, ongoing compliance and AI deployment for companies doing business in the EU.',
  },
  notFound: { title: 'Page not found', text: 'This page does not exist.', home: 'Back to home' },
};

export default en;
export type Dictionary = typeof en;
