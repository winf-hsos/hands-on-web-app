// The wizard of a guide (build/guide.mjs): the introduction first, then the
// questions, then one step at a time, only those that fit the answers, with
// a list of the steps above them and the way back and on below. Within a
// step, passages written for other answers are hidden. "All steps on one
// page" shows the steps that fit one below the other, for reading through or
// printing. Without this script the whole text is visible, and a line above
// each conditional part names whom it is for.
//
// The answers are kept in this browser and count for every guide: whoever
// answered "Mac" once is asked again, but with Mac already chosen. A link can
// answer ahead, as ?tool=positron, for a mail to a group that only uses
// Positron. The step being read stands in the address as its heading's id, so
// that a reload or a link leads back to it.
import { parseWhen, meets, initialAnswers, complete } from './guide-model.js';

const STORE = 'hocs.guide.answers';
const article = document.querySelector('[data-guide]');
const { choices, labels } = JSON.parse(article.dataset.guide);
const prose = article.querySelector('.prose');
const intro = prose.querySelector('.guide-intro');
const steps = [...prose.querySelectorAll('.guide-step')];
const conditional = [...prose.querySelectorAll('[data-when]')].map((el) => ({ el, when: parseWhen(el.dataset.when) }));
// a list item made only of conditional passages goes with them, so that no empty bullet stays
const items = [...new Set(conditional.map(({ el }) => el.parentElement).filter((p) => p.tagName === 'LI'))];
const finish = article.querySelector('.finish');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const stored = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE) ?? '{}') ?? {};
  } catch {
    return {};
  }
};
const save = () => localStorage.setItem(STORE, JSON.stringify({ ...stored(), ...answers }));
let answers = initialAnswers(choices, location.search, stored());
let mode = 'questions'; // or 'step' or 'all'
let current = 0;

const el = (tag, props = {}, children = []) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

// --- the questions ---------------------------------------------------------

const questions = el('section', { className: 'guide-questions' });
const warning = el('p', { className: 'guide-warning', hidden: true, textContent: labels.unanswered });
const startButton = el('button', { type: 'button', className: 'button', textContent: labels.start });
questions.append(
  el('h2', { textContent: labels.before }),
  ...choices.map((c) =>
    el('fieldset', { className: 'guide-choice' }, [
      el('legend', {}, [c.question, ...(c.multiple ? [el('span', { className: 'guide-several', textContent: labels.several })] : [])]),
      el(
        'div',
        { className: 'guide-options' },
        Object.entries(c.options).map(([value, label]) =>
          el('label', { className: 'guide-option' }, [
            el('input', { type: c.multiple ? 'checkbox' : 'radio', name: `guide-${c.id}`, value, checked: (answers[c.id] ?? []).includes(value) }),
            el('span', { textContent: label }),
          ]),
        ),
      ),
    ]),
  ),
  el('p', { className: 'guide-start' }, [startButton]),
  warning,
);
if (intro) intro.after(questions);
else prose.prepend(questions);

questions.addEventListener('change', (event) => {
  const input = event.target;
  const id = input.name.replace(/^guide-/, '');
  answers[id] = [...questions.querySelectorAll(`input[name="guide-${id}"]:checked`)].map((i) => i.value);
  if (!answers[id].length) delete answers[id];
  save();
  if (complete(choices, answers)) warning.hidden = true;
});
startButton.addEventListener('click', () => {
  if (!complete(choices, answers)) {
    warning.hidden = false;
    return;
  }
  // answers from the address count from now on, as if chosen here
  save();
  history.replaceState(null, '', location.pathname);
  show('step', 0);
});

// --- the steps -------------------------------------------------------------

const nav = el('nav', { className: 'guide-nav', ariaLabel: labels.steps });
const progress = el('p', { className: 'guide-progress' });
const list = el('ol', { className: 'guide-steps' });
const changeLink = el('button', { type: 'button', className: 'guide-link', textContent: labels.change });
const allLink = el('button', { type: 'button', className: 'guide-link' });
nav.append(progress, list, el('p', { className: 'guide-tools' }, [changeLink, allLink]));
questions.after(nav);

