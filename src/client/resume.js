// Only suggest a path when the learner has completed its first step and
// the last item belongs to exactly one such path. A shared item on its
// own is not enough to tell us which route the learner intended.
export function resumeTarget(progress, index) {
  const items = new Map(index.items.map((item) => [item.id, item]));
  const last = items.get(progress.lastItem);
  // Older saves may still point to reference material such as a term.
  if (last?.reference) return resumeTarget({ ...progress, lastItem: undefined }, index);
  const state = (id) => progress.items[id];
  if (last && (state(last.id)?.seen || state(last.id)?.done)) {
    const paths = index.paths.filter(({ required }) => required?.includes(last.id) && state(required[0])?.done);
    if (paths.length === 1) {
      const { required, title } = paths[0];
      const open = required.filter((id) => !state(id)?.done);
      const next = state(last.id).done ? items.get(open[0]) : last;
      if (next) return { ...next, path: title, completed: required.length - open.length, total: required.length };
    }
    if (!state(last.id).done) return last;
  }
  // Older saves and progress links only give us the day of the first visit.
  let candidate;
  for (const [id, record] of Object.entries(progress.items)) {
    if (!items.has(id) || items.get(id).reference || record.done || !record.seen) continue;
    if (!candidate || record.seen >= state(candidate.id).seen) candidate = items.get(id);
  }
  return candidate;
}
