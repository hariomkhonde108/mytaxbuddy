import type { APIRoute } from 'astro';
const agents = ['*','Googlebot','Bingbot','OAI-SearchBot','GPTBot','ChatGPT-User','ClaudeBot','Claude-SearchBot','Claude-User','PerplexityBot','Perplexity-User','Google-Extended','Applebot-Extended','CCBot'];
export const GET: APIRoute = ({site}) => new Response(agents.map(agent => 'User-agent: ' + agent + '\nAllow: /').join('\n\n') + '\n\nSitemap: ' + new URL('/sitemap.xml',site).href + '\n');
