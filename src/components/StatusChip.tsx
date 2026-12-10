/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { CSSProperties, ReactNode } from 'react';
import { Tooltip } from '@astryxdesign/core/Tooltip';

/* A status, a money direction or an ageing bucket: three families that never share a colour.
 * The markup is Kasturi's. The canon fixes the recipe (tint + mark + dark text, never a solid fill, never colour alone)
 * and the ageing shapes, and Astryx Badge has neither. Astryx part: Tooltip, for the reason on a disabled chip. */

export const AGE_LABELS = ['Current', '1–30 days', '31–60 days', '61–90 days', '91+ days'];
const AGE_SHAPES = ['dot', 'half', 'full', 'ring', 'square'];
const DIRECTION = { credit: { glyph: '+', label: 'Credit' }, debit: { glyph: '−', label: 'Debit' } };
const clampStep = (n: unknown) => Math.min(5, Math.max(1, Number(n) || 1));

/** The grayscale channel for ageing: dot → half → full → ring → square. The shape carries the bucket; colour only reinforces it. */
export function AgeMark({ step }: { step: number }) {
  const n = clampStep(step);
  return <span aria-hidden="true" className="kasturi-age-mark" data-shape={AGE_SHAPES[n - 1]} style={{ '--kasturi-age': `var(--kasturi-color-age-${n})` } as CSSProperties} />;
}

export interface StatusChipProps {
  family?: 'status' | 'direction' | 'ageing';
  /** status: success · warning · error · info · neutral. direction: credit · debit. ageing: 1 to 5. */
  tone?: 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'credit' | 'debit' | 1 | 2 | 3 | 4 | 5;
  /** The words. Direction and ageing have their own when this is left out. */
  label?: ReactNode;
  size?: 'sm' | 'md';
  isDisabled?: boolean;
  /** Why the chip is disabled. Shown on hover and focus. */
  disabledReason?: string;
  className?: string;
  style?: CSSProperties;
}

export function StatusChip({ family = 'status', tone = 'neutral', label, size = 'md', isDisabled = false, disabledReason, className, style }: StatusChipProps) {
  let mark: ReactNode; let text = label; let chipTone: string | undefined = String(tone); let vars: CSSProperties | undefined;
  if (family === 'direction') {
    const key = tone === 'debit' ? 'debit' : 'credit';
    chipTone = key; text = label ?? DIRECTION[key].label;
    mark = <span aria-hidden="true" className="kasturi-chip-glyph">{DIRECTION[key].glyph}</span>;
  } else if (family === 'ageing') {
    const step = clampStep(tone);
    chipTone = undefined; text = label ?? AGE_LABELS[step - 1];
    vars = { '--kasturi-chip-bg': `var(--kasturi-color-age-${step}-muted)` } as CSSProperties;
    mark = <AgeMark step={step} />;
  } else {
    mark = <span aria-hidden="true" className="kasturi-chip-dot" />;
  }
  const reason = isDisabled ? disabledReason : undefined;
  const chip = (
    <span className={className ? `kasturi-chip ${className}` : 'kasturi-chip'} data-family={family} data-tone={chipTone} data-size={size}
      aria-disabled={isDisabled || undefined} tabIndex={reason ? 0 : undefined} style={{ ...vars, ...style }}>
      {mark}<span className="kasturi-chip-label">{text}</span>
    </span>
  );
  return reason ? <Tooltip content={reason} hasHoverIndication={false}>{chip}</Tooltip> : chip;
}
