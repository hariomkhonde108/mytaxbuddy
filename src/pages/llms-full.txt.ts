import { pages } from '../lib/pages';
import { learning } from '../lib/learning';
import { brandDescription } from '../lib/brand';
import type { APIRoute } from 'astro';
export const GET: APIRoute = ({site}) => new Response('# MyTaxBuddy\n\n> ' + brandDescription + '\n\nMethodology: ' + new URL('/methodology/',site).href + '\n\n' +
  [...pages.map(p => '## ' + p.title + '\n\n' + new URL('/' + p.slug + '/',site).href + '\n\n' + [p.desc,p.formula,p.example,p.q,p.a].join('\n\n')),
   ...learning.map(p => '## ' + p.title + '\n\n' + new URL('/learn/' + p.slug + '/',site).href + '\n\n' + [p.description,p.body,...p.rows.map(row=>row.join(' — ')),p.source].join('\n\n'))].join('\n\n') + '\n',
  {headers:{'Content-Type':'text/plain; charset=utf-8'}});
