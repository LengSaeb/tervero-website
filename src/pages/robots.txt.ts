import type { APIRoute } from 'astro';
import { site as cfg } from '../config';

// Search engines and AI answer engines are welcome: being cited by ChatGPT, Perplexity,
// Claude, Gemini and Google AI Overviews is part of how clients find us. The named
// user agents are already covered by "*", but listing them makes the intent explicit.
const aiAgents = [
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'Google-Extended', 'Applebot', 'Applebot-Extended',
  'Bingbot', 'CCBot', 'DuckAssistBot', 'meta-externalagent', 'MistralAI-User',
];

export const GET: APIRoute = ({ site }) => {
  const body = cfg.indexable
    ? [
        'User-agent: *',
        'Allow: /',
        '',
        ...aiAgents.flatMap((a) => [`User-agent: ${a}`, 'Allow: /', '']),
        `Sitemap: ${new URL('/sitemap.xml', site).href}`,
        '',
      ].join('\n')
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
