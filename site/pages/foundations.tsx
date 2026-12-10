/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Foundations: the guideline cards of this repository, one page per group. The cards are the reference; nothing is redrawn here. */
import { CardFrame, Page } from '../kit.tsx';

const GROUPS: Record<string, [id: string, title: string, summary: string]> = {
  Brand: ['brand', 'Brand', 'The mark, the name and the voice. Kasturi screens say what happened, in the terms a banker uses.'],
  Colors: ['colors', 'Colour', 'One accent, a neutral ramp, and three separate families for status, money direction and ageing. Each family reads in grayscale; a debit is never red.'],
  Type: ['type', 'Type', 'IBM Plex Sans for text, Plex Mono for identifiers, tabular figures for every number. Six scripts ship with the theme.'],
  Spacing: ['spacing', 'Space, shape and motion', 'A 4-pixel grid, two densities, three radii, one elevation ramp and one motion recipe.'],
  'Figure grammar': ['figure-grammar', 'Figure grammar', 'How a number is written: sign, currency, scale, precision, dates, rates, and what nothing looks like.'],
  Foundations: ['direction', 'Direction and proof', 'Right-to-left layouts, and the audit that shows every colour family still reads without colour.'],
};
/** One page per group of guideline cards: [page id, nav label, card group]. */
export const FOUNDATION_PAGES = Object.entries(GROUPS).map(([group, [id, title]]) => ({ id, title, group }));

export function Foundation({ group }: { group: string }) {
  const [, title, summary] = GROUPS[group];
  const cards = __CARDS__.filter((c) => c.path.startsWith('guidelines/') && c.group === group);
  return <Page title={title} summary={summary}>{cards.map((c) => <CardFrame key={c.path} card={c} />)}</Page>;
}
