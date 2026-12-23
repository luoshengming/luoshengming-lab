import type { Handle } from '@sveltejs/kit/hooks';

const FALLBACK_TITLE = '<title>探索工作台 · Luo Lab</title>';

/**
 * `app.html` carries a default `<title>` so the static template is complete;
 * every rendered page sets its own title via `SEO.svelte`. Drop the fallback
 * when the page already emitted a title so the output keeps one `<title>`.
 */
export const handle: Handle = ({ event, resolve }) => {
  let pageHasTitle = false;
  return resolve(event, {
    transformPageChunk: ({ html }) => {
      const withoutFallback = html.replace(FALLBACK_TITLE, '');
      const hasTitle = pageHasTitle || withoutFallback.includes('<title');
      if (hasTitle) pageHasTitle = true;
      return hasTitle ? withoutFallback : html;
    },
  });
};
