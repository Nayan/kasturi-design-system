/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useState } from 'react';
import type { CSSProperties } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { TextInput } from '@astryxdesign/core/TextInput';
import { formatNumber, minorDigits, parseAmount } from '../format/index.ts';
import { Footing, FootingRow } from './Footing.tsx';
import { Money } from './Money.tsx';
import { StatusChip } from './StatusChip.tsx';
import { useTenant } from './TenantProvider.tsx';

/* A teller's till: opening float + cash in − cash out = expected, and the cash count by denomination beside it.
 * The variance is said in words (Balanced · Short by · Over by), never only in colour.
 * Astryx parts: TextInput (the counts), ProgressBar (the till limit), Icon. */

export interface TillDenomination { value: number; kind?: 'note' | 'coin'; count?: number | null }

export interface TillSummaryProps {
  currency?: string;
  locale?: string;
  opening?: number;
  cashIn?: number;
  cashOut?: number;
  /** How many transactions make up cash in and cash out. */
  cashInCount?: number;
  cashOutCount?: number;
  /** The notes and coins to count. Left out: only the expected position is shown. */
  denominations?: TillDenomination[];
  /** Controlled counting: called with the row and its new count (null = cleared). Left out: the component keeps the counts. */
  onCountChange?: (index: number, count: number | null) => void;
  /** The counted total, when the host has it without a denomination count. */
  counted?: number | null;
  /** The till limit. At 90% the bar turns to warning and says to move cash to the vault. */
  limit?: number;
  /** closed: the counts are read-only. */
  state?: 'open' | 'closed';
  className?: string;
  style?: CSSProperties;
}

export function TillSummary({ currency, locale, opening = 0, cashIn = 0, cashOut = 0, cashInCount, cashOutCount, denominations, onCountChange, counted: countedProp, limit, state = 'open', className, style }: TillSummaryProps) {
  const tenant = useTenant({ currency, locale });
  const [inner, setInner] = useState(() => (denominations || []).map((d) => d.count ?? null));
  const counts = denominations ? denominations.map((d, i) => (onCountChange ? d.count ?? null : inner[i])) : [];
  // Rounded to the currency's own minor unit: 2 decimals for most, 3 for KWD and BHD, none for JPY.
  const unit = 10 ** minorDigits(tenant.currency); const round = (v: number) => Math.round(v * unit) / unit;
  const expected = round(opening + cashIn - cashOut);
  const counted = countedProp ?? (denominations && counts.some((c) => c != null) ? round(denominations.reduce((sum, d, i) => sum + d.value * (counts[i] || 0), 0)) : null);
  const variance = counted == null ? null : round(counted - expected);
  const money = (v: number | null | undefined, variant?: 'column' | 'kpi', precision?: number) => <Money amount={v} variant={variant} scale="none" precision={precision} currency={tenant.currency} locale={tenant.locale} />;
  const setCount = (i: number, raw: string) => {
    // Read like an amount, so the tenant's own digits count. Anything but a whole number of notes is refused: the keystroke does nothing and the count stands.
    const count = parseAmount(raw, tenant.locale);
    if (count != null && !(Number.isInteger(count) && count >= 0)) return;
    if (onCountChange) onCountChange(i, count); else setInner((a) => a.map((x, j) => (j === i ? count : x)));
  };
  const nearLimit = !!limit && expected / limit >= 0.9;
  return (
    <div className={className ? `kasturi-till ${className}` : 'kasturi-till'} data-count={denominations ? '' : undefined} style={style}>
      <div className="kasturi-till-expected">
        <div className="kasturi-till-headline"><span className="kasturi-overline">Expected in till</span>{money(expected, 'kpi')}</div>
        <Footing label="How the expected cash is calculated">
          <FootingRow label="Opening float" sub="Issued from vault" value={money(opening, 'column')} />
          <FootingRow op="+" label="Cash in" sub={cashInCount != null ? `${formatNumber(cashInCount, { tenant })} deposits and repayments` : null} value={money(cashIn, 'column')} />
          <FootingRow op={'−'} label="Cash out" sub={cashOutCount != null ? `${formatNumber(cashOutCount, { tenant })} withdrawals and disbursals` : null} value={money(-cashOut, 'column')} />
          <FootingRow op="=" label="Expected in till" value={money(expected, 'column')} isTotal />
        </Footing>
        {limit ? (
          <div className="kasturi-till-limit">
            <ProgressBar label="Till limit used" isLabelHidden value={Math.min(expected, limit)} max={limit} variant={nearLimit ? 'warning' : 'neutral'} />
            <span className="kasturi-meta">{money(expected)} of {money(limit)} till limit{nearLimit ? ' · move cash to the vault before taking more deposits' : ''}</span>
          </div>
        ) : null}
      </div>
      {denominations ? (
        <div className="kasturi-till-counted">
          <div className="kasturi-till-headline">
            <span className="kasturi-overline">Counted</span>
            {money(counted, 'kpi')}
            <div aria-live="polite" className="kasturi-till-variance">
              {variance == null ? <span className="kasturi-meta">Variance appears once you start counting.</span>
                : variance === 0 ? <><StatusChip tone="success" label="Balanced" /><span className="kasturi-meta">Counted cash matches the expected balance.</span></>
                : <><StatusChip tone={variance < 0 ? 'error' : 'warning'} label={variance < 0 ? 'Short' : 'Over'} /><span>{variance < 0 ? 'Short by' : 'Over by'} {money(Math.abs(variance))}. Recount before you close the till.</span></>}
            </div>
          </div>
          <span className="kasturi-meta">{state === 'closed' ? 'Counted at close' : 'Enter the number of each note and coin'}</span>
          <div role="table" aria-label="Cash count by denomination" className="kasturi-till-table">
            <span role="row">{['Denomination', 'Count', 'Value'].map((h) => <span key={h} role="columnheader" className="kasturi-meta">{h}</span>)}</span>
            {denominations.map((d, i) => (
              <span key={`${d.kind || 'note'}-${d.value}`} role="row">
                <span role="cell"><Icon icon={d.kind === 'coin' ? 'kasturi:coins' : 'kasturi:banknote'} size="sm" color="secondary" />{money(d.value, undefined, d.value % 1 ? undefined : 0)}</span>
                <span role="cell">
                  {state === 'closed' ? counts[i] ?? '—'
                    : <TextInput label={`Count of ${d.value} ${d.kind === 'coin' ? 'coins' : 'notes'}`} isLabelHidden size="sm" width={72} inputMode="numeric" autoComplete="off" placeholder="0" value={counts[i] == null ? '' : String(counts[i])} onChange={(v) => setCount(i, v)} />}
                </span>
                <span role="cell">{counts[i] == null ? <span className="kasturi-meta">—</span> : money(d.value * (counts[i] as number), 'column')}</span>
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
