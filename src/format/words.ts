/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* A whole amount in English words, for the read-back under a money input ("Eighteen thousand four hundred fifty Kenyan shillings").
 * English only. Other languages read back the exact figure with the currency name, or the host passes its own spell-out to MoneyInput. */
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const under100 = (n: number) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''));
const under1000 = (n: number) => [n >= 100 ? ONES[Math.floor(n / 100)] + ' hundred' : '', n % 100 ? under100(n % 100) : ''].filter(Boolean).join(' ');

/** Integer part of n in words. Indian locales (-IN) group by crore, lakh, thousand; others by billion, million, thousand. */
export function amountInWords(n: number, locale = 'en-US'): string {
  n = Math.floor(Math.abs(n));
  if (n === 0) return 'zero';
  const units: [number, string][] = /-IN$/i.test(locale) ? [[1e7, 'crore'], [1e5, 'lakh'], [1e3, 'thousand']] : [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']];
  const out: string[] = [];
  for (const [d, w] of units) { if (n >= d) { const q = Math.floor(n / d); out.push((q >= 1000 ? amountInWords(q, locale) : under1000(q)) + ' ' + w); n %= d; } }
  if (n) out.push(under1000(n));
  return out.join(' ');
}
