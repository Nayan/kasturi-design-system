/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Fragment } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { formatDateTime } from '../format/index.ts';
import { Money } from './Money.tsx';
import { StatusChip } from './StatusChip.tsx';
import type { StatusChipProps } from './StatusChip.tsx';
import { useTenant } from './TenantProvider.tsx';

/* One event that cannot be edited: when (with its zone), who (a person, the system or an agent), what, on which record,
 * each field before → after, and why. Put the rows in an <ol>. The markup is Kasturi's: Astryx has no timeline. */

export interface AuditActor {
  name?: string;
  /** person (default) · system · agent. System and agent are tagged, and the marker changes shape. */
  kind?: 'person' | 'system' | 'agent';
  role?: string;
  /** The person an agent acted for. */
  on?: string;
}

export interface AuditChange {
  field: string;
  from: number | string | null | undefined;
  to: number | string | null | undefined;
  /** money: from and to are amounts, formatted for the tenant. */
  kind?: 'money';
  currency?: string;
  locale?: string;
}

export interface AuditTrailRowProps {
  /** ISO string. */
  at: string;
  timeZone?: string;
  zoneLabel?: string;
  locale?: string;
  actor?: AuditActor;
  action: ReactNode;
  /** The record identifier the event is about. */
  target?: string;
  changes?: AuditChange[];
  reason?: ReactNode;
  status?: Pick<StatusChipProps, 'tone' | 'label' | 'family'>;
  eventId?: string;
  /** First and last row of the list: the connecting line stops at the marker. */
  isFirst?: boolean;
  isLast?: boolean;
  className?: string;
  style?: CSSProperties;
}

const TAG = { person: null, system: 'System', agent: 'Agent' };

function Value({ change, value }: { change: AuditChange; value: AuditChange['from'] }) {
  if (value === null || value === undefined) return <span className="kasturi-meta">—</span>;
  if (change.kind === 'money' && typeof value === 'number') return <Money amount={value} currency={change.currency} locale={change.locale} />;
  return <span className="kasturi-audit-value">{String(value)}</span>;
}

export function AuditTrailRow({ at, timeZone, zoneLabel, locale, actor = {}, action, target, changes = [], reason, status, eventId, isFirst = false, isLast = false, className, style }: AuditTrailRowProps) {
  const tenant = useTenant({ timeZone, zoneLabel, locale });
  const kind = actor.kind ?? 'person';
  return (
    <li className={className ? `kasturi-audit ${className}` : 'kasturi-audit'} data-first={isFirst ? '' : undefined} data-last={isLast ? '' : undefined} style={style}>
      <time dateTime={at} className="kasturi-meta kasturi-audit-time">{formatDateTime(at, { tenant })}</time>
      <span aria-hidden="true" className="kasturi-audit-rail"><span className="kasturi-audit-line" /><span className="kasturi-audit-marker" data-kind={kind} /></span>
      <div className="kasturi-audit-body">
        <div className="kasturi-audit-line-1">
          {TAG[kind] ? <span className="kasturi-audit-tag" data-kind={kind}>{TAG[kind]}</span> : null}
          <span className="kasturi-audit-actor">{actor.name || 'Unknown actor'}</span>
          {actor.role ? <span className="kasturi-meta">{actor.role}</span> : null}
          <span>{action}</span>
          {target ? <span className="kasturi-audit-target" data-kasturi-id="">{target}</span> : null}
          {status ? <StatusChip {...status} size="sm" className="kasturi-audit-status" /> : null}
        </div>
        {changes.length ? (
          <dl className="kasturi-audit-changes">
            {changes.map((c, i) => (
              <Fragment key={i}>
                <dt>{c.field}</dt>
                <dd className="kasturi-audit-from"><Value change={c} value={c.from} /><VisuallyHidden>, changed to</VisuallyHidden></dd>
                <span aria-hidden="true" data-kasturi-flip="" className="kasturi-audit-arrow">→</span>
                <dd><Value change={c} value={c.to} /></dd>
              </Fragment>
            ))}
          </dl>
        ) : null}
        {reason ? <span className="kasturi-audit-reason"><span className="kasturi-meta">Reason · </span>{reason}</span> : null}
        {eventId || actor.on ? (
          <span className="kasturi-meta kasturi-audit-foot">
            {actor.on ? <span>on behalf of {actor.on}</span> : null}{eventId ? <span className="kasturi-audit-event" data-kasturi-id="">{eventId}</span> : null}
          </span>
        ) : null}
      </div>
    </li>
  );
}
