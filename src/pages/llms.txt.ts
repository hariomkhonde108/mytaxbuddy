import { entries } from '../lib/discovery';
import { brandDescription } from '../lib/brand';
import type { APIRoute } from 'astro';
export const GET: APIRoute = ({site}) => new Response('# MyTaxBuddy\n\n> ' + brandDescription + '\n\n## Tools and references\n\n' +
  entries.map(entry => '- [' + entry.title + '](' + new URL(entry.path,site).href + '): ' + entry.desc).join('\n') + '\n',
  {headers:{'Content-Type':'text/plain; charset=utf-8'}});
