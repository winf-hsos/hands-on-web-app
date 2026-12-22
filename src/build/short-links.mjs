// Short links from the four-digit codes: /4821 leads to the page with that
// code in the language of the browser, /de/4821 and /en/4821 to a fixed one.
// With /play behind it, the link of a deck or a video opens just that (play.mjs).
// The site is static, so every address is a small page that forwards.
import { html, raw, plainText } from './html.mjs';

/** The page that forwards; `urls` has the target per language, the first one is the fallback. */
export function forwardPage(name, urls) {
  const title = plainText(name);
  const [fallback] = Object.values(urls);
  // keeps ?… and #…, such as a slide number or a heading
  const script = `const u=${JSON.stringify(urls)},l=(navigator.languages||[navigator.language]).map(x=>x.slice(0,2).toLowerCase()).find(x=>u[x]);t=u[l]||${JSON.stringify(fallback)};location.replace(t+(t.includes('?')?location.search.replace('?','&'):location.search)+location.hash)`;
  return `<!doctype html>${html`<html><head><meta charset="utf-8"><title>${title}</title><meta name="robots" content="noindex"><link rel="canonical" href="${fallback}">
<script>${raw(script)}</script>
<noscript><meta http-equiv="refresh" content="0; url=${fallback}"></noscript>
</head><body><p>${Object.entries(urls).map(([lang, url]) => html`<a href="${url}" hreflang="${lang}">${title} (${lang})</a> `)}</p></body></html>`}\n`;
}

/**
 * All short links of a site as [path, page].
 * @param docs { code, title: { de, en }, url: { de, en }, play?: { de, en } } per page
 * @param base '' for the public site, '/drafts' for the one with drafts
 */
export function shortLinks(docs, base = '') {
  const links = (path, title, url) => {
    const langs = Object.keys(url);
    return [
      [`${base}/${path}/`, forwardPage(title[langs[0]], url)],
      ...langs.map((lang) => [`${base}/${lang}/${path}/`, forwardPage(title[lang], { [lang]: url[lang] })]),
    ];
  };
  return docs.flatMap(({ code, title, url, play }) => [...links(code, title, url), ...(play ? links(`${code}/play`, title, play) : [])]);
}
