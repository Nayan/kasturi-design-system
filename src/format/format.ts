/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { resolveTenant, KasturiWords } from './tenant.ts';
import type { Tenant, TenantInput } from './tenant.ts';

/* ───────────────────────── Figure grammar ─────────────────────────
 * One implementation of the grammar so every Kasturi component formats identically. No React, no DOM needed.
 * Locale-parametric: symbol position, grouping, decimal mark, digits and scale words all come from Intl
 * for the resolved tenant (see tenant.ts). Kasturi overrides only the minus sign (U+2212). */

export const MINUS = '\u2212';

/** Every formatter takes the tenant fields directly, or a tenant already resolved (React hosts pass useTenant()). */
export interface FormatOptions extends TenantInput { tenant?: Tenant; precision?: number }
export interface MoneyOptions extends FormatOptions {
  /** none · auto (compact from 1 lakh in -IN locales, 1 million elsewhere). The scale word comes from the locale. */
  scale?: 'none' | 'auto';
  signDisplay?: 'auto' | 'always' | 'never';
  /** Accounting style: no sign, a Dr / Cr suffix in the tenant language. */
  drcr?: boolean;
  showSymbol?: boolean;
  currencyDisplay?: Intl.NumberFormatOptions['currencyDisplay'];
}
export interface DateOptions extends FormatOptions { withTime?: boolean; month?: Intl.DateTimeFormatOptions['month'] }
export interface MoneyParts {
  text: string; parts: Intl.NumberFormatPart[]; sign: string; symbol: string; digits: string; scaleShort: string; suffix: string;
  /** Unscaled figure at the currency's own precision, for the hover tip on a scaled figure. */
  exact: string;
  /** Screen-reader text: currency as a word, the tenant's word for minus (KasturiWords) in place of the sign. */
  spoken: string;
  isScaled: boolean; isNegative: boolean; isZero: boolean; dir: string; locale: string;
}

const isIndic = (locale: string) => /-IN$/i.test(locale || '');
const nfCache = new Map<string, Intl.NumberFormat>();
function nf(locale: string, o: Intl.NumberFormatOptions): Intl.NumberFormat { const k = locale + JSON.stringify(o); let f = nfCache.get(k); if (!f) { try { f = new Intl.NumberFormat(locale, o); } catch (e) { f = new Intl.NumberFormat('en-US', { ...o, numberingSystem: undefined }); } nfCache.set(k, f); } return f; }
// Minus only for a figure that is still negative after rounding. ES2023; the cast is for the ES2022 type library.
const NEGATIVE = 'negative' as Intl.NumberFormatOptions['signDisplay'];
const fixMinus = (v: string) => v.replace(/-/g, MINUS);
const partOf = (p: Intl.NumberFormatPart[], type: string) => (p.find((x) => x.type === type) || {}).value;

export function minorDigits(currency: string): number {
  try { return new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2; } catch (e) { return 2; }
}
export function currencySymbol(currency?: string | null, locale?: string | null): string {
  const t = resolveTenant({ currency, locale });
  return partOf(nf(t.locale, { style: 'currency', currency: t.currency, currencyDisplay: 'narrowSymbol' }).formatToParts(1), 'currency') || t.currency;
}
export function currencyName(currency?: string | null, locale?: string | null, plural = true): string {
  const t = resolveTenant({ currency, locale });
  return partOf(nf(t.locale, { style: 'currency', currency: t.currency, currencyDisplay: 'name' }).formatToParts(plural ? 2 : 1), 'currency') || t.currency;
}
// Marks of a locale, read off a formatted number. twos: the locale groups by lakh and crore (12,34,567).
const marks = (locale: string, o?: Intl.NumberFormatOptions) => {
  const p = nf(locale, { useGrouping: true, minimumFractionDigits: 1, ...o }).formatToParts(1234567.6);
  return { group: partOf(p, 'group') || ',', decimal: partOf(p, 'decimal') || '.', twos: p.filter((x) => x.type === 'integer')[1]?.value.length === 2 };
};
/** Decimal and group marks for a locale, for parsing typed input. */
export function separators(locale?: string | null): { group: string; decimal: string } { const { group, decimal } = marks(resolveTenant({ locale }).locale); return { group, decimal }; }

