/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useId } from 'react';
import type { ReactNode } from 'react';
import { Section as AstryxSection } from '@astryxdesign/core/Section';
import type { SectionProps as AstryxSectionProps } from '@astryxdesign/core/Section';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Button } from './Button.tsx';
import type { ButtonProps } from './Button.tsx';
import { AsOfChip } from './AsOfChip.tsx';
import type { AsOfChipProps } from './AsOfChip.tsx';

/* A content region on a page: Astryx's Section (square, hairline, surface) with Kasturi's header on top.
 * The header carries the title, a count, the as-of that covers every figure inside, and text actions.
 * A figure region without an as-of is a defect. `padding={0}` runs tables and KPI strips edge to edge.
 * `tone="agent"` tints the body only; the agent surface only ever sits on a surface. */

export interface SectionAction {
  label: string;
  icon?: ReactNode;
  variant?: ButtonProps['variant'];
  onClick?: ButtonProps['onClick'];
  /** A disabled action must carry its reason. */
  disabledReason?: string;
}

export interface SectionProps extends Omit<AstryxSectionProps, 'variant' | 'dividers'> {
  title?: string;
  description?: ReactNode;
  /** Shown beside the title, e.g. "5 of 24". */
  count?: ReactNode;
  /** An Astryx Icon, shown before the title. */
  icon?: ReactNode;
  /** ISO timestamp the figures inside were computed at. */
  asOf?: string;
  asOfState?: AsOfChipProps['state'];
  businessDate?: string;
  actions?: SectionAction[];
  tone?: 'agent';
  footer?: ReactNode;
}

export function Section({ title, description, count, icon, asOf, asOfState, businessDate, actions = [], tone, footer, padding = 4, className, children, ...rest }: SectionProps) {
  const headingId = useId();
  const hasHeader = Boolean(title || actions.length || asOf);
  return (
    <AstryxSection {...rest} padding={0} dividers={['top', 'bottom', 'start', 'end']} role={title ? 'region' : undefined} aria-labelledby={title ? headingId : undefined}
      className={['kasturi-section', className].filter(Boolean).join(' ')}>
      {hasHeader ? (
        <header className="kasturi-section-header">
          <div className="kasturi-section-heading">
            <div className="kasturi-section-title">
              {icon}
              {title ? <Heading level={4} accessibilityLevel={2} id={headingId}>{title}</Heading> : null}
              {count != null ? <Text type="supporting" color="secondary" weight="medium">{count}</Text> : null}
            </div>
            {description ? <Text type="supporting" color="secondary">{description}</Text> : null}
          </div>
          {asOf ? <AsOfChip asOf={asOf} state={asOfState} businessDate={businessDate} /> : null}
          {actions.length ? (
            <div className="kasturi-section-actions">
              {actions.map((a) => a.disabledReason
                ? <Button key={a.label} size="sm" variant={a.variant || 'ghost'} label={a.label} icon={a.icon} isDisabled disabledReason={a.disabledReason} />
                : <Button key={a.label} size="sm" variant={a.variant || 'ghost'} label={a.label} icon={a.icon} onClick={a.onClick} />)}
            </div>
          ) : null}
        </header>
      ) : null}
      <AstryxSection variant="transparent" padding={padding} className="kasturi-section-body" data-tone={tone}>{children}</AstryxSection>
      {footer ? <footer className="kasturi-section-footer">{footer}</footer> : null}
    </AstryxSection>
  );
}
