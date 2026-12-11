/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Self-check for src/format. Run: npm run selfcheck (Node 22.18 or later runs .ts files directly).
 * Formats money and dates for the ten proof tenants (the same ten as guidelines/specimen.js) and fails if the grammar breaks.
 *   1. Rules that hold on any runtime: U+2212 minus, digits parse back to the amount, Dr/Cr in the tenant's words,
 *      null is not zero, month as a word, local 24-hour time with a zone.
 *   2. The exact strings in the table, recorded on Node 26.0.0 (ICU 78.3, CLDR 48.0).
 *      They come from the runtime's CLDR data, so on another CLDR version they are reported but do not fail the check:
 *      re-record them once someone has read the differences. */
import { MINUS, KasturiTenant, KasturiWords, amountInWords, directionOf, formatDate, formatDateTime, formatMoney, formatNumber, formatRate, minorDigits, parseAmount, resolveTenant } from './index.ts';

declare const process: { versions: Record<string, string | undefined> };
const RECORDED_CLDR = '48.0';

type Row = [locale: string, currency: string, timeZone: string, money: string, scaled: string, drcr: string, date: string, dateTime: string, localTime: string];
// Amounts: −1,234,567.5 · 2,445,108,400 at scale auto · −2,104.25 as Dr/Cr. Dates: 2026-03-04 · 2026-03-04T08:05Z. Last column: that instant on the tenant's clock.
const TENANTS: Row[] = [
  ['en-KE', 'KES', 'Africa/Nairobi', '\u2212Ksh\u00a01,234,567.50', 'Ksh\u00a02.45B', 'Ksh\u00a02,104.25 Dr', '04 Mar 2026', '04 Mar 2026 11:05 EAT', '11:05'],
  ['en-US', 'USD', 'America/Chicago', '\u2212$1,234,567.50', '$2.45B', '$2,104.25 Dr', 'Mar 04, 2026', 'Mar 04, 2026 02:05 CST', '02:05'],
  ['en-IN', 'INR', 'Asia/Kolkata', '\u2212₹12,34,567.50', '₹244.51Cr', '₹2,104.25 Dr', '04 Mar 2026', '04 Mar 2026 13:35 IST', '13:35'],
  ['fr-SN', 'XOF', 'Africa/Dakar', '\u22121\u202f234\u202f568\u00a0F\u202fCFA', '2,45\u00a0Md\u00a0F\u202fCFA', '2\u202f104\u00a0F\u202fCFA D', '04 mars 2026', '04 mars 2026 08:05 UTC+0', '08:05'],
  ['sw-KE', 'KES', 'Africa/Nairobi', '\u2212Ksh\u00a01,234,567.50', 'Ksh\u00a0B2.45', 'Ksh\u00a02,104.25 Dr', '04 Mac 2026', '04 Mac 2026 11:05 GMT +3', '11:05'],
  ['es-MX', 'MXN', 'America/Mexico_City', '\u2212$1,234,567.50', '$2445.11\u00a0M', '$2,104.25 D', '04 mar 2026', '04 mar 2026 02:05 GMT-6', '02:05'],
  ['ar-AE', 'AED', 'Asia/Dubai', '\u200f\u200e\u22121,234,567.50\u00a0د.إ.\u200f', '\u200f2.45\u00a0مليار\u00a0د.إ.\u200f', '\u200f2,104.25\u00a0د.إ.\u200f مدين', '04 مارس 2026', '04 مارس 2026 12:05 غرينتش+4', '12:05'],
  ['id-ID', 'IDR', 'Asia/Jakarta', '\u2212Rp\u00a01.234.568', 'Rp\u00a02,45\u00a0M', 'Rp\u00a02.104 D', '04 Mar 2026', '04 Mar 2026 15.05 WIB', '15:05'],
  ['fil-PH', 'PHP', 'Asia/Manila', '\u2212₱1,234,567.50', '₱2.45B', '₱2,104.25 Dr', 'Mar 04, 2026', 'Mar 04, 2026 16:05 GMT+8', '16:05'],
  ['pt-BR', 'BRL', 'America/Sao_Paulo', '\u2212R$\u00a01.234.567,50', 'R$\u00a02,45\u00a0bi', 'R$\u00a02.104,25 D', '04 de mar. de 2026', '04 de mar. de 2026 05:05 BRT', '05:05'],
];

const strict = process.versions.cldr === RECORDED_CLDR;
const fails: string[] = []; const drift: string[] = []; let rules = 0;
const rule = (ok: boolean, what: string) => { rules++; if (!ok) fails.push(what); };
const exact = (got: string, want: string, what: string) => { if (got !== want) (strict ? fails : drift).push(`${what}: got ${JSON.stringify(got)}, recorded ${JSON.stringify(want)}`); };

