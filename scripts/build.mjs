// Builds the static site into dist/: reads and checks the knowledge base,
// renders every page in both languages and copies the browser assets.
// Exits with a list of errors if the knowledge base breaks a rule.
// Usage: node scripts/build.mjs
import { mkdirSync, rmSync, writeFileSync, readFileSync, readdirSync, copyFileSync, renameSync, cpSync, linkSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadKnowledge, LANGS } from '../src/build/load.mjs';
import { validate } from '../src/build/validate.mjs';
import { createSite, areasOf } from '../src/build/site.mjs';
import { quizJson, quizIndexEntry, QUIZ_INDEX_FORMAT } from '../src/build/quiz-json.mjs';
import { t } from '../src/build/i18n.mjs';
import { isUnpublished } from '../src/build/deck.mjs';
import { typesOf, hasType, isReference } from '../src/build/types.mjs';
import { figureFile, FIGURE_FILE } from '../src/build/figures.mjs';
import { rCompletions } from '../src/build/r-completions.mjs';
import { iconSvg } from '../src/build/icons.mjs';
import { layout, chooser } from '../src/templates/layout.mjs';
import * as pages from '../src/templates/pages.mjs';
import { codeInHtml } from '../src/build/code-terms.mjs';
import { withoutDrafts, DRAFTS_BASE } from '../src/build/drafts.mjs';
import { shortLinks } from '../src/build/short-links.mjs';
import { playUrl } from '../src/build/play.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Pages are written to a fresh folder that replaces dist/ only at the end,
// so that a running preview never serves a half-written site.
const OUT = join(ROOT, 'dist');
const DIST = join(ROOT, `.dist-${process.pid}`);
const modules = (name) => join(ROOT, 'node_modules', name);

// Published name -> source file. Fonts keep stable names because the
// stylesheet refers to them; everything else gets a content hash in its URL.
const ASSETS = {
  'site.css': join(ROOT, 'src/styles/site.css'),
  // the icon in the tab takes the colour of the area (Nicolas, 2026-11-05)
  'favicon.svg': join(ROOT, 'public/favicon.svg'),
  'favicon-ai.svg': join(ROOT, 'public/favicon-ai.svg'),
  'favicon-ds.svg': join(ROOT, 'public/favicon-ds.svg'),
  'vendor/minisearch.js': modules('minisearch/dist/es/index.js'),
  'vendor/qrcode.mjs': modules('qrcode-generator/dist/qrcode.mjs'),
  'fonts/sans.woff2': modules('@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2'),
  'fonts/sans-ext.woff2': modules('@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-ext-wght-normal.woff2'),
  'fonts/sans-italic.woff2': modules('@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-italic.woff2'),
  'fonts/mono.woff2': modules('@fontsource-variable/atkinson-hyperlegible-mono/files/atkinson-hyperlegible-mono-latin-wght-normal.woff2'),
};
for (const file of readdirSync(join(ROOT, 'src/client'))) ASSETS[`client/${file}`] = join(ROOT, 'src/client', file);
// stagekit's drawing functions, for the drawings of content pages (docs/figures.md)
for (const file of ['draw.js', 'anim.js']) ASSETS[`stagekit/${file}`] = join(ROOT, 'vendor/stagekit', file);

// Python in the browser (client/runner.js). Pyodide is copied as a whole into
// a folder named after its version, so its files need no hashes of their own.
const PYODIDE = modules('pyodide');
const PYODIDE_FILES = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];
const PYODIDE_BASE = `/assets/vendor/pyodide-${JSON.parse(readFileSync(join(PYODIDE, 'package.json'), 'utf8')).version}/`;

// R in the browser (client/r-engine.js): webR as published, without its demo
// console, tests and source maps, and the R packages fetched once by
// `npm run fetch-r-packages` into vendor/webr-repo/.
const WEBR = join(modules('webr'), 'dist');
const WEBR_BASE = `/assets/vendor/webr-${JSON.parse(readFileSync(join(modules('webr'), 'package.json'), 'utf8')).version}/`;
const WEBR_SKIP = /^(repl|tests|webR)$|\.(map|cjs|d\.ts)$/;
const WEBR_REPO = join(ROOT, 'vendor/webr-repo');
const WEBR_REPO_BASE = '/assets/vendor/webr-repo/';

