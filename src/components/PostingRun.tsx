/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { CSSProperties, ReactNode } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { Step, Stepper } from '@astryxdesign/core/Stepper';
import { formatDate, formatDateTime, formatNumber } from '../format/index.ts';
import { Money } from './Money.tsx';
import { useTenant } from './TenantProvider.tsx';

/* A batch posting run (interest posting, charge application, accrual) from schedule to posted: the counts, the amounts,
 * the stages and the exceptions to resolve first. Figures never animate. Astryx parts: Stepper, ProgressBar, Icon. */

export interface PostingStage { label: string; detail?: string; state?: 'done' | 'current' | 'error' | 'todo' }
export interface PostingException { account: string; client: ReactNode; reason: ReactNode; amount?: number | null }

export interface PostingRunProps {
  title?: string;
  product?: string;
  /** ISO dates. */
  period?: { from: string; to: string };
  state?: 'scheduled' | 'running' | 'review' | 'posted' | 'failed';
  currency?: string;
  locale?: string;
  accounts?: { total?: number; done?: number; exceptions?: number };
  /** Gross interest. */
  amount?: number | null;
  withheld?: number | null;
  stages?: PostingStage[];
  exceptions?: PostingException[];
  /** ISO strings. */
  scheduledFor?: string;
  postedAt?: string;
  className?: string;
  style?: CSSProperties;
}

export function PostingRun({ title = 'Interest posting', product, period, state = 'scheduled', currency, locale, accounts = {}, amount, withheld, stages = [], exceptions = [], scheduledFor, postedAt, className, style }: PostingRunProps) {
  const tenant = useTenant({ currency, locale });
  const money = (v: number | null | undefined, variant?: 'column') => <Money amount={v} variant={variant} currency={tenant.currency} locale={tenant.locale} />;
  const n = (v: number | undefined) => formatNumber(v, { tenant });
  const exceptionCount = accounts.exceptions ?? exceptions.length;
  const stats: [string, ReactNode][] = [
    ['Accounts', <span key="a">{n(accounts.done)}<span className="kasturi-run-of"> of {n(accounts.total)}</span></span>],
    ['Gross interest', money(amount)],
    ['Withholding tax', money(withheld == null ? null : -withheld)],
    [state === 'posted' ? 'Net credited' : 'Net to credit', <strong key="n">{money(amount == null ? null : amount - (withheld || 0))}</strong>],
    ['Exceptions', <span key="e" className="kasturi-run-exceptions">{exceptionCount ? <Icon icon="warning" size="sm" color="warning" /> : null}{n(exceptionCount)}</span>],
  ];
  const current = stages.findIndex((s) => s.state === 'current' || s.state === 'error');
  return (
    <div className={className ? `kasturi-run ${className}` : 'kasturi-run'} style={style}>
      <div className="kasturi-run-head">
        <strong>{title}</strong>
        <span className="kasturi-meta">{[product, period ? `${formatDate(period.from, { tenant })} – ${formatDate(period.to, { tenant })}` : null].filter(Boolean).join(' · ')}</span>
        <span className="kasturi-meta kasturi-run-when">{postedAt ? `Posted ${formatDateTime(postedAt, { tenant })}` : scheduledFor ? `Runs ${formatDateTime(scheduledFor, { tenant })}` : null}</span>
      </div>
      <div className="kasturi-strip" style={{ '--kasturi-strip-min': '140px' } as CSSProperties}>
        {stats.map(([label, value]) => <div key={label}><span className="kasturi-overline">{label}</span><span className="kasturi-strip-figure">{value}</span></div>)}
      </div>
      {state === 'running' ? (
        <div className="kasturi-run-progress">
          <ProgressBar label="Accounts calculated" isLabelHidden value={accounts.done ?? 0} max={accounts.total || 1} />
          <span className="kasturi-meta">{n(accounts.done)} of {n(accounts.total)} accounts calculated. Nothing posts until review is complete.</span>
        </div>
      ) : null}
      {stages.length ? (
        <Stepper label="Stages" activeStep={current < 0 ? (stages.every((s) => s.state === 'done') ? stages.length : 0) : current} horizontalOptions={{ minimumStepWidth: 112, collapsedVariant: 'withLabel' }}>
          {stages.map((s, i) => <Step key={s.label} step={i} label={s.label} description={s.detail} status={s.state === 'error' ? 'error' : undefined} />)}
        </Stepper>
      ) : null}
      {exceptions.length ? (
        <div className="kasturi-run-list">
          <span className="kasturi-overline">Exceptions · resolve or exclude before posting</span>
          {exceptions.map((x, i) => (
            <div key={i}>
              <span data-kasturi-id="">{x.account}</span>
              <span><span>{x.client}</span><span className="kasturi-meta">{x.reason}</span></span>
              {x.amount != null ? money(x.amount, 'column') : <span />}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
