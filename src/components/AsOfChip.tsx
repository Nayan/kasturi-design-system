/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { CSSProperties } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { formatDate, formatDateTime, KasturiWords } from '../format/index.ts';
import { useTenant } from './TenantProvider.tsx';

/* How fresh a figure is: the business date it belongs to and when it was computed. Sits in a Section header or under a KPI.
 * Kasturi's chip markup with Astryx Icon and Link. The date grammar is Kasturi's (src/format), so Astryx Timestamp is not used. */

export interface AsOfChipProps {
  /** When the figure was computed. ISO string. */
  asOf: string;
  /** The business date the figure belongs to. Shown only when it differs from the day of asOf. */
  businessDate?: string;
  /** fresh · stale (warning tint, with Refresh when given) · refreshing. */
  state?: 'fresh' | 'stale' | 'refreshing';
  timeZone?: string;
  zoneLabel?: string;
  locale?: string;
  onRefresh?: () => void;
  /** Why a stale figure cannot be refreshed now. Shown on the disabled Refresh link. */
  refreshDisabledReason?: string;
  className?: string;
  style?: CSSProperties;
}

export function AsOfChip({ asOf, businessDate, state = 'fresh', timeZone, zoneLabel, locale, onRefresh, refreshDisabledReason, className, style }: AsOfChipProps) {
  const tenant = useTenant({ timeZone, zoneLabel, locale });
  const w = KasturiWords.lookup(tenant.locale);
  const computed = formatDateTime(asOf, { tenant });
  const bd = businessDate ? formatDate(businessDate, { tenant }) : null;
  const twoDates = bd && bd !== formatDate(asOf, { tenant });
  const lead = state === 'stale' ? w.stale + ' · ' : state === 'refreshing' ? w.refreshing + ' · ' : '';
  return (
    <span className={className ? `kasturi-as-of ${className}` : 'kasturi-as-of'} data-state={state} style={style}>
      <Icon icon={state === 'stale' ? 'warning' : state === 'refreshing' ? 'kasturi:refresh-cw' : 'clock'} size="xsm" />
      <span>
        {lead}
        {twoDates ? <>{w.businessDate} {bd}<span aria-hidden="true" className="kasturi-as-of-sep"> · </span>{w.computed} {computed}</> : <>{w.asOf} {computed}</>}
      </span>
      {state === 'stale' && (onRefresh || refreshDisabledReason) ? (
        <Link type="inherit" weight="semibold" hasUnderline onClick={onRefresh} isDisabled={!onRefresh} tooltip={onRefresh ? undefined : refreshDisabledReason}>{w.refresh}</Link>
      ) : null}
    </span>
  );
}