// Text embeddings in the browser (client/meaning-map.js): transformers.js
// with the ONNX runtime it is built for, in a folder named after its version,
// and the model fetched once by `npm run fetch-embedding-model` into
// vendor/models/.
const TRANSFORMERS = modules('@huggingface/transformers');
const ORT = join(modules('onnxruntime-web'), 'dist');
const EMBEDDER_BASE = `/assets/vendor/transformers-${JSON.parse(readFileSync(join(TRANSFORMERS, 'package.json'), 'utf8')).version}/`;
const MODELS = join(ROOT, 'vendor/models');
const MODELS_BASE = '/assets/vendor/models/';

/** Hard links instead of copies where the file system allows: webR is large, and the preview rebuilds often. */
function linkTree(from, to, skip = () => false) {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    if (skip(entry.name)) continue;
    const source = join(from, entry.name);
    const target = join(to, entry.name);
    if (entry.isDirectory()) linkTree(source, target);
    else {
      try {
        linkSync(source, target);
      } catch {
        copyFileSync(source, target);
      }
    }
  }
}

// Plain text of a Markdown body, good enough for full-text search.
const plain = (md) =>
  md
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|[\]-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Data the browser needs for search, progress transfer and course codes. */
function clientIndex(site, lang) {
  const v = site.vocabulary;
  return {
    items: site.items.map((i) => {
      const text = site.localize(i, lang);
      return {
        id: i.id,
        code: i.lead.code,
        url: site.url(i, lang),
        title: text.title,
        summary: text.summary,
        meta: `${typesOf(i.lead).map((type) => v.types[type][lang]).join(' · ')}, ${i.lead.duration} ${t(lang, 'minutes')}`,
        icon: iconSvg(v.types[typesOf(i.lead)[0]].icon),
        body: plain(text.file.body),
        ...(isReference(i.lead) && { reference: true }),
      };
    }),
    paths: site.paths.map((p) => ({
      id: p.id, code: p.lead.code, url: site.url(p, lang), title: site.localize(p, lang).title,
      required: !site.area ? site.pathSteps(p).filter((s) => !s.optional).map((s) => s.id) : undefined,
    })),
    projects: site.projects.map((p) => ({ id: p.id, code: p.lead.code, url: site.url(p, lang), title: site.localize(p, lang).title })),
    courses: site.courses.map((c) => ({
      id: c.id,
      formerly: c.lead.formerly,
      code: c.lead.code,
      url: site.url(c, lang),
      title: site.localize(c, lang).title,
      items: site.requiredItems(c),
      // for the module filter of the content list: what it shows, embedded quizzes and slides included
      all: site.withEmbeds(site.courseSteps(c).map((s) => s.id)),
    })),
  };
}

export function build({ quiet = false } = {}) {
  const started = Date.now();
  const knowledge = loadKnowledge(join(ROOT, 'knowledge'));
  const { errors, warnings } = validate(knowledge);
  if (warnings.length && !quiet) console.warn(`\n${warnings.length} warning(s):\n  ${warnings.join('\n  ')}`);
  if (errors.length) return { ok: false, errors, warnings };

  let count;
  try {
    // Archived content stays in the knowledge base but not on the site.
    for (const section of Object.keys(knowledge.sections)) {
      knowledge.sections[section] = knowledge.sections[section].filter((d) => d.lead.status !== 'archived');
    }
    count = render(knowledge);
  } catch (error) {
    rmSync(DIST, { recursive: true, force: true });
    throw error;
  }
  // Windows refuses the swap while another build (the preview's, say) or a
  // reader holds a file in dist/; a few short retries get past that, and the
  // half-built folder never stays behind.
  for (let attempt = 1; ; attempt++) {
    try {
      rmSync(OUT, { recursive: true, force: true });
      renameSync(DIST, OUT);
      break;
    } catch (error) {
      if (attempt === 5) {
        rmSync(DIST, { recursive: true, force: true });
        throw error;
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100 * attempt);
    }
  }
  if (!quiet) console.log(`Built ${count} pages in ${Date.now() - started} ms.`);
  return { ok: true, errors, warnings, count };
}

