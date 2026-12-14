// Behaviour shared by every page: theme, progress marks, "mark as done",
// the search dialog, the list or card view (view.js), copy buttons on code
// (copy.js), shortcuts and full screen for demonstrators (demo-frame.js) and
// slide decks (deck-frame.js) and the background (backdrop.js).
import { loadCodes, isCode, findCode } from './codes.js';
import { load, save, update, isDone, today, loadIndex, completionPercent } from './progress.js';
import './backdrop.js';
import './copy.js';
import './deck-frame.js';
import './demo-frame.js';
import './view.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- theme -------------------------------------------------------------------

document.querySelector('.theme')?.addEventListener('click', () => {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const next = () => {
    root.dataset.theme = dark ? 'light' : 'dark';
    try {
      localStorage.setItem('hocs-theme', root.dataset.theme);
    } catch {}
  };
  if (document.startViewTransition && !reduceMotion) document.startViewTransition(next);
  else next();
});

// --- progress marks ------------------------------------------------------------

const page = document.querySelector('[data-item-page]');
if (page) {
  const id = page.dataset.itemPage;
  const progress = load();
  (progress.items[id] ??= {}).seen ??= today();
  if (!('reference' in page.dataset)) progress.lastItem = id;
  save(progress);
  const button = document.querySelector('button[data-mark-done]');
  button?.addEventListener('click', () => {
    let done;
    update(id, (p) => {
      p.done = p.done ? undefined : today();
      done = !!p.done;
    });
    // A lesson marks its material with it, all but its quizzes, which count
    // by being answered; taking the mark back leaves the material as it is.
    if (done) for (const other of button.dataset.markAlso?.split(' ').filter(Boolean) ?? []) update(other, (p) => (p.done ??= today()));
  });
}

// The number of a step in a path, project or module is a button that marks
// the step done and takes the mark back, without opening it first. The green
// check of a done row in an unnumbered list offers to take the mark back, in
// a small popover beside it.
const { labelMarkDone: markDone, markedDone, markUndone } = document.body.dataset;

function toggleStep(step) {
  const id = step.closest('[data-progress-id]').dataset.progressId;
  let done;
  update(id, (p) => {
    p.done = p.done ? undefined : today();
    done = !!p.done;
  });
  if (done) for (const other of step.dataset.markAlso?.split(' ').filter(Boolean) ?? []) update(other, (p) => (p.done ??= today()));
}
let undo;

function offerUndo(check) {
  const id = check.closest('[data-progress-id]').dataset.progressId;
  if (!undo) {
    undo = document.createElement('div');
    undo.className = 'undo-pop';
    undo.popover = 'auto';
    undo.innerHTML = '<button type="button"></button>';
    undo.firstChild.textContent = markUndone;
    document.body.append(undo);
    addEventListener('scroll', () => undo.matches(':popover-open') && undo.hidePopover(), { passive: true });
    undo.addEventListener('toggle', (e) => e.newState === 'closed' && undo.check?.setAttribute('aria-expanded', 'false'));
  }
  undo.firstChild.onclick = () => {
    undo.hidePopover();
    update(id, (p) => {
      p.done = undefined;
    });
    check.closest('[data-progress-id]').querySelector('.row-link')?.focus();
  };
  undo.check = check;
  const box = check.getBoundingClientRect();
  undo.style.left = `${Math.max(8, Math.min(box.left - 8, innerWidth - 260))}px`;
  undo.style.top = `${box.bottom + 6}px`;
  undo.showPopover();
  check.setAttribute('aria-expanded', 'true');
  undo.firstChild.focus();
}

document.addEventListener('click', (e) => {
  const step = e.target.closest('.row-step');
  if (step) return toggleStep(step);
  const check = e.target.closest('.row.is-done .row-done');
  if (check) offerUndo(check);
});
document.addEventListener('keydown', (e) => {
  const check = e.target.closest?.('.row.is-done .row-done');
  if (check && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    offerUndo(check);
  }
});