const BIDI = /[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g;
// Unicode encodes every set of decimal digits as ten consecutive code points, 0 to 9, so a digit's zero is found by walking back to the start of its run.
const zeroOf = (c: string) => { const cp = c.codePointAt(0)!; let start = cp; while (/\p{Nd}/u.test(String.fromCodePoint(start - 1))) start--; return cp - ((cp - start) % 10); };
// The numbering system of a typed digit, by its zero. The marks can change with the digits: km-KH prints 1,234.5 in Latin digits and ១.២៣៤,៥ in Khmer.
let zeros: Map<string, string> | undefined;
const numberingOf = (zero: number) => (zero === 48 ? 'latn' : (zeros ??= new Map(Intl.supportedValuesOf('numberingSystem').map((nu) => [new Intl.NumberFormat('en', { numberingSystem: nu, useGrouping: false }).format(0), nu]))).get(String.fromCodePoint(zero)) || 'latn');
/** Parse a typed amount in the tenant locale. A number passes through. null for empty, NaN for anything that is not one plain amount:
 *  a wrong mark is refused, never dropped, because dropping it changes the magnitude ("1,5" is not 15).
 *  Read: digits of any script, bidi marks, one sign (leading, trailing or parentheses), the locale's decimal mark (. or , alike where the
 *  locale groups with a space), and a group mark only where grouping is plausible: 1–3 digits, then threes (twos and a last three where the locale groups by lakh). */
export function parseAmount(text: unknown, locale?: string | null): number | null {
  if (typeof text === 'number') return text;
  const raw = String(text ?? '').replace(BIDI, '');
  let s = raw.replace(/\p{Nd}/gu, (c) => String(c.codePointAt(0)! - zeroOf(c))).trim();
  let neg = false;
  if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
  else if (/^[-\u2212+]/.test(s)) { neg = s[0] !== '+'; s = s.slice(1); }
  else if (/[-\u2212+]$/.test(s)) { neg = !s.endsWith('+'); s = s.slice(0, -1); }
  s = s.trim(); if (!s) return null;
  const loc = resolveTenant({ locale }).locale;
  // The locale's marks in the digits typed, as a plain number and as money: de-AT groups numbers with a space and money with a dot. ٫ and ٬ mean the same wherever they are used.
  // ponytail: where a locale's money marks contradict its plain ones (en-DE, en-NL, en-BE, en-FI: 1.234,5 plain, 1,234.50 as money) the plain marks win,
  // as MoneyInput shows plain numbers. Digits copied off a Money figure misread there. Upgrade: let the caller say which style it is parsing.
  const numberingSystem = numberingOf(zeroOf((raw.match(/\p{Nd}/u) || ['0'])[0]));
  const plain = marks(loc, { numberingSystem }); const money = marks(loc, { numberingSystem, style: 'currency', currency: 'USD' });
  const groups = [plain.group, money.group]; const spaced = groups.every((g) => /\s/.test(g));
  // Each character becomes a digit, "." (decimal), "," (group) or "x" (anything else: a second sign, a letter, another locale's mark).
  const used = new Set<string>();
  const n = [...s].map((c) => (/\d/.test(c) ? c
    : c === plain.decimal || c === '٫' || (spaced && /[.,]/.test(c)) || (c === money.decimal && !groups.includes(c)) ? '.'
    : groups.includes(c) || /[\s'’٬]/.test(c) ? (used.add(/\s/.test(c) ? ' ' : c), ',') : 'x')).join('');
  const shape = plain.twos ? /^(\d{1,3}(,\d{2,3})*,\d{3}|\d*)(\.\d*)?$/ : /^(\d{1,3}(,\d{3})+|\d*)(\.\d*)?$/;
  if (used.size > 1 || !shape.test(n) || !/\d/.test(n)) return NaN;
  const v = Number(n.replace(/,/g, '')); return neg && v ? -v : v;
}

/** Format a money amount per the Kasturi grammar. Returns null for null/undefined (never zero).
 *  parts: Intl parts (currency, integer, group, decimal, fraction, compact, minusSign, literal…) for styled rendering. */
export function formatMoney(amount: number | null | undefined, opts: MoneyOptions = {}): MoneyParts | null {
  const { scale = 'none', precision, signDisplay = 'auto', drcr = false, showSymbol = true, currencyDisplay = 'symbol' } = opts;
  if (amount === null || amount === undefined || !Number.isFinite(amount)) return null;
  const t = opts.tenant || resolveTenant(opts);
  const { locale, currency, numberingSystem } = t;
  const minor = minorDigits(currency);
  const abs = Math.abs(amount);
  const sc = scale === 'auto' && abs >= (isIndic(locale) ? 1e5 : 1e6);
  const p = precision ?? (sc ? 2 : minor);
  // A small negative that rounds to zero at this precision is zero: no minus, no Dr. (An auto-scaled figure starts at a lakh, so it cannot be.)
  const zero = !sc && Number(abs.toFixed(p)) === 0;
  const neg = amount < 0 && !zero;
  const sd = drcr || signDisplay === 'never' ? 'never' : signDisplay === 'always' ? 'exceptZero' : NEGATIVE;
  const base: Intl.NumberFormatOptions = { numberingSystem, ...(showSymbol ? { style: 'currency', currency, currencyDisplay } : {}) };
  const parts = nf(locale, { ...base, ...(sc ? { notation: 'compact', compactDisplay: 'short' } : {}), minimumFractionDigits: p, maximumFractionDigits: p, signDisplay: sd }).formatToParts(amount)
    .map((x) => (x.type === 'minusSign' ? { ...x, value: fixMinus(x.value) } : x));
  const w = KasturiWords.lookup(locale);
  const suffix = drcr && !zero ? ' ' + (neg ? w.dr : w.cr) : '';
  const text = parts.map((x) => x.value).join('') + suffix;
  const exact = fixMinus(nf(locale, { ...base, minimumFractionDigits: minor, maximumFractionDigits: minor, signDisplay: sd }).format(amount)) + suffix;
  // Spoken: a hidden sign is still said (Dr / Cr aside), and the sign is the tenant's word wherever the locale puts it.
  const spokenSign = drcr ? 'never' : sd === 'never' ? NEGATIVE : sd;
  const spokenText = nf(locale, { ...base, currencyDisplay: 'name', ...(sc ? { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: p } : { maximumFractionDigits: minor }), signDisplay: spokenSign })
    .formatToParts(amount).map((x) => (x.type === 'minusSign' ? w.minus + ' ' : x.value)).join('') + (drcr && !zero ? ', ' + (neg ? w.dr : w.cr) : '');
  const pick = (types: string[]) => parts.filter((x) => types.includes(x.type)).map((x) => x.value).join('');
  const scaleShort = pick(['compact']);
  return { text, parts, sign: pick(['minusSign', 'plusSign']), symbol: pick(['currency']), digits: pick(['integer', 'group', 'decimal', 'fraction']), scaleShort, suffix, exact, spoken: spokenText, isScaled: sc, isNegative: neg, isZero: zero, dir: t.dir, locale };
}

/** Plain number in tenant locale and digits. */
export function formatNumber(value: number | null | undefined, opts: FormatOptions = {}): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const t = opts.tenant || resolveTenant(opts);
  return fixMinus(nf(t.locale, { numberingSystem: t.numberingSystem, minimumFractionDigits: opts.precision ?? 0, maximumFractionDigits: opts.precision ?? 0, signDisplay: NEGATIVE }).format(value));
}

function zoneName(d: Date, t: Tenant): string {
  if (t.zoneLabel) return t.zoneLabel;
  try { return (new Intl.DateTimeFormat(t.locale, { timeZone: t.timeZone, timeZoneName: 'short' }).formatToParts(d).find((x) => x.type === 'timeZoneName') || {}).value || t.timeZone; } catch (e) { return t.timeZone; }
}
/** Dates: month always a word (never a numeric month — 03/04 is ambiguous across cultures), order from the locale, Gregorian.
 *  Timestamps: 24-hour by default and always carry a zone. A date without a time prints as a date: no time is invented for it.
 *  Read: YYYY-MM-DD, or an instant that names its own offset (…Z, …+03:00). Anything else is a dash: it would be read in the viewer's zone, or guessed. */
export function formatDateTime(iso: string | null | undefined, opts: DateOptions = {}): string {
  if (!iso) return '';
  const { withTime = true, month = 'short' } = opts;
  const t = opts.tenant || resolveTenant(opts);
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(iso);
  if (!dateOnly && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/.test(iso)) return '—';
  // A date-only value is read at noon UTC and printed in UTC, so it is the same calendar day in every tenant's zone.
  const day = new Date(iso.slice(0, 10) + 'T12:00:00Z'); const d = dateOnly ? day : new Date(iso);
  // 30 February is not rolled over into March.
  if (Number.isNaN(d.getTime()) || Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== iso.slice(0, 10)) return '—';
  const base: Intl.DateTimeFormatOptions = { calendar: 'gregory', numberingSystem: t.numberingSystem, timeZone: dateOnly ? 'UTC' : t.timeZone };
  try {
    const parts = (m: DateOptions['month']) => new Intl.DateTimeFormat(t.locale, { ...base, day: '2-digit', month: m, year: 'numeric' }).formatToParts(d);
    let p = parts(month);
    // A few locales (bg, cs, fi, lt, sk) shorten the month to a number; their long month is a word.
    if (p.some((x) => x.type === 'month' && /^\p{Nd}+$/u.test(x.value))) p = parts('long');
    const date = p.map((x) => x.value).join('');
    if (!withTime || dateOnly) return date;
    const time = new Intl.DateTimeFormat(t.locale, { ...base, hour: '2-digit', minute: '2-digit', hourCycle: t.hourCycle as Intl.DateTimeFormatOptions['hourCycle'] }).format(d);
    return `${date} ${time} ${zoneName(d, t)}`;
  } catch (e) { return withTime && !dateOnly ? d.toISOString() : d.toISOString().slice(0, 10); } // a hand-built tenant Intl rejects: the unambiguous ISO form, never a throw
}
export function formatDate(iso: string | null | undefined, opts: DateOptions = {}): string { return formatDateTime(iso, { ...opts, withTime: false }); }

/** Rate with basis: 12.5% p.a., reducing. Percent sign position and decimal mark from locale. */
export function formatRate(value: number | null | undefined, basis?: string | null, opts: FormatOptions = {}): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  const t = opts.tenant || resolveTenant(opts);
  // The percent unit takes the value as it is. style: 'percent' needs value / 100, and that division rounds 1.005 down and 1.015 up.
  const v = fixMinus(nf(t.locale, { style: 'unit', unit: 'percent', numberingSystem: t.numberingSystem, minimumFractionDigits: opts.precision ?? 1, maximumFractionDigits: opts.precision ?? 2, signDisplay: NEGATIVE }).format(value));
  return basis ? `${v} ${basis}` : v;
}

/** The formatters as one object, for hosts that want a single import (cards, the Mifos X shell, non-React pages). */
export const KasturiFormat = { money: formatMoney, number: formatNumber, date: formatDate, dateTime: formatDateTime, rate: formatRate, parseAmount, separators, currencySymbol, currencyName, minorDigits };
