/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* ───────────────────────── Tenant locale ─────────────────────────
 * One place where currency, locale, time zone, digits and direction come from. No React, no DOM needed.
 * Resolution order (first defined wins):
 *   explicit props → context value (React hosts pass the nearest <TenantProvider>) → KasturiTenant.apply() / <html> attributes → fallback.
 * <html lang="fr-SN" dir="ltr" data-kasturi-currency="XOF" data-kasturi-time-zone="Africa/Dakar" data-kasturi-digits="latn">
 * Mifos X: map from the tenant's office currency, the user's `locale`, and the tenant time zone.
 * Server rendering: wrap the page in a <TenantProvider>. The server cannot read <html>, so without one it prints the fallback and the browser then prints the page's tenant. */

export interface TenantInput {
  locale?: string | null;
  currency?: string | null;
  timeZone?: string | null;
  /** latn · native · or an explicit Unicode numbering system (arab, deva, beng…). */
  digits?: string | null;
  zoneLabel?: string | null;
  hourCycle?: string | null;
  dir?: string | null;
}
export interface Tenant {
  locale: string;
  currency: string;
  timeZone: string;
  digits: string;
  hourCycle: string;
  zoneLabel?: string;
  dir: string;
  numberingSystem: string;
}

const FALLBACK = { locale: 'en-US', currency: 'USD', timeZone: 'UTC', digits: 'latn', hourCycle: 'h23' };
const RTL = /^(ar|he|iw|fa|ur|ps|sd|ug|yi|dv|ckb|syr)(-|$)/i;
const NATIVE: Record<string, string> = { ar: 'arab', fa: 'arabext', ur: 'arabext', ps: 'arabext', hi: 'deva', mr: 'deva', ne: 'deva', bn: 'beng', th: 'thai', my: 'mymr', km: 'khmr', lo: 'laoo' };

type TextInfo = { direction?: string };
export function directionOf(locale?: string | null): string {
  try {
    const l = new Intl.Locale(locale as string) as Intl.Locale & { getTextInfo?: () => TextInfo; textInfo?: TextInfo };
    const ti = l.getTextInfo ? l.getTextInfo() : l.textInfo;
    if (ti && ti.direction) return ti.direction;
  } catch (e) {}
  return RTL.test(locale || '') ? 'rtl' : 'ltr';
}
/** latn · native · or an explicit Unicode numbering system (arab, deva, beng…). */
export function numberingFor(locale: string, digits?: string | null): string {
  if (!digits || digits === 'latn') return 'latn';
  if (digits === 'native') return NATIVE[String(locale).split('-')[0].toLowerCase()] || 'latn';
  return digits;
}

function fromDocument(): TenantInput {
  if (typeof document === 'undefined') return {};
  const h = document.documentElement; const d = h.dataset || {};
  return { locale: h.getAttribute('lang') || undefined, currency: d.kasturiCurrency, timeZone: d.kasturiTimeZone, digits: d.kasturiDigits, zoneLabel: d.kasturiZoneLabel, hourCycle: d.kasturiHourCycle };
}
/** Drops undefined, null and empty values so a later source never blanks an earlier one. Used by TenantProvider too. */
export const clean = (o?: object | null): Record<string, string> => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v !== undefined && v !== null && v !== ''));
/** One source of tenant fields, cleaned. A time zone set without its label blanks the label inherited from the source below: Dubai time is never labelled EAT. Used by TenantProvider too. */
export const layer = (o?: object | null): Record<string, string | undefined> => { const c = clean(o); return c.timeZone && !c.zoneLabel ? { ...c, zoneLabel: undefined } : c; };
// A value Intl would reject (fr_FR, Africa/Nowhere, hour cycle "12", currency "US") is replaced field by field, so no formatter throws or guesses on a bad tenant.
const checked = new Map<string, boolean>();
const accepts = (key: string, test: () => unknown): boolean => { let ok = checked.get(key); if (ok === undefined) { try { ok = !!test(); } catch (e) { ok = false; } checked.set(key, ok); } return ok; };

/** Resolve a full tenant from props and an optional context value. Always returns every field. */
export function resolveTenant(props: TenantInput = {}, ctx: TenantInput | null = null): Tenant {
  const t = { ...FALLBACK, ...layer(fromDocument()), ...layer(ctx), ...layer({ locale: props.locale, currency: props.currency, timeZone: props.timeZone, digits: props.digits, zoneLabel: props.zoneLabel, hourCycle: props.hourCycle }) } as Tenant;
  t.locale = String(t.locale).replace(/_/g, '-');
  if (!accepts('l' + t.locale, () => Intl.NumberFormat.supportedLocalesOf(t.locale).length)) t.locale = FALLBACK.locale;
  // An unreadable currency prints as ¤ (XXX, ISO 4217's "no currency"), never as dollars.
  if (!accepts('c' + t.currency, () => new Intl.NumberFormat('en', { style: 'currency', currency: t.currency }))) t.currency = 'XXX';
  if (!accepts('z' + t.timeZone, () => new Intl.DateTimeFormat('en', { timeZone: t.timeZone }))) { t.timeZone = FALLBACK.timeZone; t.zoneLabel = undefined; }
  if (!/^h(11|12|23|24)$/.test(t.hourCycle)) t.hourCycle = FALLBACK.hourCycle;
  t.dir = (props.dir || (ctx && ctx.dir)) || directionOf(t.locale);
  t.numberingSystem = numberingFor(t.locale, t.digits);
  if (!accepts('n' + t.numberingSystem, () => new Intl.NumberFormat('en', { numberingSystem: t.numberingSystem }))) t.numberingSystem = 'latn';
  return t;
}

