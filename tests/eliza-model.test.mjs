// ELIZA without the page (client/eliza-model.js): the DOCTOR script reads
// without errors, the machine walks through a conversation like the one in
// Weizenbaum's paper, and a broken script says in which line it breaks.
// Usage: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DOCTOR, parseScript, createEliza, decompose, tokenize } from '../src/client/eliza-model.js';

const doctor = () => {
  const { script, errors, warnings } = parseScript(DOCTOR);
  assert.deepEqual(errors, []);
  assert.deepEqual(warnings, []);
  return createEliza(script);
};

test('a pattern cuts a sentence into numbered parts, one per element', () => {
  const { script } = parseScript('key: you\n  decomp: * you * me\n    reasmb: x');
  const parts = decompose(tokenize('It seems that you hate me'), script.keys.get('you').decomps[0].pattern);
  assert.deepEqual(parts.map((p) => p.join(' ')), ['it seems that', 'you', 'hate', 'me']);
  assert.equal(decompose(tokenize('you hate him'), script.keys.get('you').decomps[0].pattern), null);
});

test('the DOCTOR script answers a conversation like the one in the paper', () => {
  const eliza = doctor();
  const talk = (line) => eliza.respond(line);
  assert.equal(talk('Men are all alike.').text, 'In what way?');
  assert.equal(talk("They're always bugging us about something or other.").text, 'Can you think of a specific example?');
  const boyfriend = talk('Well, my boyfriend made me come here.');
  assert.equal(boyfriend.text, 'Your boyfriend made you come here?');
  assert.ok(boyfriend.trace.stored, 'a sentence with "my" goes into memory');
  assert.equal(talk("He says I'm depressed much of the time.").text, 'I am sorry to hear that you are depressed.');
  assert.equal(talk('I need some help, that much seems certain.').text, 'What would it mean to you if you got some help?');
  assert.equal(talk('My mother takes care of me.').text, 'Tell me more about your family.');
  assert.equal(talk('My mother takes care of me.').text, 'Who else in your family takes care of you?');
  const like = talk('You are like my father in some ways.');
  assert.equal(like.text, 'What resemblance do you see?');
  assert.deepEqual(like.trace.steps.map((s) => s.key), ['like', 'alike']);
  assert.equal(talk("You are not very aggressive but I think you don't want me to notice that.").text, 'What makes you think I am not very aggressive?');
  assert.equal(talk("You don't argue with me.").text, "Why do you think I don't argue with you?");
  const bullies = talk('Bullies.');
  assert.equal(bullies.trace.source, 'memory');
  assert.equal(bullies.text, "Let's discuss further why your boyfriend made you come here.");
  assert.equal(talk('Goodbye').trace.source, 'quit');
});

test('the keyword with the highest rank wins, and templates take turns', () => {
  const eliza = doctor();
  const r = eliza.respond('I remember my computer');
  assert.deepEqual(r.trace.found.map((f) => f.word), ['computer', 'remember', 'my', 'i']);
  assert.equal(r.text, 'Do computers worry you?');
  assert.equal(eliza.respond('the computer again').text, 'Why do you mention computers?');
});

test('without a keyword ELIZA falls back on xnone', () => {
  const eliza = doctor();
  const r = eliza.respond('Bananas.');
  assert.equal(r.trace.source, 'fallback');
  assert.equal(r.text, "I'm not sure I understand you fully.");
});

test('a broken script names the line', () => {
  const { errors } = parseScript('key: cat 3\n  reasmb: Meow.\nkey: dog x\n  decomp: * @pets *\n    reasmb: (5) goto\nnonsense\nkey: bird\n  decomp: *\n    reasmb: goto fish');
  const lines = errors.map((e) => e.line);
  assert.deepEqual(lines, [1, 2, 3, 4, 5, 6, 9]);
});

test('an edited script changes the answers at once', () => {
  const text = `${DOCTOR}\nkey: cat 20\n  decomp: * my cat *\n    reasmb: Your cat (4)?\n`;
  const { script, errors } = parseScript(text);
  assert.deepEqual(errors, []);
  const r = createEliza(script).respond('My cat ignores me');
  assert.equal(r.text, 'Your cat ignores you?');
  assert.equal(r.trace.steps[0].reasmb.line, text.split('\n').length - 1);
});

test('the copies on the slide of rules-vs-learning-slides equal the platform code', async () => {
  const { readFileSync } = await import('node:fs');
  const deck = new URL('../knowledge/content/rules-vs-learning-slides/slides/demo/', import.meta.url);
  for (const file of ['eliza.js', 'eliza-model.js', 'demo-frame.js']) {
    assert.equal(readFileSync(new URL(file, deck), 'utf8'), readFileSync(new URL(`../src/client/${file}`, import.meta.url), 'utf8'), `${file}: copy it again from src/client/`);
  }
});
