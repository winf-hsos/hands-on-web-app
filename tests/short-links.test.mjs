// The four-digit codes as addresses: /4821, /de/4821 and /en/4821.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { shortLinks, forwardPage } from '../src/build/short-links.mjs';
import { playUrl } from '../src/build/play.mjs';
import { loadKnowledge } from '../src/build/load.mjs';
import { validate } from '../src/build/validate.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', 'knowledge');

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

test('a deck or a video has a second link that opens it at once', () => {
  const deck = { ...doc, play: { de: '/decks/v/v.html', en: '/decks/v/v.html' } };
  const links = Object.fromEntries(shortLinks([deck]));
  assert.deepEqual(Object.keys(links), ['/4821/', '/de/4821/', '/en/4821/', '/4821/play/', '/de/4821/play/', '/en/4821/play/']);
  assert.equal(follow(links['/4821/play/'], ['de'], '?slide=12'), '/decks/v/v.html?slide=12');
  assert.equal(follow(forwardPage('T', { de: 'https://y.t/watch?v=1' }), ['de'], '?t=5'), 'https://y.t/watch?v=1&t=5');
});

test('the direct link is the deck, or the video in the language of the page', () => {
  const knowledge = loadKnowledge(ROOT);
  validate(knowledge); // finds the lead file of every item
  const { sections } = knowledge;
  const url = (id, lang) => playUrl(sections.content.find((d) => d.id === id), lang, '/p/');
  assert.equal(url('data-transformation-slides', 'de'), '/decks/data-transformation-slides/data-transformation-with-r-and-dplyr.html');
  assert.equal(url('six-table-verbs', 'de'), '/p/media/six-table-verbs.de.mp4');
  assert.equal(url('six-table-verbs', 'en'), '/p/media/six-table-verbs.en.mp4');
  assert.equal(url('geh-aufs-ganze', 'de'), 'https://www.youtube.com/watch?v=hXlsPGlAqbM&t=77s');
  assert.equal(url('data-transformation-basics', 'de'), null);
});
