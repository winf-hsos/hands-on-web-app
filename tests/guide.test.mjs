// Guides: questions first, then the steps that fit (build/guide.mjs, client/guide.js).
// Usage: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown } from '../src/build/markdown.mjs';
import { parseWhen, meets, initialAnswers, complete } from '../src/client/guide-model.js';
import { choicesProblems, conditionProblems, whenLabel } from '../src/build/guide.mjs';

const choices = [
  { id: 'tool', question: 'Womit?', multiple: true, options: { opencode: 'OpenCode', positron: 'Positron' } },
  { id: 'os', question: 'Welches?', options: { windows: 'Windows', mac: 'macOS' } },
];
const render = (md) => renderMarkdown(md, { lang: 'de', resolve: () => null, guide: choices });

test('a condition holds when every question it names has one of its answers', () => {
  const when = parseWhen('tool=opencode os=mac,windows');
  assert.deepEqual(when, { tool: ['opencode'], os: ['mac', 'windows'] });
  assert.ok(meets(when, { tool: ['positron', 'opencode'], os: ['mac'] }));
  assert.ok(!meets(when, { tool: ['positron'], os: ['mac'] }));
  assert.ok(!meets(when, { tool: ['opencode'] }), 'an open question meets nothing');
  assert.equal(parseWhen('tool:opencode'), null);
  assert.equal(whenLabel(when, choices), 'OpenCode · macOS / Windows');
});

test('answers come from the address first, then from earlier guides, and only allowed ones count', () => {
  const answers = initialAnswers(choices, '?tool=positron,nonsense', { tool: ['opencode'], os: ['mac', 'windows'], other: ['x'] });
  assert.deepEqual(answers, { tool: ['positron'], os: ['mac'] });
  assert.ok(complete(choices, answers));
  assert.ok(!complete(choices, { tool: ['opencode'] }));
});

test('every ## section becomes a step, the text before it the introduction, and conditions mark their parts', () => {
  const html = render(
    [
      'Worum es geht.',
      '',
      '## Schlüssel holen',
      '',
      'Für alle.',
      '',
      '## OpenCode umstellen {when tool=opencode}',
      '',
      '> [!WHEN os=mac]',
      '> Im Terminal.',
      '',
      '### Nur Windows {when os=windows}',
      '',
      'Text.',
      '',
      '### Danach',
      '',
      'Wieder für alle in OpenCode.',
    ].join('\n'),
  );
  assert.match(html, /^<div class="guide-intro"><p>Worum es geht\.<\/p><\/div>/);
  assert.equal((html.match(/<section class="guide-step"/g) ?? []).length, 2);
  assert.match(html, /<section class="guide-step" data-when="tool=opencode"><h2 id="opencode-umstellen">OpenCode umstellen<\/h2><p class="guide-when">Nur für OpenCode<\/p>/);
  assert.match(html, /<div class="guide-part" data-when="os=mac"><p class="guide-when">Nur für macOS<\/p>\s*<p>Im Terminal\.<\/p>/);
  assert.match(html, /<div class="guide-part" data-when="os=windows"><h3 id="nur-windows">Nur Windows<\/h3><p class="guide-when">Nur für Windows<\/p>\s*<p>Text\.<\/p>\s*<\/div>\s*<h3 id="danach">/);
});

test('choices and conditions are checked against each other', () => {
  assert.deepEqual(choicesProblems(choices), []);
  assert.deepEqual(choicesProblems([{ id: 'OS', question: '', options: { a: 'A' } }]), [
    'question 1: id must be lowercase, as tool or os',
    'question 1: question is missing',
    'question 1: expected at least two options as key: label',
  ]);
  const body = '## A {when tool=vscode}\n\n> [!WHEN shell=bash]\n> x\n\n```text\n## B {when nonsense}\n```\n\n## C {when tool}\n';
  assert.deepEqual(conditionProblems(body, choices), [
    'condition "tool=vscode": question tool has no option vscode',
    'condition "shell=bash": there is no question shell',
    'condition "tool": is not of the form id=value or id=value,value',
  ].map((p) => p.replace('"tool": is', '"tool" is')));
});
