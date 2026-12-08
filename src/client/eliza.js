// ELIZA with editable rules: a conversation with Weizenbaum's DOCTOR script
// (client/eliza-model.js) and, below it, the script itself as text. Under
// every answer a small line says why ELIZA gave it: the keywords it found,
// the one that won by its rank, the pattern that cut the sentence into
// parts, the template that built the answer and the parts that went into it,
// with pronouns swapped. A click on a pattern or a template selects its line
// in the script.
//
// Every change to the script applies at once while it reads without errors;
// with errors, the page names their lines and ELIZA keeps answering with the
// last version that worked. The text stays in this browser (localStorage),
// and one button brings back the original script. Nothing leaves the page.
//
// Written with ```eliza in Markdown (remark-knowledge.mjs); the labels come
// from the page (data-eliza-labels on <body>).
import { keys } from './demo-frame.js';
import { DOCTOR, FALLBACK, parseScript, createEliza } from './eliza-model.js';

const L = JSON.parse(document.body.dataset.elizaLabels ?? '{}');
const STORE = 'hocs.eliza.script';
const SHOWN_ERRORS = 4;
const SUGGESTIONS = ['I am unhappy.', 'My mother takes care of me.', 'I think you hate me.', 'Everybody laughs at me.', 'I remember my first computer.'];

const fill = (text, values) => (text ?? '').replace(/\{(\w+)\}/g, (_, k) => values[k]);
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const load = () => {
  try {
    return localStorage.getItem(STORE);
  } catch {
    return null;
  }
};
const save = (text) => {
  try {
    if (text === DOCTOR) localStorage.removeItem(STORE);
    else localStorage.setItem(STORE, text);
  } catch {
    // a browser without storage keeps the changes until the page closes
  }
};

