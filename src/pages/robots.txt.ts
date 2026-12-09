import type { APIRoute } from 'astro';
import { site as cfg } from '../config';

export const GET: APIRoute = ({ site }) => {
  const body = cfg.indexable
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
