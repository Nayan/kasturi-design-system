/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { ReactNode } from 'react';

/* A figure shown as the sum of its parts: one row per part with its operator, the total last. Used wherever an amount must
 * visibly foot: AccountBalance and TillSummary are built on it, and a screen uses it for a payoff quote, the total cost of a loan
 * or what a transfer debits. The total is computed from the parts by the caller, never typed beside them. */

export interface FootingProps { /** What the sum is, for a screen reader: "How the amount to close is made up". */ label: string; children: ReactNode }
export interface FootingRowProps { /** + − = ×, shown before the label. */ op?: string; label: ReactNode; /** A second, smaller line. */ sub?: ReactNode; value: ReactNode; isTotal?: boolean }

export function Footing({ label, children }: FootingProps) {
  return <div role="list" aria-label={label} className="kasturi-footing">{children}</div>;
}

export function FootingRow({ op = '', label, sub, value, isTotal = false }: FootingRowProps) {
  return (
    <div role="listitem" className="kasturi-footing-row" data-total={isTotal ? '' : undefined}>
      <span className="kasturi-footing-label">
        <span aria-hidden="true" className="kasturi-footing-op">{op}</span>
        <span className="kasturi-footing-text"><span>{label}</span>{sub ? <span className="kasturi-meta">{sub}</span> : null}</span>
      </span>
      <span className="kasturi-footing-value">{value}</span>
    </div>
  );
}
