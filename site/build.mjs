/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Builds the showcase site into _site/, the folder GitHub Pages serves.
 *   node site/build.mjs           after `npm run build:preview` (the cards and templates load dist/preview/)
 *   node site/build.mjs --check   renders every page in Node and fails if one breaks; needs no preview build
 * The site is one bundle plus copies of the guideline cards, component cards and templates, so they open inside it. */
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, '_site');
const at = (...parts) => join(root, ...parts);
const pkg = JSON.parse(readFileSync(at('package.json'), 'utf8'));

// The first line of every card and template says what it is. That line is the site's index of them.
const attr = (head, name) => head.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? '';
const firstLine = (path) => readFileSync(at(path), 'utf8').split('\n', 1)[0];
const cardPaths = [
  ...readdirSync(at('guidelines')).filter((f) => f.endsWith('.html')).map((f) => `guidelines/${f}`),
  ...readdirSync(at('components')).flatMap((dir) => readdirSync(at('components', dir)).filter((f) => f.endsWith('.card.html')).map((f) => `components/${dir}/${f}`)),
];
const cards = cardPaths.map((path) => {
  const head = firstLine(path);
  if (!head.includes('@dsCard')) throw new Error(`${path} has no @dsCard line`);
  const [width, height] = attr(head, 'viewport').split('x').map(Number);
  return { path, group: attr(head, 'group'), name: attr(head, 'name'), subtitle: attr(head, 'subtitle'), width, height };
});
// Shown in this order: the shell, then a client, deposits, lending, the till, accounting. Then the phone: self-service, and a field officer's round.
const TEMPLATE_ORDER = ['portal-workspace', 'customer-360', 'savings-account', 'term-deposit', 'interest-posting', 'loan-account', 'disbursal-entry', 'collections-worklist', 'portfolio-dashboard', 'teller-till', 'statement-of-account',
  'self-service-home', 'self-service-account', 'self-service-transfer', 'self-service-loan', 'self-service-loan-apply', 'self-service-loan-repay', 'self-service-foreclosure',
  'field-today', 'field-collection-sheet', 'field-client-visit', 'field-repayment'];
const templateDirs = readdirSync(at('templates'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const templates = [...TEMPLATE_ORDER.filter((d) => templateDirs.includes(d)), ...templateDirs.filter((d) => !TEMPLATE_ORDER.includes(d))].map((dir) => {
  const path = `templates/${dir}/index.html`, head = firstLine(path);
  // A phone screen names its viewport; a flow names its steps. A staff screen has neither and is laid out at 1440×900.
  const [width, height] = (attr(head, 'viewport') || '1440x900').split('x').map(Number);
  return { path, name: attr(head, 'name'), description: attr(head, 'description'), width, height, steps: (attr(head, 'steps') || '').split(' ').filter(Boolean) };
});

/** `import source from './X.tsx?raw'` gives the file's text, so a pattern's shown code is the code that runs. */
const raw = {
  name: 'raw',
  setup(b) {
    b.onResolve({ filter: /\?raw$/ }, (args) => ({ path: resolve(args.resolveDir, args.path.slice(0, -4)), namespace: 'raw' }));
    b.onLoad({ filter: /.*/, namespace: 'raw' }, (args) => ({ contents: readFileSync(args.path, 'utf8'), loader: 'text', watchFiles: [args.path] }));
  },
};
const shared = {
  bundle: true, jsx: 'automatic', logLevel: 'warning', plugins: [raw], tsconfig: at('tsconfig.json'),
  keepNames: true,   // the code under a demo is printed from component names
  define: {
    'process.env.NODE_ENV': '"production"',
    __CARDS__: JSON.stringify(cards), __TEMPLATES__: JSON.stringify(templates),
    __BUILD__: JSON.stringify({ version: pkg.version, astryx: pkg.dependencies['@astryxdesign/core'] }),
  },
};

if (process.argv.includes('--check')) {
  const outfile = at('node_modules/.cache/kasturi-site-check.cjs');
  await build({ ...shared, entryPoints: [at('site/check.tsx')], platform: 'node', format: 'cjs', outfile });
  try { execFileSync(process.execPath, [outfile], { stdio: 'inherit' }); } catch { process.exitCode = 1; }   // the check has already said what failed
} else {
  if (!existsSync(at('dist/preview/kasturi.js'))) throw new Error('dist/preview/ is missing. Run `npm run build:preview` first, or `npm run build:site`, which does both.');
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  await build({ ...shared, entryPoints: [at('site/main.tsx')], format: 'iife', minify: true, outfile: join(out, 'site.js') });
  // The same stylesheet the cards load, with its imports and fonts gathered into one place.
  await build({ entryPoints: [at('preview.css')], bundle: true, minify: true, logLevel: 'warning', loader: { '.woff2': 'file', '.woff': 'file' }, assetNames: 'fonts/[name]', outfile: join(out, 'preview.css') });
  await build({ entryPoints: [at('site/site.css')], minify: true, logLevel: 'warning', outfile: join(out, 'site.css') });

  const copy = (from, to = from) => cpSync(at(from), join(out, to), { recursive: true });
  copy('site/index.html', 'index.html');
  copy('guidelines');
  copy('brand');
  for (const { path } of cards.filter((c) => c.path.startsWith('components/'))) copy(path);
  for (const { path } of templates) copy(path);
  copy('templates/index.html'); copy('templates/templates.css');
  copy('dist/preview/kasturi.js');
  if (existsSync(at('.github/social-preview.png'))) copy('.github/social-preview.png', 'social-preview.png');
  // What the published files are licensed under: Kasturi and its notices, and the font licence beside the fonts.
  copy('LICENSE', 'LICENSE.txt'); copy('NOTICE', 'NOTICE.txt');
  copy('node_modules/@fontsource/ibm-plex-sans/LICENSE', 'fonts/OFL.txt');
  console.log(`site: ${cards.length} cards, ${templates.length} templates → _site/`);
}
