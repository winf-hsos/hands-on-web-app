// Conditions of a guide, shared by the build (build/guide.mjs) and the wizard
// (client/guide.js): `tool=opencode os=mac,linux` holds when the answer to
// tool is opencode and the answer to os is mac or linux.

/** A condition as { id: [values] }, or null if it cannot be read. */
export function parseWhen(source) {
  const parts = String(source).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return null;
  const when = {};
  for (const part of parts) {
    const match = part.match(/^([a-z][\w-]*)=([\w-]+(?:,[\w-]+)*)$/);
    if (!match) return null;
    when[match[1]] = match[2].split(',');
  }
  return when;
}

/** Whether the answers ({ id: [values] }) meet a condition; an open question meets none. */
export function meets(when, answers) {
  return Object.entries(when).every(([id, values]) => (answers[id] ?? []).some((v) => values.includes(v)));
}

/**
 * The answers to start with: those in the address (?os=mac&tool=opencode,positron)
 * come first, then those given before, in this or another guide; only answers
 * the questions allow are kept, and a question with one answer keeps one.
 */
export function initialAnswers(choices, search = '', stored = {}) {
  const params = new URLSearchParams(search);
  const answers = {};
  for (const c of choices) {
    const given = params.has(c.id) ? params.get(c.id).split(',') : stored[c.id] ?? [];
    const valid = given.filter((v) => v in c.options);
    if (valid.length) answers[c.id] = c.multiple ? valid : valid.slice(0, 1);
  }
  return answers;
}

/** Whether every question has an answer. */
export const complete = (choices, answers) => choices.every((c) => (answers[c.id] ?? []).length > 0);
