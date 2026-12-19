// A guide (type `guide`) leads to a working setup, such as a tool connected
// to a service, and asks a few questions first so that a reader sees only the
// steps that fit (Nicolas, 2026-12-20). The questions stand in the front
// matter of every language file, since they are text:
//
//   choices:
//     - id: tool
//       question: Womit arbeitest du?
//       multiple: true            # several answers may be ticked
//       options:
//         opencode: OpenCode
//         positron: Positron
//
// In the body a heading names its condition at its end and holds for its
// section, up to the next heading of the same or a higher level:
//
//   ## Positron umstellen {when tool=positron}
//
// and a shorter passage stands in a blockquote:
//
//   > [!WHEN os=mac]
//   > open -e ~/.config/opencode/opencode.jsonc
//
// Several values are alternatives (`os=mac,linux`), several conditions must
// all hold (`tool=opencode os=windows`). Rendering: build/remark-knowledge.mjs,
// the wizard: client/guide.js.

import { parseWhen } from '../client/guide-model.js';

export { parseWhen, meets } from '../client/guide-model.js';

export const WHEN_HEADING = /\s*\{when\s+([^}]*)\}\s*$/;
export const WHEN_QUOTE = /^\[!WHEN\s+([^\]]*)\]\s*/;

/** "OpenCode · Windows": the answers a condition asks for, in the words of the page. */
export function whenLabel(when, choices = []) {
  return Object.entries(when)
    .map(([id, values]) => {
      const options = choices.find((c) => c.id === id)?.options ?? {};
      return values.map((v) => options[v] ?? v).join(' / ');
    })
    .join(' · ');
}

/** Problems with the choices of one language file, as text. */
export function choicesProblems(choices) {
  if (!Array.isArray(choices) || !choices.length) return ['expected a list of questions'];
  const problems = [];
  const ids = new Set();
  choices.forEach((c, n) => {
    const where = `question ${n + 1}`;
    if (!c || typeof c !== 'object' || Array.isArray(c)) return problems.push(`${where}: expected { id, question, options }`);
    const extra = Object.keys(c).find((k) => !['id', 'question', 'options', 'multiple'].includes(k));
    if (extra) problems.push(`${where}: unknown field ${extra} (allowed: id, question, options, multiple)`);
    if (typeof c.id !== 'string' || !/^[a-z][\w-]*$/.test(c.id)) problems.push(`${where}: id must be lowercase, as tool or os`);
    else if (ids.has(c.id)) problems.push(`${where}: id ${c.id} is used twice`);
    else ids.add(c.id);
    if (typeof c.question !== 'string' || !c.question.trim()) problems.push(`${where}: question is missing`);
    if (c.multiple !== undefined && typeof c.multiple !== 'boolean') problems.push(`${where}: multiple must be true or false`);
    const options = c.options;
    if (!options || typeof options !== 'object' || Array.isArray(options) || Object.keys(options).length < 2)
      problems.push(`${where}: expected at least two options as key: label`);
    else
      for (const [key, label] of Object.entries(options)) {
        if (!/^[\w-]+$/.test(key)) problems.push(`${where}: option ${key} is not a plain key`);
        if (typeof label !== 'string' || !label.trim()) problems.push(`${where}: option ${key} has no label`);
      }
  });
  return problems;
}

/** The shape of the choices, ids and option keys, which every language shares. */
export const choicesShape = (choices) =>
  (choices ?? []).map((c) => `${c?.id}:${Object.keys(c?.options ?? {}).join(',')}${c?.multiple ? '+' : ''}`).join(' ');

/** Every condition in a body, with the text it was written as. */
export function conditionsIn(body) {
  const found = [];
  let fence = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    if (fence) continue;
    const heading = /^#{1,6}\s/.test(line) && line.match(WHEN_HEADING);
    const quote = line.replace(/^(\s*>)+\s*/, '') !== line && line.replace(/^(\s*>)+\s*/, '').match(WHEN_QUOTE);
    const source = (heading || quote)?.[1];
    if (source !== undefined) found.push({ source, when: parseWhen(source) });
  }
  return found;
}

/** Problems with the conditions of a body, measured against its choices. */
export function conditionProblems(body, choices) {
  const problems = [];
  for (const { source, when } of conditionsIn(body)) {
    if (!when) {
      problems.push(`condition "${source}" is not of the form id=value or id=value,value`);
      continue;
    }
    for (const [id, values] of Object.entries(when)) {
      const choice = (choices ?? []).find((c) => c.id === id);
      if (!choice) problems.push(`condition "${source}": there is no question ${id}`);
      else for (const v of values) if (!(v in (choice.options ?? {}))) problems.push(`condition "${source}": question ${id} has no option ${v}`);
    }
  }
  return problems;
}