/** Page-level setter for hosts without React context (a plain page, the Mifos X shell): writes <html> attributes. */
export const KasturiTenant = {
  apply(cfg: TenantInput = {}): void {
    if (typeof document === 'undefined') return;
    const h = document.documentElement;
    if (cfg.locale) { h.setAttribute('lang', cfg.locale); h.setAttribute('dir', cfg.dir || directionOf(cfg.locale)); }
    const map = { currency: 'kasturiCurrency', timeZone: 'kasturiTimeZone', digits: 'kasturiDigits', zoneLabel: 'kasturiZoneLabel', hourCycle: 'kasturiHourCycle' } as const;
    for (const k of Object.keys(map) as (keyof typeof map)[]) if (k in cfg) { const v = cfg[k]; if (v == null) delete h.dataset[map[k]]; else h.dataset[map[k]] = v; }
    if (cfg.timeZone && !cfg.zoneLabel) delete h.dataset.kasturiZoneLabel;
  },
  current(): Tenant { return resolveTenant(); },
};

/* ───────────────────────── Component words ─────────────────────────
 * The few words components print themselves. Product copy is the host's job (Mifos X ships its own catalogues);
 * these are the fallbacks so a figure never reads half-English in an Arabic screen. Tenants may extend via KasturiWords.register(). */
const en = { dr: 'Dr', cr: 'Cr', na: 'Not available', asOf: 'as of', businessDate: 'Business date', computed: 'computed', stale: 'Stale', refreshing: 'Refreshing', refresh: 'Refresh', current: 'Current', dpd: 'days past due', total: 'Total', readsAs: 'Reads as', minus: 'minus' };
export type Words = typeof en;
const WORDS: Record<string, Partial<Words>> = {
  en,
  fr: { dr: 'D', cr: 'C', na: 'Non disponible', asOf: 'au', businessDate: 'Date comptable', computed: 'calculé le', stale: 'Périmé', refreshing: 'Actualisation', refresh: 'Actualiser', current: 'À jour', dpd: 'j de retard', total: 'Total', readsAs: 'Se lit', minus: 'moins' },
  es: { dr: 'D', cr: 'H', na: 'No disponible', asOf: 'al', businessDate: 'Fecha contable', computed: 'calculado', stale: 'Desactualizado', refreshing: 'Actualizando', refresh: 'Actualizar', current: 'Al día', dpd: 'días de atraso', total: 'Total', readsAs: 'Se lee', minus: 'menos' },
  pt: { dr: 'D', cr: 'C', na: 'Indisponível', asOf: 'em', businessDate: 'Data contábil', computed: 'calculado', stale: 'Desatualizado', refreshing: 'Atualizando', refresh: 'Atualizar', current: 'Em dia', dpd: 'dias em atraso', total: 'Total', readsAs: 'Lê-se', minus: 'menos' },
  ar: { dr: 'مدين', cr: 'دائن', na: 'غير متاح', asOf: 'في', businessDate: 'تاريخ العمل', computed: 'احتُسب', stale: 'قديم', refreshing: 'جارٍ التحديث', refresh: 'تحديث', current: 'منتظم', dpd: 'يوم تأخير', total: 'الإجمالي', readsAs: 'تُقرأ', minus: 'ناقص' },
  sw: { dr: 'Dr', cr: 'Cr', na: 'Haipatikani', asOf: 'hadi', businessDate: 'Tarehe ya biashara', computed: 'imekokotolewa', stale: 'Imepitwa', refreshing: 'Inasasisha', refresh: 'Sasisha', current: 'Hai', dpd: 'siku za kuchelewa', total: 'Jumla', readsAs: 'Inasomeka', minus: 'hasi' },
  id: { dr: 'D', cr: 'K', na: 'Tidak tersedia', asOf: 'per', businessDate: 'Tanggal pembukuan', computed: 'dihitung', stale: 'Kedaluwarsa', refreshing: 'Memperbarui', refresh: 'Perbarui', current: 'Lancar', dpd: 'hari tunggakan', total: 'Total', readsAs: 'Dibaca', minus: 'minus' },
};
export const KasturiWords = {
  register(lang: string, words: Partial<Words>): void { const l = lang.toLowerCase(); WORDS[l] = { ...(WORDS[l] || {}), ...words }; },
  lookup(locale?: string | null): Words { const l = String(locale || 'en').toLowerCase(); return { ...en, ...WORDS.en, ...(WORDS[l.split('-')[0]] || {}), ...(WORDS[l] || {}) }; },
};
