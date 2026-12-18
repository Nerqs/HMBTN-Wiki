import { searchDocs, langPaths } from '../../lib/site.js';
export const getStaticPaths = langPaths;
export function GET({ params }) {
  return new Response(JSON.stringify(searchDocs(params.lang)), { headers: { 'Content-Type': 'application/json' } });
}
