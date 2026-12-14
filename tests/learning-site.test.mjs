import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadKnowledge } from '../src/build/load.mjs';
import { validate } from '../src/build/validate.mjs';
import { createSite } from '../src/build/site.mjs';
import { paths, projects, finder } from '../src/templates/pages.mjs';
import { chooser } from '../src/templates/layout.mjs';
import { resumeTarget } from '../src/client/resume.js';
import { isReference } from '../src/build/types.mjs';

const knowledge = loadKnowledge(join(import.meta.dirname, '..', 'knowledge'));
validate(knowledge);

test('one catalogue field before the subjects, open modules and a hidden resume link', () => {
  for (const [lang, base] of [['de', ''], ['en', '/drafts']]) {
    const site = createSite(knowledge, null, base);
    const courses = site.courses.map((c) => ({ title: site.localize(c, lang).title, url: site.url(c, lang) }));
    const page = String(chooser({ lang, areas: [], asset: (name) => name, base, courses, finder: finder(site, lang, { areas: true }) }));
    const main = page.split('</main>')[0];
    assert.equal(main.match(/name="q"/g)?.length, 1);
    assert.ok(main.includes('form="finder"'));
    assert.ok(main.indexOf('name="q"') < main.indexOf('chooser-areas'));
    for (const course of courses) assert.ok(main.includes('href="' + course.url + '"'));
    assert.match(main, /id="resume" hidden/);
    assert.match(String(finder(site, lang)), /name="q"/);
  }
});

test('Continue stays local to the available content and skips completed or ambiguous routes', () => {
  const [a, b, c] = ['a', 'b', 'c'].map((id) => ({ id, title: id, url: '/de/' + id }));
  const path = { title: 'Path', required: ['a', 'b', 'c'] };
  const index = { items: [a, b, c], paths: [path] };
  const seen = '2026-12-01';
  const done = { seen, done: seen };
  assert.equal(resumeTarget({ items: {} }, index), undefined);
  assert.equal(resumeTarget({ items: { a: { seen }, b: { seen } }, lastItem: 'a' }, index), a);
  assert.equal(resumeTarget({ items: { a: { seen }, old: { seen: '2026-12-03' } } }, index), a);
  const started = { items: { a: done, b: done }, lastItem: 'b' };
  assert.deepEqual(resumeTarget(started, index), { ...c, path: 'Path', completed: 2, total: 3 });
  assert.equal(resumeTarget(started, { ...index, paths: [path, { required: ['b', 'a'] }] }), undefined);
  assert.equal(resumeTarget({ items: { a: done, b: done, c: done }, lastItem: 'c' }, index), undefined);
});

test('Continue skips reference material such as terms, data sets and slides', () => {
  const lesson = { id: 'lesson', title: 'Lesson', url: '/de/lesson' };
  const term = { id: 'term', title: 'Term', url: '/de/term', reference: true };
  const index = { items: [lesson, term], paths: [] };
  const seen = '2026-12-01';
  assert.equal(resumeTarget({ items: { lesson: { seen }, term: { seen: '2026-12-02' } }, lastItem: 'term' }, index), lesson);
  assert.equal(resumeTarget({ items: { term: { seen } } }, index), undefined);
  assert.ok(isReference({ type: 'term' }));
  assert.ok(isReference({ type: ['slides', 'dataset'] }));
  assert.ok(!isReference({ type: ['lesson', 'slides'] }));
});

test('the embedded halving diagram belongs to its quiz, including in draft previews', () => {
  for (const prefix of ['', '/drafts']) {
    const cs = createSite(knowledge, 'cs', prefix);
    const quiz = cs.item.get('problem-decomposition-quiz');
    for (const lang of ['en', 'de']) {
      const expected = cs.url(quiz, lang) + 'media/halving-search.svg';
      assert.ok(cs.embedBody(quiz, lang).includes('src="' + expected + '"'));
      for (const file of Object.values(cs.quizFiles(quiz, lang))) {
        assert.match(file.text, /51–100, 51–75, 64–75/);
        assert.doesNotMatch(file.text, /halving-search\.svg/);
      }
    }
  }
});

test('repeated teaching placements keep their links but receive one credit', () => {
  const ds = createSite(knowledge, 'ds');
  const course = ds.course.get('exploratory-data-analysis');
  const required = ds.courseSteps(course).filter((s) => !s.optional).map((s) => s.id);
  assert.deepEqual(ds.requiredItems(course), [...new Set(required)]);
});

test('empty collections lead to available content instead of offering view switches', () => {
  const ai = { ...createSite(knowledge, 'ai'), paths: [], projects: [] };
  for (const page of [paths, projects]) {
    for (const lang of ['de', 'en']) {
      const body = String(page(ai, lang).content);
      assert.ok(body.includes(ai.link(lang, 'items')));
      assert.ok(body.includes(ai.link(lang, 'courses')));
      assert.doesNotMatch(body, /list-bar/);
    }
  }
});
