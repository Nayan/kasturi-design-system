/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { CSSProperties } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { formatDate, formatRate, minorDigits } from '../format/index.ts';
import { AsOfChip } from './AsOfChip.tsx';
import { Footing, FootingRow } from './Footing.tsx';
import { Money } from './Money.tsx';
import { useTenant } from './TenantProvider.tsx';

/* A savings or current account balance that foots: ledger − uncleared − holds − minimum + overdraft = available.
 * If the core reports another available figure than the parts add up to, it says so and asks for a refresh before posting.
 * The markup is Kasturi's; Astryx part: Icon. */

export interface AccountHold { label: string; amount: number; ref?: string }

export interface AccountBalanceProps {
  currency?: string;
  locale?: string;
  ledger: number | null | undefined;
  /** Cheques in clearing. */
  uncleared?: number;
  holds?: AccountHold[];
  minimumBalance?: number;
  overdraftLimit?: number;
  /** What the core reports as available. Left out: the parts' own sum is shown. */
  available?: number | null;
  accruedInterest?: number | null;
  /** Percent a year. */
  interestRate?: number | null;
  interestBasis?: string;
  /** ISO date of the last interest posting. */
  lastPosted?: string;
  /** ISO string: when the balance was read. */
  asOf?: string;
  /** compact: the headline only, without the parts. */
  variant?: 'full' | 'compact';
  className?: string;
  style?: CSSProperties;
}

export function AccountBalance({ currency, locale, ledger, uncleared = 0, holds = [], minimumBalance = 0, overdraftLimit = 0, available, accruedInterest, interestRate, interestBasis, lastPosted, asOf, variant = 'full', className, style }: AccountBalanceProps) {
  const tenant = useTenant({ currency, locale });
  // Rounded to the currency's own minor unit: 2 decimals for most, 3 for KWD and BHD, none for JPY.
  const unit = 10 ** minorDigits(tenant.currency); const round = (v: number) => Math.round(v * unit) / unit;
  const holdTotal = round(holds.reduce((sum, h) => sum + (h.amount || 0), 0));
  const computed = ledger == null ? null : round(ledger - uncleared - holdTotal - minimumBalance + overdraftLimit);
  const avail = available ?? computed;
  const isMismatch = available != null && computed != null && Math.abs(available - computed) > 0.4 / unit;
  const money = (v: number | null | undefined, variant?: 'column' | 'kpi') => <Money amount={v} variant={variant} scale="none" currency={tenant.currency} locale={tenant.locale} />;
  return (
    <div className={className ? `kasturi-balance ${className}` : 'kasturi-balance'} data-variant={variant} style={style}>
      <div className="kasturi-balance-head">
        <div className="kasturi-balance-headline">
          <span className="kasturi-overline">Available balance</span>
          {money(avail, 'kpi')}
          <span className="kasturi-meta kasturi-inline-figure">Ledger balance {money(ledger)}</span>
        </div>
        {asOf ? <AsOfChip asOf={asOf} locale={tenant.locale} /> : null}
      </div>
      {variant === 'full' ? (
        <>
          <Footing label="How available balance is calculated">
            <FootingRow label="Ledger balance" value={money(ledger, 'column')} />
            {uncleared ? <FootingRow op={'−'} label="Uncleared deposits" sub="Cheques in clearing" value={money(-uncleared, 'column')} /> : null}
            {holds.length ? <FootingRow op={'−'} label={`On hold · ${holds.length}`} value={money(-holdTotal, 'column')} /> : null}
            {holds.map((h, i) => (
              <div key={i} role="listitem" className="kasturi-footing-row kasturi-meta kasturi-balance-hold">
                <span><Icon icon="kasturi:lock" size="xsm" color="inherit" /><span>{h.label}</span>{h.ref ? <span data-kasturi-id="">{h.ref}</span> : null}</span>
                <span>{money(-h.amount)}</span>
              </div>
            ))}
            {minimumBalance ? <FootingRow op={'−'} label="Minimum balance" sub="Set by product" value={money(-minimumBalance, 'column')} /> : null}
            {overdraftLimit ? <FootingRow op="+" label="Overdraft limit" value={money(overdraftLimit, 'column')} /> : null}
            <FootingRow op="=" label="Available balance" value={money(avail, 'column')} isTotal />
          </Footing>
          {isMismatch ? (
            <span role="alert" className="kasturi-balance-mismatch">
              <Icon icon="warning" size="sm" color="warning" />
              <span>Core reports {money(available)}. Components foot to {money(computed)}. Refresh before you post.</span>
            </span>
          ) : null}
          {accruedInterest != null || interestRate != null ? (
            <div className="kasturi-meta kasturi-inline-figure kasturi-balance-interest">
              {interestRate != null ? <span>Interest <b>{formatRate(interestRate, interestBasis, { tenant })}</b></span> : null}
              {accruedInterest != null ? <span>Accrued, not yet posted {money(accruedInterest)}</span> : null}
              {lastPosted ? <span>Last posted {formatDate(lastPosted, { tenant })}</span> : null}
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
