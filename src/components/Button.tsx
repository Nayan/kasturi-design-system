/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useId } from 'react';
import { Button as AstryxButton } from '@astryxdesign/core/Button';
import type { ButtonProps as AstryxButtonProps } from '@astryxdesign/core/Button';
import { Spinner } from '@astryxdesign/core/Spinner';

/* Astryx's Button, carrying two Kasturi rules. Everything else (variants, sizes, icons, links) is Astryx's own API.
 *   1. A disabled button always says why, in words beside it. The type makes the reason mandatory.
 *   2. A busy button names the act ("Posting…") and keeps the words visible. Astryx alone shows only a spinner.
 * The label says what happens and to how much: "Deposit Ksh 18,450.00", never "Submit" or "OK".
 * Looks set once in the theme, not here: the outlined destructive variant (src/theme.ts) and the neutral disabled recipe (src/components.css). */

/** Kasturi's rule for anything that can be disabled: no disabled state without the reason in words. */
export type DisabledWithReason =
  | { isDisabled?: false; disabledReason?: undefined }
  | { isDisabled: boolean; /** Shown beside the button while it is disabled, and read out with it. */ disabledReason: string };

export type ButtonProps = Omit<AstryxButtonProps, 'isDisabled'> & DisabledWithReason & {
  /** What the button says while isLoading: the act in progress, e.g. "Posting…". Falls back to label. */
  busyLabel?: string;
};

export function Button({ isDisabled = false, disabledReason, isLoading = false, busyLabel, label, icon, endContent, onClick, clickAction, ...rest }: ButtonProps) {
  const reasonId = useId();
  if (isLoading) {
    // Astryx's own isLoading hides the label. Kasturi shows it, so the busy state is composed from Astryx parts instead:
    // spinner in the icon slot, the act as the label, focusable but not clickable. aria-disabled alone stops nothing, so the busy
    // button is also no submit button and no link: a second click on "Posting…" must not post twice.
    return <AstryxButton {...rest} type="button" href={undefined} onClick={(e) => e.preventDefault()} label={busyLabel || label} icon={<Spinner size="sm" shade="inherit" aria-label="" />} aria-busy aria-disabled />;
  }
  const button = (
    <AstryxButton {...rest} label={label} icon={icon} endContent={endContent} onClick={onClick} clickAction={clickAction}
      isDisabled={isDisabled} aria-describedby={isDisabled && disabledReason ? reasonId : rest['aria-describedby']} />
  );
  if (!isDisabled || !disabledReason) return button;
  return (
    <span className="kasturi-button-with-reason" data-full-width={rest.width === '100%' ? '' : undefined}>
      {button}
      <span id={reasonId} className="kasturi-button-reason">{disabledReason}</span>
    </span>
  );
}
