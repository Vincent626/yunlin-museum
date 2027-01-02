// Link previews: apps such as LINE read the page without running scripts, so a shared
// ?town= link needs its own title and image in the HTML. Everything else passes through.
import { townPreview } from '../src/utils/townShare.js';

export async function onRequestGet({ request, next }) {
  const url = new URL(request.url);
  const preview = townPreview(url.searchParams.get('town'), url.origin);
  const page = await next();
  if (!preview || !(page.headers.get('content-type') || '').includes('text/html')) return page;

  const set = (attr, value) => ({ element: (el) => void el.setAttribute(attr, value) });
  const meta = (name, value) => [`meta[property="og:${name}"], meta[name="twitter:${name}"]`, set('content', value)];
  const html = [
    ['title', { element: (el) => void el.setInnerContent(preview.title) }],
    ['link[rel="canonical"]', set('href', preview.guideUrl)],
    ['meta[name="description"]', set('content', preview.description)],
    ['meta[property="og:url"]', set('content', preview.url)],
    ['meta[property="og:image:alt"]', set('content', preview.imageAlt)],
    meta('title', preview.title),
    meta('description', preview.description),
    meta('image', preview.image)
  ].reduce((rewriter, [selector, handler]) => rewriter.on(selector, handler), new HTMLRewriter());

  const res = new Response(page.body, page);
  // The original tag describes the unchanged page.
  res.headers.delete('etag');
  return html.transform(res);
}
