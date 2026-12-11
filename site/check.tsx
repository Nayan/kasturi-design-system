/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* The site's one check. Run: npm run check:site. Renders every page to a string, as a server would,
 * and fails if a page throws, renders nothing, or the navigation names a page twice. It does not look at layout. */
import { renderToStaticMarkup } from 'react-dom/server';
import { Theme } from '@astryxdesign/core/theme';
import { ToastViewport } from '@astryxdesign/core/Toast';
import { kasturiTheme } from '../dist/kasturi.js';
import { TENANTS } from '../templates/shared.tsx';
import { SettingsContext, toCode } from './kit.tsx';
import { PAGES } from './nav.tsx';

declare const process: { exitCode?: number };
let failed = 0;
const fail = (message: string) => { failed += 1; console.error(`FAIL ${message}`); };

const ids = PAGES.map((p) => p.id);
ids.filter((id, i) => ids.indexOf(id) !== i).forEach((id) => fail(`page id used twice: ${id}`));
if (__CARDS__.length < 40) fail(`only ${__CARDS__.length} cards were found`);
if (__TEMPLATES__.length !== 18) fail(`${__TEMPLATES__.length} templates were found, not 18`);

// Code printed from elements: the shape a reader copies.
const printed = toCode(<button type="button" disabled onClick={() => {}}>Post</button>);
if (printed !== '<button type="button" disabled onClick={() => {}}>Post</button>') fail(`toCode printed: ${printed}`);

for (const locale of ['en-KE', 'ar-AE']) {
  if (!TENANTS[locale]) fail(`no tenant ${locale}`);
  for (const { id, Component } of PAGES) {
    try {
      const html = renderToStaticMarkup(
        <Theme theme={kasturiTheme} mode="light"><SettingsContext.Provider value={{ theme: 'light', density: 'comfortable', locale }}><ToastViewport><Component /></ToastViewport></SettingsContext.Provider></Theme>,
      );
      if (!html.includes('<h1')) fail(`${id} (${locale}) has no heading`);
      const shown = html.replace(/<(pre|code)\b[\s\S]*?<\/\1>/g, '');   // source listings may say undefined; the page itself may not
      const bad = shown.match(/.{0,60}(NaN|undefined|\[object Object\]).{0,40}/);
      if (bad) fail(`${id} (${locale}) prints ${bad[1]}: …${bad[0]}…`);
    } catch (error) { fail(`${id} (${locale}) threw: ${(error as Error).message}`); }
  }
}
console.log(failed ? `${failed} failed` : `site check: ${PAGES.length} pages × 2 tenants render, ${__CARDS__.length} cards, ${__TEMPLATES__.length} templates`);
if (failed) process.exitCode = 1;