for (const [locale, currency, timeZone, wMoney, wScaled, wDrcr, wDate, wDateTime, localTime] of TENANTS) {
  const tenant = resolveTenant({ locale, currency, timeZone });
  const id = `${locale} ${currency}`;
  const minor = minorDigits(currency);
  const m = formatMoney(-1234567.5, { tenant })!;
  const k = formatMoney(2445108400, { tenant, scale: 'auto' })!;
  const d = formatMoney(-2104.25, { tenant, drcr: true })!;
  const date = formatDate('2026-03-04', { tenant });
  const dateTime = formatDateTime('2026-03-04T08:05:00Z', { tenant });
  console.log([id.padEnd(10), m.text, k.text, d.text, dateTime].join('  |  '));

  rule(m.sign === MINUS && m.isNegative && !m.text.includes('-'), `${id}: negative money carries U+2212, never a hyphen`);
  rule(parseAmount(m.digits, locale) === Number((1234567.5).toFixed(minor)), `${id}: formatted digits parse back to the amount at ${minor} decimals`);
  rule(parseAmount(formatNumber(-1234567.5, { tenant, precision: 1 }), locale) === -1234567.5 && parseAmount(formatMoney(-1234567.5, { tenant, showSymbol: false })!.text, locale) === -Number((1234567.5).toFixed(minor)), `${id}: a printed negative parses back with its sign`);
  rule(k.isScaled && k.scaleShort !== '' && k.exact.replace(/\D/g, '').startsWith('2445108400'), `${id}: a scaled figure names its scale and keeps the exact value`);
  rule(!d.text.includes(MINUS) && d.text.endsWith(' ' + KasturiWords.lookup(locale).dr), `${id}: Dr/Cr replaces the sign, in the tenant's words`);
  rule(formatMoney(null, { tenant }) === null && formatMoney(0, { tenant })!.isZero, `${id}: null is not zero`);
  rule(/\p{L}{3}/u.test(date) && date.includes('2026'), `${id}: the month is a word`);
  rule(dateTime.startsWith(date + ' ') && new RegExp(`^${localTime.replace(':', '[:.]')} \\S`).test(dateTime.slice(date.length + 1)), `${id}: a timestamp is local 24-hour time with a zone`);

  exact(m.text, wMoney, `${id} money`); exact(k.text, wScaled, `${id} scaled`); exact(d.text, wDrcr, `${id} Dr/Cr`);
  exact(date, wDate, `${id} date`); exact(dateTime, wDateTime, `${id} timestamp`);
}

// Outside the ten: tenant fallback, direction, native digits, typed input.
const fallback = KasturiTenant.current();
rule(fallback.locale === 'en-US' && fallback.currency === 'USD' && fallback.timeZone === 'UTC' && fallback.dir === 'ltr', 'no tenant set: falls back to en-US, USD, UTC');
rule(directionOf('ar-AE') === 'rtl' && directionOf('fr-SN') === 'ltr', 'direction comes from the locale');
const native = formatMoney(1234.5, { locale: 'ar-AE', currency: 'AED', digits: 'native' })!;
rule(!/\d/.test(native.digits) && parseAmount(native.digits, 'ar-AE') === 1234.5, 'native digits format and parse back');
rule(parseAmount('1 234,50', 'fr-SN') === 1234.5 && parseAmount('(2,104.25)', 'en-KE') === -2104.25 && parseAmount('', 'en-KE') === null, 'typed amounts parse in the tenant locale');
rule(formatNumber(-1234567, { locale: 'en-IN' }).startsWith(MINUS) && formatNumber(null) === '—' && formatRate(12.5, 'p.a.', { locale: 'en-KE' }) === '12.5% p.a.', 'numbers and rates');

const ke = { locale: 'en-KE', currency: 'KES' };
const tiny = formatMoney(-0.001, ke)!;
rule(tiny.text === 'Ksh\u00a00.00' && !tiny.isNegative && tiny.isZero && formatMoney(-0.001, { ...ke, drcr: true })!.text === 'Ksh\u00a00.00' && formatMoney(-0.006, ke)!.text === MINUS + 'Ksh\u00a00.01', 'a negative that rounds to zero is zero: no minus, no Dr');
rule(Number.isNaN(parseAmount('abc', 'en-KE')) && Number.isNaN(parseAmount('12abc', 'en-KE')) && Number.isNaN(parseAmount('1.2.3', 'en-KE')) && parseAmount('  ', 'en-KE') === null, 'junk is NaN, never a number; empty is null');
rule(amountInWords(1234567, 'en-KE') === 'one million two hundred thirty-four thousand five hundred sixty-seven' && amountInWords(1234567, 'en-IN') === 'twelve lakh thirty-four thousand five hundred sixty-seven' && amountInWords(0) === 'zero', 'amounts in words, by million and by lakh');