const pager = el('nav', { className: 'guide-pager' });
const backButton = el('button', { type: 'button', className: 'button button-quiet' });
const nextButton = el('button', { type: 'button', className: 'button' });
pager.append(backButton, nextButton);
(steps.at(-1) ?? nav).after(pager);

changeLink.addEventListener('click', () => show('questions'));
allLink.addEventListener('click', () => show(mode === 'all' ? 'step' : 'all', current));
backButton.addEventListener('click', () => show('step', current - 1));
nextButton.addEventListener('click', () => show('step', current + 1));

/** The steps that fit the answers, in order. */
const fitting = () => steps.filter((s) => !s.dataset.when || meets(parseWhen(s.dataset.when), answers));
const titleOf = (step) => step.querySelector('h2')?.textContent.trim() ?? '';

function show(next, index = 0, scroll = true) {
  mode = next;
  const shown = fitting();
  current = Math.max(0, Math.min(index, shown.length - 1));
  for (const { el: part, when } of conditional) part.hidden = !!when && !meets(when, answers);
  for (const li of items) li.hidden = [...li.children].every((child) => child.hidden);
  article.classList.add('guide-active');
  article.dataset.guideMode = mode;
  if (intro) intro.hidden = mode === 'step';
  questions.hidden = mode !== 'questions';
  nav.hidden = mode === 'questions';
  pager.hidden = mode !== 'step';
  for (const step of steps) step.hidden = mode === 'questions' || !shown.includes(step) || (mode === 'step' && step !== shown[current]);
  if (finish) finish.hidden = mode === 'questions' || (mode === 'step' && current < shown.length - 1);

  if (mode !== 'questions') {
    progress.textContent = mode === 'step' ? fill(labels.step, { n: current + 1, total: shown.length }) : labels.steps;
    list.replaceChildren(
      ...shown.map((step, i) => {
        const button = el('button', { type: 'button', textContent: titleOf(step) });
        if (mode === 'step' && i === current) button.setAttribute('aria-current', 'step');
        if (mode === 'step' && i < current) button.classList.add('is-past');
        button.addEventListener('click', () => (mode === 'all' ? step.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }) : show('step', i)));
        return el('li', {}, [button]);
      }),
    );
    allLink.textContent = mode === 'all' ? labels.one : labels.all;
  }
  if (mode === 'step') {
    const step = shown[current];
    backButton.hidden = current === 0;
    backButton.textContent = `← ${labels.back}`;
    nextButton.hidden = current === shown.length - 1;
    nextButton.textContent = shown[current + 1] ? `${labels.next}: ${titleOf(shown[current + 1])} →` : labels.next;
    const id = step.querySelector('h2')?.id;
    if (id) history.replaceState(null, '', `#${id}`);
    if (!reduced) {
      step.classList.remove('guide-enter');
      void step.offsetWidth;
      step.classList.add('guide-enter');
    }
  } else if (mode === 'questions') history.replaceState(null, '', location.pathname + location.search);
  // a new step starts at its top, not where the last one was left
  if (scroll && mode !== 'questions') nav.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
  if (scroll && mode === 'questions') questions.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
  return shown;
}

/** The step that holds the element an address or a link points to. */
function goTo(hash) {
  const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  const step = target?.closest('.guide-step');
  if (!step || !complete(choices, answers)) return false;
  const index = fitting().indexOf(step);
  if (index < 0) return false;
  if (mode !== 'all') show('step', index, false);
  target.scrollIntoView({ block: 'start' });
  return true;
}

prose.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link && goTo(link.hash)) event.preventDefault();
});
addEventListener('hashchange', () => goTo(location.hash));

if (!goTo(location.hash)) show('questions', 0, false);