function render(progress) {
  for (const el of document.querySelectorAll('[data-progress-id]')) {
    const done = isDone(progress, el.dataset.progressId);
    el.classList.toggle('is-done', done);
    const step = el.querySelector(':scope > .row-step');
    if (step) {
      step.setAttribute('aria-pressed', String(done));
      step.title = done ? `${markedDone} – ${markUndone}` : markDone;
      step.setAttribute('aria-label', `${step.textContent.trim()}: ${step.title}`);
      continue;
    }
    const check = el.querySelector(':scope > .row-done');
    if (!check) continue;
    if (done) {
      Object.assign(check, { tabIndex: 0, title: `${markedDone} – ${markUndone}` });
      check.setAttribute('role', 'button');
      check.setAttribute('aria-label', `${markedDone}: ${markUndone}`);
      check.setAttribute('aria-haspopup', 'true');
      check.setAttribute('aria-expanded', 'false');
      check.removeAttribute('aria-hidden');
    } else {
      for (const name of ['tabindex', 'role', 'aria-label', 'aria-haspopup', 'aria-expanded']) check.removeAttribute(name);
      check.title = markedDone;
    }
  }
  for (const el of document.querySelectorAll('[data-progress-ids]')) {
    const ids = el.dataset.progressIds.split(' ').filter(Boolean);
    const done = ids.filter((id) => isDone(progress, id)).length;
    el.style.setProperty('--progress', `${ids.length ? (done / ids.length) * 100 : 0}%`);
    el.querySelector('.meter-label').textContent = `${done} ${el.dataset.of} ${ids.length} ${el.dataset.done}`;
  }
  const button = document.querySelector('button[data-mark-done]');
  if (button && page) {
    const done = isDone(progress, page.dataset.itemPage);
    button.setAttribute('aria-pressed', String(done));
    button.querySelector('span').textContent = done ? button.dataset.done : button.dataset.open;
  }
  const ring = document.querySelector('.ring');
  if (ring) {
    const ids = ring.dataset.items.split(' ').filter(Boolean);
    ring.style.setProperty('--p', completionPercent(progress, ids));
  }
}
render(load());
document.addEventListener('progress-change', (e) => render(e.detail));
addEventListener('storage', (e) => e.key === 'hocs-progress' && render(load()));

// --- search dialog -------------------------------------------------------------

const dialog = document.querySelector('dialog.search');
const input = dialog.querySelector('input');
const list = dialog.querySelector('.search-results');
const hint = dialog.querySelector('.search-hint');
const defaultHint = hint.textContent;
let search;
let selected = 0;

async function engine() {
  if (search) return search;
  const [{ default: MiniSearch }, data] = await Promise.all([import('minisearch'), loadIndex()]);
  const mini = new MiniSearch({
    fields: ['title', 'summary', 'body', 'code'],
    storeFields: ['title', 'summary', 'url', 'meta', 'color', 'icon'],
    extractField: (doc, field) => (field === 'code' ? String(doc.code) : doc[field]),
    searchOptions: { prefix: true, fuzzy: 0.2, boost: { title: 3, code: 5, summary: 2 } },
  });
  mini.addAll(data.items);
  search = mini;
  return search;
}

function open() {
  if (dialog.open) return;
  dialog.showModal();
  input.select();
  engine();
}

function show(results) {
  selected = 0;
  list.replaceChildren(
    ...results.slice(0, 8).map((r, i) => {
      const li = document.createElement('li');
      li.style.setProperty('--i', i);
      const a = document.createElement('a');
      a.href = r.url;
      a.setAttribute('role', 'option');
      a.setAttribute('aria-selected', String(i === 0));
      const span = (className, text) => Object.assign(document.createElement('span'), { className, textContent: text });
      const icon = span('r-icon', '');
      icon.innerHTML = r.icon ?? ''; // built from the icon set, not from user input
      a.append(icon, span('r-title', r.title), span('r-meta', r.meta ?? ''), span('r-summary', r.summary ?? ''));
      li.append(a);
      return li;
    }),
  );
}

let pendingCode;
input.addEventListener('input', async () => {
  const query = input.value.trim();
  // Clear stale links immediately, including while an exact lookup is pending.
  show([]);
  hint.textContent = defaultHint;
  if (!query) return;
  if (isCode(query)) {
    try {
      pendingCode = loadCodes();
      const match = findCode(await pendingCode, query);
      if (query !== input.value.trim()) return;
      if (match) show([{ ...match, meta: query }]);
      else hint.textContent = hint.dataset.unknown;
    } catch {
      if (query === input.value.trim()) hint.textContent = hint.dataset.unavailable;
    }
    return;
  }
  const mini = await engine();
  if (query === input.value.trim()) show(mini.search(query));
});

input.addEventListener('keydown', async (e) => {
  // A fast Enter can arrive before the first directory request finishes.
  if (e.key === 'Enter' && isCode(input.value.trim())) {
    e.preventDefault();
    const query = input.value.trim();
    await pendingCode?.catch(() => {});
    if (!dialog.open || input.value.trim() !== query) return;
  }
  const links = [...list.querySelectorAll('a')];
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    if (!links.length) return;
    selected = (selected + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
    links.forEach((a, i) => a.setAttribute('aria-selected', String(i === selected)));
    links[selected].scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter') {
    e.preventDefault();
    if (links[selected]) location.href = links[selected].href;
  }
});

dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close(); // a click on the backdrop
});
document.querySelector('.search-open')?.addEventListener('click', open);
document.addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '');
  if ((e.key === '/' && !typing) || (e.key === 'k' && (e.ctrlKey || e.metaKey))) {
    e.preventDefault();
    const homeSearch = document.querySelector('.chooser-search input');
    if (homeSearch) {
      homeSearch.focus();
      homeSearch.select();
    } else open();
  }
});

// --- back to where the learner came from -------------------------------------------

// The build puts a sensible default into the link ("back to the content" on
// an item). If the learner came from another page of this site, the link
// leads there instead, with its filters, and says where that is. Going back
// uses the browser's history when it can, so the page comes back exactly as
// it was left, scroll position included.
// The page this tab showed last, as it was when it was left (filters set by
// replaceState included): only if that is the referrer is history.back() safe.
let lastPage = null;
try {
  lastPage = sessionStorage.getItem('hocs-last-page');
} catch {}
addEventListener('pagehide', () => {
  try {
    sessionStorage.setItem('hocs-last-page', `${location.pathname}${location.search}`);
  } catch {}
});

// a page has two such links: an arrow beside its kicker and, on an item, a
// button at the end; both name the place in their tooltip
const backLinks = [...document.querySelectorAll('[data-back]')];
if (backLinks.length) placeBack(backLinks);

async function placeBack(links) {
  let from;
  try {
    from = new URL(document.referrer);
  } catch {
    return;
  }
  if (from.origin !== location.origin || from.pathname === location.pathname) return;
  // paths look like /<area>/<lang>/<section>/<id>/, on the site with drafts
  // with /drafts in front. Courses are called modules on the site and live
  // under /modules/.
  const parts = (path) => {
    const p = path.split('/').filter(Boolean).filter((part, i) => i > 0 || part !== 'drafts');
    if (p[2] === 'modules') p[2] = 'courses';
    return p;
  };
  const [hereArea, lang, hereSection, hereId] = parts(location.pathname);
  const page = `${hereSection}/${hereId}`;
  let [fromArea, , section, id] = parts(from.pathname);
  let switched = false;
  if (fromArea === hereArea && section === hereSection && id === hereId) {
    // Coming from the same page in the other language: the place to go back
    // to is where that page came from, in this language.
    let saved = null;
    try {
      saved = JSON.parse(sessionStorage.getItem('hocs-back'));
    } catch {}
    if (saved?.page !== page) return;
    from = new URL(saved.from.replace(/\/(de|en)\//, `/${lang}/`), location.origin);
    [fromArea, , section, id] = parts(from.pathname);
    switched = true;
  }
  try {
    sessionStorage.setItem('hocs-back', JSON.stringify({ page, from: `${from.pathname}${from.search}` }));
  } catch {}

  const labels = JSON.parse(links[0].dataset.back);
  let label;
  // a page of the other area is named by the area, not by its own title
  if (fromArea !== hereArea) return;
  if (!section) label = labels.home;
  else if (!id) {
    const filtered = section === 'items' && [...from.searchParams.keys()].some((k) => k !== 'view');
    label = filtered ? labels.filtered : labels[section];
  } else {
    const data = await loadIndex();
    const docs = { items: data.items, paths: data.paths, courses: data.courses, projects: data.projects }[section] ?? [];
    const doc = docs.find((d) => d.id === id);
    if (doc) label = labels.titled.replace('{title}', doc.title);
  }
  if (!label) return;

  // A course link (…/learning/?code=…) would only open the course again, and
  // it replaced itself in the history, so back would go too far.
  const viaHistory = !switched && section !== 'learning' && lastPage === `${from.pathname}${from.search}` && history.length > 1;
  for (const link of links) {
    link.href = section === 'learning' ? from.pathname : `${from.pathname}${from.search}`;
    link.setAttribute('aria-label', label);
    link.dataset.tip = label;
    link.addEventListener('click', (e) => {
      if (!viaHistory || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      history.back();
    });
  }
}

// --- the area menu behind the title -----------------------------------------------------

const areaMenu = document.querySelector('.area-menu');
if (areaMenu) {
  document.addEventListener('click', (e) => {
    if (areaMenu.open && !areaMenu.contains(e.target)) areaMenu.open = false;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && areaMenu.open) {
      areaMenu.open = false;
      areaMenu.querySelector('summary').focus();
    }
  });
}
