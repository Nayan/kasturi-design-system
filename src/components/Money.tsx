/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Fragment } from 'react';
import type { HTMLAttributes } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { Tooltip } from '@astryxdesign/core/Tooltip';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { formatMoney, KasturiWords } from '../format/index.ts';
import type { MoneyOptions } from '../format/index.ts';
import { useTenant } from './TenantProvider.tsx';

/* One amount of money, in the tenant's grammar (src/format). The markup is Kasturi's: Astryx has no money figure.
 * Astryx parts: Tooltip (the exact figure behind a scaled one), Skeleton (loading), VisuallyHidden (the spoken form), Icon.
 * Rules it carries: tabular digits, U+2212 minus, null is a dash and never 0, the sign is in the text so colour is never the only cue. */

export interface MoneyProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** null = not available (shows a dash, never 0). undefined = still loading. */
  amount: number | null | undefined;
  currency?: string;
  locale?: string;
  digits?: string;
  /** inline: in a sentence · column: a table cell, end-aligned · kpi: a headline, scaled · delta: a change chip, always signed. */
  variant?: 'inline' | 'column' | 'kpi' | 'delta';
  scale?: MoneyOptions['scale'];
  precision?: number;
  signDisplay?: MoneyOptions['signDisplay'];
  /** Accounting style: no sign, Dr / Cr in the tenant's words. */
  drcr?: boolean;
  isLoading?: boolean;
  /** Width of the loading placeholder, in digits. */
  skeletonChars?: number;
  /** For delta: whether the change is good or bad for the reader. An unfavourable delta also gets a warning glyph. */
  tone?: 'neutral' | 'positive' | 'negative';
  /** A reversed entry: struck through, and read out as reversed. */
  isStruck?: boolean;
  isMuted?: boolean;
  /** A scaled figure (Ksh 2.45B) shows the exact one on hover and focus. */
  hasExactOnHover?: boolean;
}

export function Money({
  amount, currency, locale, digits, variant = 'inline', scale, precision, signDisplay, drcr = false, isLoading = false, skeletonChars = 12,
  tone = 'neutral', isStruck = false, isMuted = false, hasExactOnHover = true, className, ...rest
}: MoneyProps) {
  const tenant = useTenant({ currency, locale, digits });
  const attrs = { ...rest, className: className ? `kasturi-money ${className}` : 'kasturi-money', 'data-variant': variant, 'data-muted': isMuted ? '' : undefined };

  if (isLoading || amount === undefined) {
    return (
      <span {...attrs} aria-busy="true">
        <Skeleton width={`${skeletonChars}ch`} height={variant === 'kpi' ? '1.75rem' : variant === 'column' ? '0.8125rem' : '0.875em'} radius={1} />
        <VisuallyHidden>Loading amount</VisuallyHidden>
      </span>
    );
  }

  const f = formatMoney(amount, { tenant, scale: scale ?? (variant === 'kpi' ? 'auto' : 'none'), precision, signDisplay: signDisplay ?? (variant === 'delta' ? 'always' : 'auto'), drcr });
  if (!f) {
    const na = KasturiWords.lookup(tenant.locale).na;
    return <span {...attrs} data-empty="" title={na}><span aria-hidden="true">—</span><VisuallyHidden>{na}</VisuallyHidden></span>;
  }

  const hasTip = f.isScaled && hasExactOnHover;
  const figure = (
    <span {...attrs} data-kasturi-money="" data-tone={variant === 'delta' ? tone : undefined} tabIndex={hasTip ? 0 : undefined}>
      {variant === 'delta' && tone === 'negative' ? <Icon icon="warning" size="xsm" /> : null}
      <span aria-hidden="true" className="kasturi-money-text" data-struck={isStruck ? '' : undefined}>
        {f.parts.map((p, i) => (p.type === 'compact' ? <span key={i} className="kasturi-money-scale">{p.value}</span> : <Fragment key={i}>{p.value}</Fragment>))}
        {f.suffix ? <span className="kasturi-money-suffix">{f.suffix.trim()}</span> : null}
      </span>
      <VisuallyHidden>{f.spoken}{isStruck ? ', reversed' : ''}</VisuallyHidden>
    </span>
  );
  return hasTip ? <Tooltip content={f.exact} hasHoverIndication={false}>{figure}</Tooltip> : figure;
}
