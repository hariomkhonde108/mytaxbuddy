import { pages } from '../lib/pages';
import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ site }) => new Response(
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  ['', ...pages.map(page => page.slug), 'about', 'privacy', 'methodology', 'disclaimer'].map(slug => '<url><loc>' + new URL(slug ? '/' + slug + '/' : '/', site).href + '</loc></url>').join('') + '</urlset>',
  { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
);
