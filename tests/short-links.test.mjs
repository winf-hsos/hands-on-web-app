// The four-digit codes as addresses: /4821, /de/4821 and /en/4821.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shortLinks, forwardPage } from '../src/build/short-links.mjs';

const doc = { code: 4821, title: { de: 'Werte & `select()`', en: 'Values' }, url: { de: '/cs/de/items/v/', en: '/cs/en/items/v/' } };

/** Runs the script of a page as a browser would and returns where it leads. */
function follow(page, languages, search = '', hash = '') {
  let target;
  const script = /<script>(.*?)<\/script>/s.exec(page)[1];
  new Function('navigator', 'location', script)({ languages }, { search, hash, replace: (url) => (target = url) });
  return target;
}

test('every code has one address by browser language and one per language', () => {
  assert.deepEqual(shortLinks([doc]).map(([path]) => path), ['/4821/', '/de/4821/', '/en/4821/']);
  assert.deepEqual(shortLinks([doc], '/drafts').map(([path]) => path), ['/drafts/4821/', '/drafts/de/4821/', '/drafts/en/4821/']);
});

test('the first known language of the browser decides, German is the fallback', () => {
  const [[, any], [, de], [, en]] = shortLinks([doc]);
  assert.equal(follow(any, ['en-US', 'de']), doc.url.en);
  assert.equal(follow(any, ['fr', 'en']), doc.url.en);
  assert.equal(follow(any, ['de-DE', 'en']), doc.url.de);
  assert.equal(follow(any, ['fr']), doc.url.de);
  assert.equal(follow(de, ['en']), doc.url.de);
  assert.equal(follow(en, ['de']), doc.url.en);
});

test('slide numbers and headings are kept, titles are escaped', () => {
  const page = forwardPage(doc.title.de, doc.url);
  assert.equal(follow(page, ['de'], '?slide=3', '#part'), '/cs/de/items/v/?slide=3#part');
  assert.match(page, /<title>Werte &amp; select\(\)<\/title>/);
});
