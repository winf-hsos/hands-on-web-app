import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { loadKnowledge } from '../src/build/load.mjs';
import { validate } from '../src/build/validate.mjs';
import { createSite } from '../src/build/site.mjs';
import { paths, projects } from '../src/templates/pages.mjs';

const knowledge = loadKnowledge(join(import.meta.dirname, '..', 'knowledge'));
validate(knowledge);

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
