/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { CSSProperties, ReactNode } from 'react';
import { Card } from '@astryxdesign/core/Card';
import { Icon } from '@astryxdesign/core/Icon';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { MINUS, formatMoney, formatNumber, formatRate, minorDigits } from '../format/index.ts';
import { useTenant } from './TenantProvider.tsx';
import { Money } from './Money.tsx';
import type { MoneyProps } from './Money.tsx';
import { CitedFigure } from './CitedFigure.tsx';
import type { CitedFigureProps } from './CitedFigure.tsx';
import { AsOfChip } from './AsOfChip.tsx';
import type { AsOfChipProps } from './AsOfChip.tsx';

/* One headline figure with its change, what the change is measured against, where the figure comes from and how fresh it is.
 * variant "card" is an Astryx Card. variant "flush" is a cell of a KPI strip inside a Section (padding={0}), divided by hairlines.
 * The change is never colour alone: it carries its sign, and an unfavourable one a warning glyph. */

export interface KpiTileProps {
  label: string;
  /** null = not available. */
  amount: number | null | undefined;
  currency?: string;
  locale?: string;
  scale?: MoneyProps['scale'];
  /** Leave out for money. "%" or "% of book" for a rate. Any other word for a count: "accounts". */
  unit?: string;
  /** The change, in the same unit as amount (percentage points for a rate). */
  delta?: number | null;
  /** What the change is measured against: "vs 30 Sept". */
  deltaBasis?: string;
  /** Whether up is good (deposits), bad (arrears) or neither. */
  polarity?: 'up-good' | 'down-good' | 'neutral';
  provenance?: Omit<CitedFigureProps, 'children'>;
  asOf?: string;
  businessDate?: string;
  asOfState?: AsOfChipProps['state'];
  onRefresh?: () => void;
  isLoading?: boolean;
  /** Why there is no figure. Replaces the change line. */
  unavailableReason?: string;
  footnote?: ReactNode;
  variant?: 'card' | 'flush';
  precision?: number;
  className?: string;
  style?: CSSProperties;
}

export function KpiTile({
  label, amount, currency, locale, scale = 'auto', unit, delta, deltaBasis, polarity = 'up-good', provenance, asOf, businessDate, asOfState = 'fresh', onRefresh,
  isLoading = false, unavailableReason, footnote, variant = 'card', precision, className, style,
}: KpiTileProps) {
  const tenant = useTenant({ currency, locale });
  const isMoney = unit === undefined;
  const isPct = !isMoney && unit.trim().startsWith('%');
  // The change is rounded as it will be shown first, so its sign and tone are those of the digits printed: −0.04 pp is 0.0 pp, with no warning.
  const change = delta == null ? null : Number(delta.toFixed(isMoney ? minorDigits(tenant.currency) : isPct ? 1 : 0)) || 0;
  const tone = !change || polarity === 'neutral' ? 'neutral' : (change > 0) === (polarity === 'up-good') ? 'positive' : 'negative';
  const value = unavailableReason ? null : amount;
  // A cited figure is one tab stop: the provenance card lists the exact figure, so the scaled Money needs no tooltip of its own.
  const exact = provenance && isMoney ? formatMoney(value, { tenant, scale, precision }) : null;

  const figure = isMoney ? <Money amount={isLoading ? undefined : value} currency={currency} locale={locale} variant="kpi" scale={scale} precision={precision} skeletonChars={9} hasExactOnHover={!provenance} />
    : isLoading ? <Money amount={undefined} variant="kpi" skeletonChars={6} />
    : (
      <span className="kasturi-kpi-number" data-empty={value == null ? '' : undefined}>
        {value == null ? '—' : isPct ? formatRate(value, null, { tenant, precision: precision ?? 1 }) : formatNumber(value, { tenant, precision: precision ?? 0 })}
        {value == null ? null : <span className="kasturi-kpi-unit">{isPct ? unit.trim().slice(1).trim() || null : unit}</span>}
      </span>
    );

  const body = (
    <>
      <span className="kasturi-overline kasturi-kpi-label">{label}</span>
      <span className="kasturi-kpi-figure">{provenance && !isLoading && value != null ? <CitedFigure exact={exact?.isScaled ? exact.exact : undefined} {...provenance}>{figure}</CitedFigure> : figure}</span>
      {unavailableReason ? <span className="kasturi-kpi-meta">{unavailableReason}</span> : change != null && !isLoading ? (
        <span className="kasturi-kpi-row">
          {isMoney ? <Money amount={change} currency={currency} locale={locale} variant="delta" scale={scale} tone={tone} /> : (
            <span className="kasturi-money" data-variant="delta" data-tone={tone}>
              {tone === 'negative' ? <Icon icon="warning" size="xsm" /> : null}
              {change > 0 ? '+' : change < 0 ? MINUS : ''}{formatNumber(Math.abs(change), { tenant, precision: isPct ? 1 : 0 })}{isPct ? ' pp' : unit ? ' ' + unit : ''}
            </span>
          )}
          {deltaBasis ? <span className="kasturi-kpi-meta">{deltaBasis}</span> : null}
          {tone !== 'neutral' ? <VisuallyHidden>{tone === 'positive' ? 'favourable' : 'unfavourable'}</VisuallyHidden> : null}
        </span>
      ) : null}
      {asOf || footnote ? (
        <span className="kasturi-kpi-row kasturi-kpi-foot">
          {asOf ? <AsOfChip asOf={asOf} businessDate={businessDate} state={asOfState} onRefresh={onRefresh} /> : null}
          {footnote ? <span className="kasturi-kpi-meta">{footnote}</span> : null}
        </span>
      ) : null}
    </>
  );
  const shared = { role: 'group', 'aria-label': label, 'aria-busy': isLoading || undefined, className: className ? `kasturi-kpi ${className}` : 'kasturi-kpi', style };
  return variant === 'flush' ? <div {...shared} data-variant="flush">{body}</div> : <Card {...shared} padding={4}>{body}</Card>;
}
