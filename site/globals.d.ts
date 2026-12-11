/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* What site/build.mjs gives the bundle. */

/** The guideline and component cards of this repository, read from each card's `@dsCard` comment. */
declare const __CARDS__: import('./kit.tsx').CardInfo[];
/** The 18 templates, read from each page's `@template` comment. A staff screen is 1440×900; a phone screen names its own size, and a flow its steps. */
declare const __TEMPLATES__: { path: string; name: string; description: string; width: number; height: number; steps: string[] }[];
/** Version and commit shown in the footer. */
declare const __BUILD__: { version: string; astryx: string };

/** A file's own source, as text: `import source from './patterns/NewClientForm.tsx?raw'`. */
declare module '*?raw' {
  const source: string;
  export default source;
}