// Typed amounts: [text, locale, what it must parse to]. NaN = refused, never a guessed magnitude.
const PARSE: [text: unknown, locale: string, want: number | null][] = [
  [1234.5, 'de-DE', 1234.5], ['12.5', 'fr-SN', 12.5], ['12,5', 'fr-SN', 12.5], ['12 34', 'fr-SN', NaN], ['1.234,50', 'de-DE', 1234.5], ['1,234.56', 'de-DE', NaN], ['1.5', 'de-DE', NaN], ['1.234', 'de-AT', 1234],
  ['1,234', 'en-US', 1234], ['1,5', 'en-US', NaN], ['4,86', 'en-US', NaN], ['1.234,50', 'en-US', NaN], ['1234,567', 'en-US', NaN], ['1 234,567', 'en-US', NaN], ['12.', 'en-US', 12], ['.5', 'en-US', 0.5], ['.', 'en-US', NaN],
  ['12,34,567.50', 'en-IN', 1234567.5], ['1,23', 'en-IN', NaN], ['12,34,567.50', 'en-US', NaN],
  ['5-', 'en-US', -5], ['+5', 'en-US', 5], ['1-2', 'en-US', NaN], ['--5', 'en-US', NaN], ['(-5)', 'en-US', NaN], ['-0', 'en-US', 0], ['-', 'en-US', null],
  ['১,২৩৪', 'bn-BD', 1234], ['๑,๒๓๔.๕', 'th-TH', 1234.5], ['၁,၂၃၄', 'my-MM', 1234], ['១.២៣៤,៥', 'km-KH', 1234.5], ['१,२३४', 'hi-IN', 1234], ['۱٬۲۳۴٫۵', 'fa-IR', 1234.5], ['١٬٢٣٤٫٥', 'ar-EG', 1234.5], ['1,234.5', 'ar-EG', 1234.5],
];
for (const [typed, locale, want] of PARSE) { const got = parseAmount(typed, locale); rule(Object.is(got, want), `parseAmount(${JSON.stringify(typed)}, ${locale}): got ${got}, want ${want}`); }
// Native digits and right-to-left signs, outside the ten: what is printed parses back.
for (const [locale, digits] of [['he-IL', 'latn'], ['ar-EG', 'native'], ['fa-IR', 'native'], ['hi-IN', 'native'], ['bn-BD', 'native'], ['th-TH', 'native'], ['my-MM', 'native'], ['km-KH', 'native'], ['gu-IN', 'gujr']]) {
  rule(parseAmount(formatNumber(-1234567.5, { locale, digits, precision: 1 }), locale) === -1234567.5, `${locale} ${digits}: a printed negative parses back with its sign`);
}