function setup(box) {
  box.innerHTML = `
    <section class="el-chat" aria-label="${L.conversation}">
      <ol class="el-log" aria-live="polite"></ol>
      <form class="el-say">
        <input class="el-input" type="text" autocomplete="off" spellcheck="false" aria-label="${L.say}" placeholder="${L.placeholder}">
        <button type="submit" class="button">${L.send}</button>
      </form>
      <div class="el-try"><span class="dg-note">${L.try}</span></div>
    </section>
    <details class="el-rules" open>
      <summary>${L.rules}</summary>
      <textarea class="el-script" spellcheck="false" autocomplete="off" aria-label="${L.rules}" wrap="off"></textarea>
      <div class="el-status" aria-live="polite"></div>
      <div class="el-end">
        <button type="button" class="button" data-new>${L.newConversation}</button>
        <button type="button" class="button" data-reset>${L.reset}</button>
        <p class="dg-note">${L.hint}</p>
      </div>
      <details class="el-help">
        <summary>${L.help}</summary>
        <table class="el-syntax"><tbody>${(L.helpRows ?? []).map(([code, text]) => `<tr><td><code>${code}</code></td><td>${text}</td></tr>`).join('')}</tbody></table>
      </details>
    </details>`;

  const $ = (selector) => box.querySelector(selector);
  const log = $('.el-log');
  const input = $('.el-input');
  const area = $('.el-script');
  const status = $('.el-status');
  const rules = $('.el-rules');

  let eliza = null;
  let timer = 0;

  SUGGESTIONS.forEach((text) => {
    const chip = el('button', 'el-chip', text);
    chip.type = 'button';
    chip.addEventListener('click', () => say(text));
    $('.el-try').append(chip);
  });

  /** Selects line `n` of the script and scrolls it into the middle of the field. */
  function showLine(n) {
    rules.open = true;
    const lines = area.value.split('\n');
    const start = lines.slice(0, n - 1).reduce((sum, line) => sum + line.length + 1, 0);
    area.focus({ preventScroll: true });
    area.setSelectionRange(start, start + (lines[n - 1]?.length ?? 0));
    const height = parseFloat(getComputedStyle(area).lineHeight) || 20;
    area.scrollTop = Math.max(0, (n - 1) * height - area.clientHeight / 3);
    area.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  const ref = (text, line) => {
    const button = el('button', 'el-ref', text);
    button.type = 'button';
    button.title = fill(L.line, { line });
    button.addEventListener('click', () => showLine(line));
    return button;
  };

  /** The line under an answer that says how ELIZA came to it. */
  function why(trace) {
    const box = el('div', 'el-why');
    const row = el('p');
    const add = (...nodes) => nodes.forEach((n) => row.append(typeof n === 'string' ? document.createTextNode(n) : n));
    const steps = (list) =>
      list.forEach((step, i) => {
        if (i) add(` → ${L.goto} `, el('b', '', step.key), ' → ');
        add(`${L.pattern} `, ref(step.decomp.source, step.decomp.line), ` → ${L.template} `, ref(step.reasmb.text, step.reasmb.line));
      });
    if (trace.source === 'quit') add(fill(L.quit, { word: trace.quitWord }));
    else if (trace.source === 'rule') {
      const [first] = trace.steps;
      add(`${L.keyword} `, el('b', '', first.key), ` (${L.rank} ${first.rank})`);
      if (trace.found.length > 1) add(` ${fill(L.found, { list: trace.found.map((f) => `${f.word} ${f.rank}`).join(', ') })}`);
      add(' · ');
      steps(trace.steps);
    } else if (trace.source === 'memory') {
      const m = trace.memory;
      add(`${trace.found.length ? L.noFit : L.noKeyword} · ${L.fromMemory} · ${L.pattern} `, ref(`$ ${m.step.decomp.source}`, m.step.decomp.line), ` → ${L.template} `, ref(m.step.reasmb.text, m.step.reasmb.line));
    } else if (trace.source === 'fallback') {
      add(`${trace.found.length ? L.noFit : L.noKeyword} · ${L.fallback} `);
      if (trace.steps.length) add(ref(trace.steps[0].reasmb.text, trace.steps[0].reasmb.line));
    }
    box.append(row);
    for (const part of trace.parts ?? []) {
      const p = el('p', 'el-part', fill(L.part, { n: part.n, words: part.words }));
      if (part.swapped !== part.words) p.append(` → ${fill(L.swapped, { swapped: part.swapped })}`);
      box.append(p);
    }
    if (trace.stored) box.append(el('p', 'el-part', fill(L.stored, { text: trace.stored.text })));
    return box;
  }

  function post(who, text, trace) {
    const item = el('li', who === 'eliza' ? 'el-eliza' : 'el-person');
    item.append(el('span', 'el-who', who === 'eliza' ? L.eliza : L.you), el('p', 'el-text', text || '…'));
    if (trace) item.append(why(trace));
    log.append(item);
    log.scrollTop = log.scrollHeight;
  }

  function say(text) {
    const sentence = text.trim();
    if (!sentence || !eliza) return;
    post('person', sentence);
    const answer = eliza.respond(sentence);
    post('eliza', answer.text, answer.trace);
  }

  function newConversation() {
    log.replaceChildren();
    if (eliza) {
      eliza = createEliza(current);
      post('eliza', eliza.initial);
    }
  }

  let current = null;
  function apply(text, fresh = false) {
    save(text);
    const { script, errors, warnings } = parseScript(text, L.messages);
    status.replaceChildren();
    status.dataset.state = errors.length ? 'error' : 'ok';
    if (errors.length) {
      status.append(el('p', '', errors.length === 1 ? L.error : fill(L.errors, { n: errors.length })));
      const list = el('ul');
      errors.slice(0, SHOWN_ERRORS).forEach((e) => {
        const li = el('li');
        li.append(ref(fill(L.line, { line: e.line }), e.line), ` ${e.message}`);
        list.append(li);
      });
      status.append(list);
      return;
    }
    const decomps = [...script.keys.values()].flatMap((k) => k.decomps);
    const keyCount = [...script.keys.keys()].filter((k) => k !== FALLBACK).length;
    status.append(el('p', '', `${fill(L.ok, { keys: keyCount, patterns: decomps.length, templates: decomps.reduce((n, d) => n + d.reasmb.length, 0) })} ${text === DOCTOR ? L.original : L.changed}`));
    warnings.forEach((w) => status.append(el('p', 'el-warning', w.message)));
    current = script;
    // a new script starts its own conversation only when there is none yet;
    // otherwise ELIZA goes on talking with the new rules
    if (fresh || !eliza) {
      eliza = createEliza(script);
      newConversation();
    } else {
      eliza = createEliza(script);
    }
  }

  $('.el-say').addEventListener('submit', (e) => {
    e.preventDefault();
    say(input.value);
    input.value = '';
  });
  area.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => apply(area.value), 250);
  });
  // Tab indents in the script instead of leaving the field
  area.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || e.shiftKey) return;
    e.preventDefault();
    area.setRangeText('  ', area.selectionStart, area.selectionEnd, 'end');
    area.dispatchEvent(new Event('input'));
  });
  $('[data-new]').addEventListener('click', newConversation);
  $('[data-reset]').addEventListener('click', () => {
    if (area.value !== DOCTOR && !confirm(L.confirmReset)) return;
    area.value = DOCTOR;
    apply(DOCTOR, true);
  });

  keys(box, [['N', L.keyNew]], (key) => {
    if (key !== 'n' && key !== 'N') return false;
    newConversation();
    return true;
  });

  area.value = load() ?? DOCTOR;
  apply(area.value, true);
  if (!eliza) {
    // the stored script is broken: talk with the original until it is fixed
    current = parseScript(DOCTOR).script;
    eliza = createEliza(current);
    newConversation();
  }
}
document.querySelectorAll('[data-eliza]').forEach((box) => setup(box));
