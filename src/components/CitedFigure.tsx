/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { CSSProperties, ReactNode } from 'react';
import { HoverCard } from '@astryxdesign/core/HoverCard';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { formatDateTime } from '../format/index.ts';
import { useTenant } from './TenantProvider.tsx';

/* Any figure with its provenance: where it came from, the record, the formula, when it was computed.
 * Astryx HoverCard (opens on hover and on focus) holding an Astryx MetadataList. isInline prints the same facts under the figure,
 * for print and for places where hover is not available. */

export interface CitedFigureProps {
  /** The figure itself, usually a Money. */
  children: ReactNode;
  source?: ReactNode;
  /** The record identifier. Shown in the identifier face, never wrapped. */
  record?: ReactNode;
  formula?: ReactNode;
  /** ISO string. */
  computedAt?: string;
  /** The unscaled figure, when the one shown is scaled (Ksh 2.45B). Listed with the other facts. */
  exact?: ReactNode;
  timeZone?: string;
  zoneLabel?: string;
  locale?: string;
  /** Which edge of the figure the card lines up with. */
  align?: 'start' | 'end';
  isDefaultOpen?: boolean;
  /** Print the provenance under the figure instead of in a hover card. */
  isInline?: boolean;
  /** Heading of the card. */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

export function CitedFigure({ children, source, record, formula, computedAt, exact, timeZone, zoneLabel, locale, align = 'start', isDefaultOpen = false, isInline = false, label = 'Provenance', className, style }: CitedFigureProps) {
  const tenant = useTenant({ timeZone, zoneLabel, locale });
  const when = computedAt ? formatDateTime(computedAt, { tenant }) : null;
  const id = record ? <span className="kasturi-cited-id" data-kasturi-id="">{record}</span> : null;

  if (isInline) {
    return (
      <span className={className ? `kasturi-cited-inline ${className}` : 'kasturi-cited-inline'} style={style}>
        <span>{children}</span>
        <span className="kasturi-cited-facts">
          {exact ? <span>{exact}</span> : null}{source ? <span>{source}</span> : null}{id}{formula ? <span>{formula}</span> : null}{when ? <span>computed {when}</span> : null}
        </span>
      </span>
    );
  }

  const card = (
    <div className="kasturi-cited-card">
      <span className="kasturi-overline">{label}</span>
      <MetadataList label={{ position: 'start', width: 88 }}>
        {exact ? <MetadataListItem label="Exact">{exact}</MetadataListItem> : null}
        {source ? <MetadataListItem label="Source">{source}</MetadataListItem> : null}
        {id ? <MetadataListItem label="Record">{id}</MetadataListItem> : null}
        {formula ? <MetadataListItem label="Formula">{formula}</MetadataListItem> : null}
        {when ? <MetadataListItem label="Computed at">{when}</MetadataListItem> : null}
      </MetadataList>
    </div>
  );
  return (
    <HoverCard label={label} content={card} placement="below" alignment={align} isDefaultOpen={isDefaultOpen} hasHoverIndication={false}>
      <span tabIndex={0} className={className ? `kasturi-cited ${className}` : 'kasturi-cited'} style={style}>{children}</span>
    </HoverCard>
  );
}