/** Writes the whole site into DIST and returns the number of pages. */
function render(knowledge) {
  const areas = Object.keys(knowledge.vocabulary.areas);
  rmSync(DIST, { recursive: true, force: true });

  const hashes = {};
  const hash = (data) => createHash('sha1').update(data).digest('hex').slice(0, 8);
  // A browser module's imports of its neighbours carry the version of what
  // they import, as the script tags do, so that a cached old module is never
  // mixed with a new one (the site's files are cached for ten minutes). The
  // version of a module therefore depends on those of its imports, which are
  // done first.
  const versioned = (name, seen = []) => {
    if (hashes[name]) return hashes[name];
    if (seen.includes(name)) throw new Error(`modules import each other: ${[...seen, name].join(' → ')}`);
    const text = readFileSync(ASSETS[name], 'utf8').replace(
      /(\bfrom\s*|\bimport\s*\(?\s*)'\.\/([\w-]+\.js)'/g,
      (_, keyword, file) => `${keyword}'./${file}?v=${versioned(`client/${file}`, [...seen, name])}'`,
    );
    writeFileSync(join(DIST, 'assets', name), text);
    return (hashes[name] = hash(text));
  };
  for (const [name, source] of Object.entries(ASSETS)) {
    const target = join(DIST, 'assets', name);
    mkdirSync(dirname(target), { recursive: true });
    if (name.startsWith('client/') && name.endsWith('.js')) versioned(name);
    else {
      copyFileSync(source, target);
      hashes[name] = hash(readFileSync(source));
    }
  }
  // what R editors suggest: functions and the columns of the data sets,
  // also of the files a page means by a table name (r_datasets)
  const pageFiles = Object.values(knowledge.sections).flat().flatMap((d) => Object.values(d.lead.r_datasets ?? {}));
  const completions = JSON.stringify(rCompletions(join(ROOT, 'knowledge'), pageFiles));
  writeFileSync(join(DIST, 'assets', 'r-completions.json'), completions);
  hashes['r-completions.json'] = createHash('sha1').update(completions).digest('hex').slice(0, 8);
  for (const file of PYODIDE_FILES) {
    mkdirSync(join(DIST, PYODIDE_BASE), { recursive: true });
    copyFileSync(join(PYODIDE, file), join(DIST, PYODIDE_BASE, file));
  }
  linkTree(WEBR, join(DIST, WEBR_BASE), (name) => WEBR_SKIP.test(name));
  if (existsSync(WEBR_REPO)) linkTree(WEBR_REPO, join(DIST, WEBR_REPO_BASE));
  else console.warn('R packages missing: run `npm run fetch-r-packages` so that R blocks can load dplyr.');
  mkdirSync(join(DIST, EMBEDDER_BASE), { recursive: true });
  copyFileSync(join(TRANSFORMERS, 'dist/transformers.min.js'), join(DIST, EMBEDDER_BASE, 'transformers.min.js'));
  for (const file of ['ort-wasm-simd-threaded.asyncify.mjs', 'ort-wasm-simd-threaded.asyncify.wasm']) linkTree(ORT, join(DIST, EMBEDDER_BASE), (name) => name !== file);
  if (existsSync(MODELS)) linkTree(MODELS, join(DIST, MODELS_BASE));
  else console.warn('Embedding model missing: run `npm run fetch-embedding-model` so that the meaning map can load it.');
  // shared media of the knowledge base (logos, data sets), under /media/
  cpSync(join(ROOT, 'knowledge/media'), join(DIST, 'media'), { recursive: true });
  // Slide decks as they are, next to the stagekit runtime they expect two
  // folders up: /decks/<id>/index.html loads ../../stagekit/stagekit.js.
  cpSync(join(ROOT, 'vendor/stagekit'), join(DIST, 'stagekit'), { recursive: true, filter: (source) => !source.endsWith('.md') });
  for (const item of knowledge.sections.content.filter((i) => hasType(i.lead, 'slides'))) {
    const from = join(item.dir, 'slides');
    cpSync(from, join(DIST, 'decks', item.id), {
      recursive: true,
      // scripts, drafts, original photos and export frames stay off the site
      filter: (source) => !isUnpublished(source.slice(from.length + 1)),
    });
  }

  const asset = (name) => {
    if (!hashes[name]) throw new Error(`unknown asset ${name}`);
    return name.startsWith('fonts/') ? `/assets/${name}` : `/assets/${name}?v=${hashes[name]}`;
  };

  const write = (path, text) => {
    const file = join(DIST, path, path.endsWith('.html') || path.endsWith('.json') ? '' : 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    // names of functions and packages are code on every page (build/code-terms.mjs)
    writeFileSync(file, file.endsWith('.html') ? codeInHtml(text) : text);
  };
  // the published site, and the whole one with drafts under /drafts/
  const publishedKnowledge = withoutDrafts(knowledge);
  const published = renderSite(publishedKnowledge, '', { write, asset });
  const full = renderSite(knowledge, DRAFTS_BASE, { write, asset });
  write('404.html', String(layout({ site: createSite(publishedKnowledge, areas[0]), lang: 'de', asset, entrances: published.entrances.de, ...pages.notFound() })));
  write(
    'index.html',
    `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Hands-on</title>
<meta http-equiv="refresh" content="1; url=/de/">
<script>const l=(navigator.languages||[navigator.language]).find(x=>/^(de|en)/i.test(x)),d=new URLSearchParams(location.search).has('drafts')?'${DRAFTS_BASE}':'';location.replace(d+(l&&/^en/i.test(l)?'/en/':'/de/'))</script>
</head><body><p><a href="/de/">Deutsch</a> · <a href="/en/">English</a></p></body></html>\n`,
  );
  return published.count + full.count;
}

/** Writes all areas and the entrance under `base`; returns the number of pages and the entrances. */
function renderSite(knowledge, base, { write, asset }) {
  const areas = Object.keys(knowledge.vocabulary.areas);
  let count = 0;
  // name and summary of each area, for the entrance and the area menu
  const entrances = Object.fromEntries(
    LANGS.map((lang) => [
      lang,
      [
        ...areas.map((key) => {
          const site = createSite(knowledge, key, base);
          return { key, name: knowledge.vocabulary.areas[key][lang], summary: site.localize(site.home, lang).summary };
        }),
        // parts of the platform on their own subdomain, such as the code platform
        ...Object.entries(knowledge.vocabulary.outside_areas ?? {}).map(([key, area]) => ({
          key,
          name: area[lang],
          summary: area[`summary_${lang}`],
          href: `${area.url}?lang=${lang}`,
        })),
      ],
    ]),
  );
  // every area is a part of the site of its own, built from the same knowledge
  for (const area of areas) {
    const site = createSite(knowledge, area, base);
    const writePage = (lang, page) => {
      write(page.path, String(layout({ site, lang, asset, pyodide: PYODIDE_BASE, webr: { base: WEBR_BASE, repo: WEBR_REPO_BASE }, embedder: { base: EMBEDDER_BASE, models: MODELS_BASE }, entrances: entrances[lang], ...page })));
      count += 1;
    };
    // courses are called modules since 2026-11-01, and a course or an item may
    // have had other ids before (`formerly`); the old addresses lead to the page
    const forward = (from, page) => {
      const to = page.path;
      write(from, `<!doctype html><meta charset="utf-8"><title>${page.title}</title><meta name="robots" content="noindex"><link rel="canonical" href="${to}"><meta http-equiv="refresh" content="0; url=${to}"><a href="${to}">${page.title}</a>`);
    };
    const moved = (page, ids = []) => {
      const old = page.path.replace('/modules/', '/courses/');
      forward(old, page);
      for (const id of ids) for (const from of [page.path, old]) forward(from.replace(/[^/]+\/$/, `${id}/`), page);
    };
    for (const lang of LANGS) {
      writePage(lang, pages.home(site, lang));
      writePage(lang, pages.items(site, lang));
      writePage(lang, pages.paths(site, lang));
      writePage(lang, pages.courses(site, lang));
      moved(pages.courses(site, lang));
      writePage(lang, pages.map(site, lang));
      writePage(lang, pages.projects(site, lang));
      for (const doc of site.projects) writePage(lang, pages.project(site, doc, lang));
      writePage(lang, pages.learning(site, lang));
      for (const doc of site.items) {
        const page = pages.item(site, doc, lang);
        writePage(lang, page);
        for (const id of doc.lead.formerly ?? []) forward(page.path.replace(/[^/]+\/$/, `${id}/`), page);
        // the item's own images, next to its page, where `media/…` points
        const media = join(doc.dir, 'media');
        // a video of another language (name.en.mp4 on a German page) stays behind
        const foreign = new RegExp(`\\.(${LANGS.filter((l) => l !== lang).join('|')})\\.mp4$`);
        if (existsSync(media)) cpSync(media, join(DIST, site.url(doc, lang), 'media'), { recursive: true, filter: (source) => !foreign.test(source) });
        // and its drawings (docs/figures.md)
        const drawings = figureFile(doc);
        if (drawings) copyFileSync(drawings.file, join(DIST, site.url(doc, lang), FIGURE_FILE));
        // and an exercise as a script with comments (build/exercise-script.mjs)
        const script = site.script(doc, lang);
        if (script) writeFileSync(join(DIST, site.url(doc, lang), script.name), script.text);
        // and a quiz as a CSV and as cards for Anki (build/quiz-export.mjs)
        for (const file of Object.values(site.quizFiles(doc, lang) ?? {})) writeFileSync(join(DIST, site.url(doc, lang), file.name), file.text);
      }
      for (const doc of site.paths) writePage(lang, pages.path(site, doc, lang));
      for (const doc of site.courses) {
        const page = pages.course(site, doc, lang);
        writePage(lang, page);
        moved(page, doc.lead.formerly);
      }
      write(`${site.link(lang)}index.json`, JSON.stringify(clientIndex(site, lang)));
    }
  }

  // the entrance: one page per language that leads into the areas, with the
  // content of all of them below, and the index its search needs
  const all = createSite(knowledge, null, base);
  // every quiz as JSON for the live quiz of Classroom Live (build/quiz-json.mjs)
  const quizzes = [];
  for (const doc of all.items.filter((d) => hasType(d.lead, 'quiz'))) {
    const texts = Object.fromEntries(LANGS.filter((lang) => doc.files[lang]).map((lang) => [lang, { title: doc.files[lang].data.title, body: doc.files[lang].body, url: all.url(doc, lang) }]));
    const titleOf = (id) => {
      const target = all.item.get(id);
      return target ? all.localize(target, doc.leadLang).title : null;
    };
    const quiz = quizJson({ doc, area: areasOf(doc)[0], texts, lead: doc.leadLang, titleOf });
    const path = `${base}/quizzes/${quiz.code}.json`;
    write(path, `${JSON.stringify(quiz, null, 2)}\n`);
    quizzes.push(quizIndexEntry(quiz, doc, path));
  }
  quizzes.sort((a, b) => a.slug.localeCompare(b.slug));
  write(`${base}/quizzes.json`, `${JSON.stringify({ format: QUIZ_INDEX_FORMAT, quizzes }, null, 2)}\n`);
  for (const lang of LANGS) {
    const index = clientIndex(all, lang);
    write(`${base}/${lang}/`, String(chooser({ lang, areas: entrances[lang], asset, base, courses: index.courses, finder: pages.finder(all, lang, { areas: true }) })));
    write(`${base}/${lang}/index.json`, JSON.stringify(index));
    // Four-digit lookups and progress links work across all areas without downloading full texts.
    const codes = Object.fromEntries(['items', 'courses', 'paths', 'projects'].map((kind) =>
      [kind, all[kind].map((doc) => ({
        id: doc.id, code: doc.lead.code, title: all.localize(doc, lang).title,
        url: all.url(doc, lang), areas: areasOf(doc),
      }))],
    ));
    write(`${base}/${lang}/codes.json`, JSON.stringify(codes));
    count += 1;
  }
  // /4821 and /de/4821 lead to the page with that code, /4821/play to its deck or video (build/short-links.mjs)
  const coded = ['items', 'courses', 'paths', 'projects'].flatMap((kind) => all[kind]).map((doc) => ({
    code: doc.lead.code,
    title: Object.fromEntries(LANGS.map((lang) => [lang, all.localize(doc, lang).title])),
    url: Object.fromEntries(LANGS.map((lang) => [lang, all.url(doc, lang)])),
    play: playUrl(doc, LANGS[0], '') && Object.fromEntries(LANGS.map((lang) => [lang, playUrl(doc, lang, all.url(doc, lang))])),
  }));
  for (const [path, page] of shortLinks(coded, base)) write(path, page);
  return { count, entrances };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--json')) {
    // For scripts/dev.mjs: the result as one JSON object on stdout.
    let result;
    try {
      result = build({ quiet: true });
    } catch (error) {
      result = { ok: false, errors: [error.stack] };
    }
    process.stdout.write(JSON.stringify(result));
    process.exit(0);
  }
  const result = build();
  if (!result.ok) {
    console.error(`\nThe knowledge base has ${result.errors.length} error(s):\n  ${result.errors.join('\n  ')}\n`);
    process.exit(1);
  }
}
