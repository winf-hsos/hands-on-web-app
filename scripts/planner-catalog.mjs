// Export the catalogue for the teaching planner in hands-on-server: the
// university modules from vocabulary.yaml, every content item with its areas
// and status (published or draft; the planner assigns them to modules and
// may plan drafts ahead, linked to their /drafts/ page), and the published
// collections with their materials, each collection naming its module. The
// collections serve the old logic, in which the website assigned content to
// modules, until the planner takes it over.
// Usage: node scripts/planner-catalog.mjs [--out file.json]
// Without --out the catalogue goes to standard output.
import { renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadKnowledge } from '../src/build/load.mjs';
import { validate } from '../src/build/validate.mjs';
import { DRAFTS_BASE, withoutDrafts } from '../src/build/drafts.mjs';
import { areasOf, createSite } from '../src/build/site.mjs';
import { typesOf } from '../src/build/types.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));

// Match the public build. Teaching plans never add dates to the Markdown source.
export function plannerCatalog(knowledgeRoot = join(root, 'knowledge')) {
  const knowledge = loadKnowledge(knowledgeRoot);
  const { errors } = validate(knowledge);
  if (errors.length) throw new Error(errors.join('\n'));
  for (const [section, docs] of Object.entries(knowledge.sections)) {
    knowledge.sections[section] = docs.filter((d) => d.lead.status !== 'archived');
  }
  const site = createSite(withoutDrafts(knowledge), null);
  const drafts = createSite(knowledge, null, DRAFTS_BASE);
  const resource = (doc, lang, from = site) => ({ id: doc.id, title: from.localize(doc, lang).title, url: from.url(doc, lang) });
  const modules = (lang) =>
    site.courses.map((course) => {
      const required = new Set(site.requiredItems(course));
      const ids = new Set(site.courseSteps(course).map((s) => s.id));
      const materials = [...ids].map((id) => {
        const item = site.item.get(id);
        return {
          ...resource(item, lang),
          types: typesOf(item.lead),
          minutes: item.lead.duration ?? null,
          optional: !required.has(id),
          status: 'published',
        };
      });
      return { ...resource(course, lang), module: course.lead.module ?? null, materials };
    });
  const library = (lang) =>
    [...drafts.item.values()].map((item) => {
      const draft = !site.item.has(item.id);
      return {
        ...resource(item, lang, draft ? drafts : site),
        types: typesOf(item.lead),
        minutes: item.lead.duration ?? null,
        areas: areasOf(item),
        status: draft ? 'draft' : 'published',
      };
    });
  // A university module, unlike a collection, has a number and a handbook entry.
  const university = Object.entries(knowledge.vocabulary.modules ?? {}).map(([id, m]) => ({
    id,
    title: { de: m.de, en: m.en },
    number: m.handbook?.match(/\/module\/([0-9a-z]+)\/?$/i)?.[1].toUpperCase() ?? null,
    handbook: m.handbook ?? null,
  }));
  return {
    version: 4,
    modules: university,
    materials: { de: library('de'), en: library('en') },
    de: modules('de'),
    en: modules('en'),
  };
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  const text = JSON.stringify(plannerCatalog(), null, 2) + '\n';
  const at = process.argv.indexOf('--out');
  if (at > 0 && process.argv[at + 1]) {
    const target = resolve(process.argv[at + 1]);
    const temporary = target + '.' + process.pid + '.tmp';
    writeFileSync(temporary, text, { flag: 'wx' });
    renameSync(temporary, target);
    console.error('Wrote the planner catalogue to ' + target);
  } else process.stdout.write(text);
}
