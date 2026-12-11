/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { CSSProperties, ReactNode } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { formatDate, formatNumber, formatRate } from '../format/index.ts';
import { Money } from './Money.tsx';
import { useTenant } from './TenantProvider.tsx';

/* A fixed or recurring deposit: where today sits between opening and maturity, the principal (or deposits to date), the rate with
 * its basis, interest to date, the maturity amount, the instalment strip for a recurring deposit, the maturity instruction and
 * what an early closure pays. The markup is Kasturi's; Astryx part: Icon. */

export interface DepositTermProps {
  kind?: 'fixed' | 'recurring';
  currency?: string;
  locale?: string;
  /** fixed: the amount placed. */
  principal?: number | null;
  /** recurring: one instalment, how often, and how the schedule stands. missedAt = instalment numbers, 1-based. */
  instalment?: number | null;
  frequency?: string;
  paid?: { done: number; total: number; missed?: number; missedAt?: number[] };
  depositedToDate?: number | null;
  /** Percent a year, and the words for its basis: "p.a., compounded quarterly". */
  rate: number;
  rateBasis?: ReactNode;
  /** ISO dates. */
  startDate: string;
  maturityDate: string;
  today?: string;
  /** "12 months". */
  termLabel?: string;
  interestToDate?: number | null;
  maturityAmount?: number | null;
  nextDue?: string;
  /** The maturity instruction, in words. */
  onMaturity?: ReactNode;
  earlyClosure?: { amount: number; basis: ReactNode };
  state?: 'active' | 'overdue' | 'matured' | 'closed';
  className?: string;
  style?: CSSProperties;
}

const DAY = 86400000;
// A date-only string is read at noon UTC, so it stays the same calendar day in every tenant's zone.
const time = (s: string) => new Date(s + (s.length === 10 ? 'T12:00:00Z' : '')).getTime();

export function DepositTerm({ kind = 'fixed', currency, locale, principal, instalment, frequency = 'monthly', paid, depositedToDate, rate, rateBasis, startDate, maturityDate, today, termLabel, interestToDate, maturityAmount, nextDue, onMaturity, earlyClosure, state = 'active', className, style }: DepositTermProps) {
  const tenant = useTenant({ currency, locale });
  const t0 = time(startDate); const t1 = time(maturityDate); const now = time(today || startDate);
  const pct = Math.max(0, Math.min(1, (now - t0) / (t1 - t0 || 1))) * 100;
  const daysLeft = Math.round((t1 - now) / DAY);
  const money = (v: number | null | undefined) => <Money amount={v} currency={tenant.currency} locale={tenant.locale} />;
  const n = (v: number) => formatNumber(v, { tenant });
  const figures: [string, ReactNode, ReactNode?][] = [
    kind === 'fixed' ? ['Principal', money(principal)] : ['Deposited to date', money(depositedToDate)],
    ['Rate', <b key="r">{formatRate(rate, null, { tenant })}</b>, rateBasis],
    ['Interest to date', money(interestToDate)],
    ['At maturity', <strong key="m">{money(maturityAmount)}</strong>, 'Before tax'],
  ];
  const elapsed = paid ? paid.done + (paid.missed || 0) : 0;
  return (
    <div className={className ? `kasturi-term ${className}` : 'kasturi-term'} style={style}>
      <div className="kasturi-term-track-block">
        <div className="kasturi-term-head">
          <strong>{kind === 'fixed' ? 'Fixed deposit' : 'Recurring deposit'}{termLabel ? ' · ' + termLabel : ''}</strong>
          {/* Time to maturity is counted from today, so without today it is not said. Past maturity it is not said either. */}
          <span className="kasturi-meta">{today && daysLeft >= 0 && (state === 'active' || state === 'overdue') ? (daysLeft ? `Matures in ${n(daysLeft)} ${daysLeft === 1 ? 'day' : 'days'}` : 'Matures today') : null}</span>
        </div>
        <div aria-hidden="true" className="kasturi-term-track" style={{ '--kasturi-term-at': `${pct}%` } as CSSProperties}><span /><span /></div>
        <div className="kasturi-meta kasturi-term-dates" style={{ '--kasturi-term-at': `${pct}%` } as CSSProperties}>
          <span>Opened <bdi>{formatDate(startDate, { tenant })}</bdi></span>
          {today ? <span className="kasturi-term-today">Today {formatDate(today, { tenant })}</span> : null}
          <span>Matures <bdi>{formatDate(maturityDate, { tenant })}</bdi></span>
        </div>
      </div>
      <div className="kasturi-strip" style={{ '--kasturi-strip-min': '150px' } as CSSProperties}>
        {figures.map(([label, value, sub]) => (
          <div key={label}><span className="kasturi-overline">{label}</span><span className="kasturi-strip-figure">{value}</span>{sub ? <span className="kasturi-meta">{sub}</span> : null}</div>
        ))}
      </div>
      {kind === 'recurring' && paid ? (
        <div className="kasturi-term-instalments">
          <div className="kasturi-term-instalments-head">
            <b>Instalments</b>
            <span className="kasturi-meta">{n(paid.done)} of {n(paid.total)} paid · {money(instalment)} {frequency}{paid.missed ? ` · ${n(paid.missed)} missed` : ''}</span>
            {nextDue ? <span className="kasturi-meta kasturi-term-next">Next due <b>{formatDate(nextDue, { tenant })}</b></span> : null}
          </div>
          <div role="img" aria-label={`${paid.done} of ${paid.total} instalments paid${paid.missed ? `, ${paid.missed} missed` : ''}${paid.missedAt?.length ? ` (instalment ${paid.missedAt.join(', ')})` : ''}`} className="kasturi-term-cells">
            {Array.from({ length: paid.total }, (_, i) => (
              <span key={i} data-cell={(paid.missedAt || []).includes(i + 1) ? 'missed' : i < elapsed ? 'paid' : 'due'} data-next={i === elapsed && state !== 'matured' ? '' : undefined} />
            ))}
          </div>
          <div className="kasturi-meta kasturi-term-key">
            <span><i data-cell="paid" />Paid</span>
            {paid.missed ? <span><i data-cell="missed" />Missed</span> : null}
            <span><i data-cell="due" />Due</span>
          </div>
        </div>
      ) : null}
      {onMaturity || earlyClosure ? (
        <div className="kasturi-term-notes">
          {onMaturity ? <div><Icon icon="kasturi:calendar-clock" size="sm" color="secondary" /><span><b>On maturity</b><span className="kasturi-meta">{onMaturity}</span></span></div> : null}
          {earlyClosure ? <div><Icon icon="warning" size="sm" color="secondary" /><span><b>If closed early today {money(earlyClosure.amount)}</b><span className="kasturi-meta">{earlyClosure.basis}</span></span></div> : null}
        </div>
      ) : null}
    </div>
  );
}
