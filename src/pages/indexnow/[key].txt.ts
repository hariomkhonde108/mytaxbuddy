import type { APIRoute } from 'astro';
export function getStaticPaths() {
  const key = process.env.INDEXNOW_KEY;
  return key && /^[A-Za-z0-9-]{8,128}$/.test(key) ? [{params:{key}}] : [];
}
export const GET: APIRoute = ({params}) => new Response(params.key + '\n',{headers:{'Content-Type':'text/plain; charset=utf-8'}});