// One rule per line: [what, got, want]. Each got() runs alone, so a formatter that throws fails its own line only.
const nbo = { locale: 'en-KE', currency: 'KES', timeZone: 'Africa/Nairobi' };
const sn = { locale: 'fr-SN', currency: 'XOF' };
const instant = '2026-03-04T08:05:00Z';
const CASES: [what: string, got: () => unknown, want: unknown][] = [
  ['a foreign currency does not print like the home one', () => formatMoney(1, { locale: 'es-MX', currency: 'USD' })!.symbol === formatMoney(1, { locale: 'es-MX', currency: 'MXN' })!.symbol, false],
  ['a timestamp without an offset is refused, not read in the viewer\'s zone', () => formatDateTime('2026-03-04T08:05:00', nbo), '—'],
  ['a numeric date is refused, not guessed', () => formatDate('04/03/2026', nbo), '—'],
  ['a day that does not exist is refused, not rolled over', () => formatDate('2026-02-30', nbo) + formatDateTime('2026-02-30T08:05:00Z', nbo), '——'],
  ['text that is not a date is a dash, not a throw', () => formatDate('not a date', nbo), '—'],
  ['an offset is read', () => formatDateTime('2026-03-04T11:05:00.000+03:00', nbo), formatDateTime(instant, nbo)],
  ['a date without a time prints no invented time', () => formatDateTime('2026-10-07', nbo), formatDate('2026-10-07', nbo)],
  ['a time-zone override drops the inherited zone label', () => formatDateTime(instant, { tenant: resolveTenant({ timeZone: 'UTC' }, { ...nbo, zoneLabel: 'EAT' }) }).slice(-9), '08:05 UTC'],
  ['a zone label set with its zone is kept', () => formatDateTime(instant, { tenant: resolveTenant({}, { ...nbo, zoneLabel: 'EAT' }) }).slice(-9), '11:05 EAT'],
  ['an underscore locale formats money as its tag', () => formatMoney(1234.5, { locale: 'fr_FR', currency: 'EUR' })!.text, formatMoney(1234.5, { locale: 'fr-FR', currency: 'EUR' })!.text],
  ['an underscore locale parses as its tag', () => parseAmount('12,5', 'fr_FR'), 12.5],
  ['an underscore locale formats a timestamp as its tag', () => formatDateTime(instant, { locale: 'fr_FR', timeZone: 'UTC' }), formatDateTime(instant, { locale: 'fr-FR', timeZone: 'UTC' })],
  ['an unknown time zone falls back to UTC, and says so', () => formatDateTime(instant, { locale: 'en-KE', timeZone: 'Africa/Nowhere', zoneLabel: 'EAT' }).slice(-9), '08:05 UTC'],
  ['an unknown hour cycle falls back to 24-hour', () => formatDateTime(instant, { ...nbo, hourCycle: '12' }), formatDateTime(instant, nbo)],
  ['an unreadable currency prints as unknown, never as dollars', () => formatMoney(1, { locale: 'en-US', currency: 'US' })!.text, '¤1.00'],
  ['a number that rounds to zero has no minus', () => formatNumber(-0.4, nbo) + ' ' + formatRate(-0.001, null, nbo), '0 0.0%'],
  ['a figure that is not finite is a dash, or null for money', () => [formatNumber(Infinity), formatRate(NaN), formatRate(Infinity), formatMoney(Infinity, nbo)].join(' '), '— — — '],
  ['rates round half up at every value', () => [1.005, 1.015, 1.025, 1.035].map((v) => formatRate(v, null, nbo)).join(' '), '1.01% 1.02% 1.03% 1.04%'],
  ['the month is a word where the short month is a number', () => ['bg', 'cs', 'fi', 'lt', 'sk'].filter((locale) => !/\p{L}{3}/u.test(formatDate('2026-03-04', { locale }))).join(' '), ''],
  ['manual scales are gone: an unknown scale is no scale', () => formatMoney(12345678.9, { ...sn, scale: 'million' as 'auto' })!.isScaled, false],
  ['registered words are found whatever the case of the tag', () => { KasturiWords.register('pt-AO', { dr: 'DEB' }); return KasturiWords.lookup('pt-AO').dr; }, 'DEB'],
  ['the spoken minus is the tenant\'s word', () => formatMoney(-1235, sn)!.spoken.startsWith('moins 1') && formatMoney(-1235, nbo)!.spoken.startsWith('minus 1'), true],
  ['the spoken figure never carries a raw sign', () => ['ar-KW', 'he-IL', 'ja-JP', 'fr-SN'].filter((locale) => /[-−]/.test(formatMoney(-1235, { locale, currency: 'KWD' })!.spoken)).join(' '), ''],
  ['a scaled figure with its sign hidden still speaks the minus', () => formatMoney(-2445108400, { ...nbo, scale: 'auto', signDisplay: 'never' })!.spoken.startsWith('minus 2'), true],
  ['the exact figure carries the sign the shown one does', () => formatMoney(8312406.9, { ...nbo, scale: 'auto', signDisplay: 'always' })!.exact, '+Ksh 8,312,406.90'],
];
for (const [what, got, want] of CASES) { let g: unknown; try { g = got(); } catch (e) { g = 'threw: ' + (e as Error).message; } rule(Object.is(g, want), `${what}: got ${JSON.stringify(g)}, want ${JSON.stringify(want)}`); }

// KasturiTenant.apply() on a page (a stand-in for <html>; Node has no document): a new time zone clears the old zone label.
const page = { dataset: {} as Record<string, string>, getAttribute: () => null, setAttribute: () => {} };
(globalThis as { document?: unknown }).document = { documentElement: page };
KasturiTenant.apply({ timeZone: 'Africa/Nairobi', zoneLabel: 'EAT' }); KasturiTenant.apply({ timeZone: 'Asia/Dubai' });
rule(KasturiTenant.current().timeZone === 'Asia/Dubai' && !KasturiTenant.current().zoneLabel, 'apply(): a new time zone clears the old zone label');
delete (globalThis as { document?: unknown }).document;

for (const line of drift) console.log('differs from recorded: ' + line);
if (fails.length) throw new Error(`self-check failed (${fails.length}):\n  ` + fails.join('\n  '));
console.log(`self-check passed: ${TENANTS.length} tenants, ${rules} rules, exact strings ` + (strict ? `enforced (CLDR ${RECORDED_CLDR})` : `not enforced (CLDR ${process.versions.cldr}, recorded on ${RECORDED_CLDR}; ${drift.length} differ)`));
