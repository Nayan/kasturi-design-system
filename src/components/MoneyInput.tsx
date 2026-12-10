/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useEffect, useId, useState } from 'react';
import type { CSSProperties } from 'react';
import { InputGroup, InputGroupText } from '@astryxdesign/core/InputGroup';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { amountInWords, currencyName, currencySymbol, formatMoney, KasturiWords, minorDigits, parseAmount, separators } from '../format/index.ts';
import type { Tenant } from '../format/index.ts';
import { useTenant } from './TenantProvider.tsx';
import type { DisabledWithReason } from './Button.tsx';

/* Amount entry. Astryx InputGroup (label, hint, required, error) with the currency as its prefix and an Astryx TextInput.
 * Kasturi's part: the amount is typed and parsed in the tenant's own separators and digits, grouped when the field loses focus,
 * checked against the currency's decimals and the limits, and read back in words so a slipped zero is seen before posting. */

export type MoneyInputProps = DisabledWithReason & {
  label: string;
  isLabelHidden?: boolean;
  /** Controlled value. null = empty. NaN = what is typed is not a number. */
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  currency?: string;
  locale?: string;
  digits?: string;
  /** The host's own spell-out, for languages other than English. */
  words?: (amount: number, tenant: Tenant) => string;
  min?: number;
  max?: number;
  /** What max is, for the message: "Exceeds till limit of …". */
  maxLabel?: string;
  isRequired?: boolean;
  hint?: string;
  /** An error from the host. Wins over the field's own checks. */
  error?: string;
  /** Read the amount back in words under the field. */
  hasReadback?: boolean;
  placeholder?: string;
  className?: string;
  style?: CSSProperties;
};

export function MoneyInput({
  label, isLabelHidden = false, value, defaultValue = null, onChange, currency, locale, digits, words: wordsFn, min, max, maxLabel = 'limit', isRequired = false,
  hint, error, isDisabled = false, disabledReason, hasReadback = true, placeholder, className, style,
}: MoneyInputProps) {
  const tenant = useTenant({ currency, locale, digits });
  const cur = tenant.currency; const loc = tenant.locale;
  const controlled = value !== undefined;
  const [inner, setInner] = useState<number | null>(defaultValue);
  const amt = controlled ? value : inner;
  const minor = minorDigits(cur);
  const { decimal } = separators(loc);
  const grouped = (v: number | null) => (v == null || Number.isNaN(v) ? '' : formatMoney(v, { tenant, showSymbol: false })!.text);
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [text, setText] = useState(grouped(amt));
  useEffect(() => { if (!focused) setText((t) => (amt != null && Number.isNaN(amt) ? t : grouped(amt))); }, [amt, focused, cur, loc, tenant.numberingSystem]);

  const fm = (v: number) => formatMoney(v, { tenant })!.text;
  // Checked on the number, not on the text: the text is rounded when the field loses focus, the value is not.
  const tooFine = amt != null && Math.abs(amt - Number(amt.toFixed(minor))) > 1e-9;
  const problem = error
    || (amt != null && Number.isNaN(amt) ? `Enter an amount like ${grouped(1234.5)}.`
      : tooFine ? `${cur} allows ${minor} decimal place${minor === 1 ? '' : 's'}.`
      : amt != null && max != null && amt > max ? `Exceeds ${maxLabel} of ${fm(max)} by ${fm(amt - max)}.`
      : amt != null && min != null && amt < min ? `Below minimum of ${fm(min)}.`
      : isRequired && touched && amt == null && !focused ? 'Enter an amount.' : null);

  const commit = (s: string) => { const v = parseAmount(s, loc); if (!controlled) setInner(v); onChange?.(v); };
  const isEnglish = /^en/i.test(loc);
  const readbackId = useId(); const reasonId = useId();
  const words = amt == null || Number.isNaN(amt) || amt <= 0 ? null
    : wordsFn ? wordsFn(amt, tenant)
    : isEnglish ? `${amountInWords(amt, loc)} ${currencyName(cur, loc, Math.floor(amt) !== 1)}${amt % 1 ? ` and ${Math.round((amt % 1) * 10 ** minor)}/${10 ** minor}` : ''}`
    : formatMoney(amt, { tenant, currencyDisplay: 'name' })!.text;
  const showReadback = hasReadback && !!words && !problem;

  return (
    <div className={className ? `kasturi-money-input ${className}` : 'kasturi-money-input'} style={style}
      onFocus={() => { setFocused(true); if (amt != null && !Number.isNaN(amt)) setText(String(amt).replace('.', decimal)); }}
      onBlur={() => { setFocused(false); setTouched(true); }}>
      <InputGroup label={label} isLabelHidden={isLabelHidden} description={hint} isRequired={isRequired} isDisabled={isDisabled} status={problem ? { type: 'error', message: problem } : undefined}>
        <InputGroupText><span className="kasturi-money-input-symbol">{currencySymbol(cur, loc)}</span> {cur}</InputGroupText>
        <TextInput label={label} isLabelHidden value={text} onChange={(v) => { setText(v); commit(v); }} inputMode="decimal" autoComplete="off"
          placeholder={placeholder ?? (minor ? '0' + decimal + '0'.repeat(minor) : '0')} isDisabled={isDisabled}
          aria-describedby={[showReadback ? readbackId : null, isDisabled && disabledReason ? reasonId : null].filter(Boolean).join(' ') || undefined} />
      </InputGroup>
      {showReadback ? <span id={readbackId} className="kasturi-money-input-note"><VisuallyHidden>{KasturiWords.lookup(loc).readsAs} </VisuallyHidden>{isEnglish && !wordsFn ? words.charAt(0).toUpperCase() + words.slice(1) : words}</span> : null}
      {isDisabled && disabledReason ? <span id={reasonId} className="kasturi-money-input-note">{disabledReason}</span> : null}
    </div>
  );
}
