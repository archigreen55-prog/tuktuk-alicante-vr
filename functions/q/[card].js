// The only code of the game's own address (Cloudflare Pages: the files of the game are served there as they are, docs/address.md): /q/<card> of a printed card leads on
// to the game in the guest's language, by the same table as on the Worker's address (server/links.js). The sums live in the Worker, so the scan is passed on to it with the
// two things it judges by: which browser asks and whether a person opens the page. If the Worker does not answer, the guest still gets to the game, only the scan is lost.
import { SERVER, follow } from '../../server/links.js';

export function onRequest({ request, params, waitUntil }) {
  const [, to] = follow(params.card), headers = {};
  for (const h of ['user-agent', 'sec-fetch-mode']) if (request.headers.has(h)) headers[h] = request.headers.get(h);
  if (request.method === 'GET') waitUntil(fetch(`${SERVER}/q/${encodeURIComponent(params.card)}`, { headers, redirect: 'manual' }).catch(() => {}));
  return new Response(null, { status: 302, headers: { location: to, 'cache-control': 'no-store' } });
}
