/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { CSSProperties, ReactNode } from 'react';
import { Tooltip } from '@astryxdesign/core/Tooltip';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { formatMoney, formatNumber, formatRate, KasturiWords } from '../format/index.ts';
import type { MoneyOptions } from '../format/index.ts';
import { AGE_LABELS, AgeMark } from './StatusChip.tsx';
import { useTenant } from './TenantProvider.tsx';

/* How late money is. distribution: a portfolio's five buckets as a bar and a table. inline: one account's days past due.
 * The markup is Kasturi's (Astryx has no segmented bar); Astryx parts: Tooltip, VisuallyHidden.
 * The shape carries the bucket and colour only reinforces it, so the figure survives a grayscale print. */

/** The bucket (1 to 5) for a number of days past due. */
export function ageStep(dpd: number | null | undefined) {
  if (dpd == null || dpd <= 0) return 1;
  return dpd <= 30 ? 2 : dpd <= 60 ? 3 : dpd <= 90 ? 4 : 5;
}

export interface AgeingBucket { amount: number; count?: number }

export interface AgeingIndicatorProps {
  variant?: 'distribution' | 'inline';
  /** distribution: five buckets, current first. */
  buckets?: AgeingBucket[];
  /** inline: days past due. null = not known (a dash). */
  dpd?: number | null;
  currency?: string;
  locale?: string;
  scale?: MoneyOptions['scale'];
  labels?: string[];
  hasLegend?: boolean;
  title?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function AgeingIndicator({ variant = 'distribution', buckets = [], dpd, currency, locale, scale = 'auto', labels = AGE_LABELS, hasLegend = true, title, className, style }: AgeingIndicatorProps) {
  const tenant = useTenant({ currency, locale });
  const w = KasturiWords.lookup(tenant.locale);
  const cls = (base: string) => (className ? `${base} ${className}` : base);

  if (variant === 'inline') {
    // Not known is not "Current": a dash, with no bucket mark.
    if (dpd == null) return <span className={cls('kasturi-ageing-inline')} style={style} title={w.na}><span aria-hidden="true">—</span><VisuallyHidden>{w.na}</VisuallyHidden></span>;
    const step = ageStep(dpd);
    const text = dpd <= 0 ? w.current : `${formatNumber(dpd, { tenant })} ${w.dpd}`;
    return (
      <Tooltip content={labels[step - 1]} hasHoverIndication={false}>
        <span tabIndex={0} className={cls('kasturi-ageing-inline')} style={style}>
          <AgeMark step={step} /><span>{text}</span><VisuallyHidden>, bucket {labels[step - 1]}</VisuallyHidden>
        </span>
      </Tooltip>
    );
  }

  // A bucket that was not given stays unknown (a dash in every column), never zero.
  const rows = labels.map((label, i) => ({ step: i + 1, label, amount: buckets[i]?.amount ?? null, count: buckets[i]?.count }));
  const total = rows.reduce((sum, r) => sum + (r.amount ?? 0), 0);
  const money = (v: number | null) => formatMoney(v, { tenant, scale })?.text ?? '—';
  const share = (v: number | null) => (v == null ? '—' : formatRate(total ? (v / total) * 100 : 0, null, { tenant, precision: 1 }));
  return (
    <figure className={cls('kasturi-ageing')} style={style}>
      {title ? <figcaption className="kasturi-ageing-caption"><span className="kasturi-ageing-title">{title}</span><span className="kasturi-meta kasturi-num">{w.total} {money(total)}</span></figcaption> : null}
      <div role="img" aria-label={rows.map((r) => `${r.label} ${share(r.amount)}`).join(', ')} className="kasturi-ageing-bar">
        {rows.filter((r) => (r.amount ?? 0) > 0).map((r) => <span key={r.step} style={{ flex: `${r.amount} 0 0`, background: `var(--kasturi-color-age-${r.step})` }} />)}
      </div>
      {hasLegend ? (
        <div role="table" className="kasturi-ageing-legend">
          <span role="row">
            {['Bucket', 'Accounts', 'Outstanding', 'Share'].map((h, i) => <span key={h} role="columnheader" className={i ? 'kasturi-meta kasturi-num' : 'kasturi-meta'}>{h}</span>)}
          </span>
          {rows.map((r) => (
            <span key={r.step} role="row">
              <span role="cell" className="kasturi-ageing-bucket"><AgeMark step={r.step} /><span>{r.label}</span></span>
              <span role="cell" className="kasturi-meta kasturi-num">{r.count == null ? '—' : formatNumber(r.count, { tenant })}</span>
              <span role="cell" className="kasturi-num kasturi-ageing-amount">{money(r.amount)}</span>
              <span role="cell" className="kasturi-meta kasturi-num kasturi-ageing-share">{share(r.amount)}</span>
            </span>
          ))}
        </div>
      ) : null}
    </figure>
  );
}
