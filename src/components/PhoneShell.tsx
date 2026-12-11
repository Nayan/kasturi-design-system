/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import type { ReactNode } from 'react';
import { AppShell as AstryxAppShell } from '@astryxdesign/core/AppShell';
import { TopNav } from '@astryxdesign/core/TopNav';
import { Heading } from '@astryxdesign/core/Heading';
import { Icon } from '@astryxdesign/core/Icon';
import type { IconProps } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import type { TenantInput } from '../format/index.ts';
import { TenantProvider } from './TenantProvider.tsx';

/* The shell for a phone screen: a client's own banking, or a field officer's round.
 *   top bar (the institution's mark, or back · title · one or two icon actions) · main, the only part that scrolls
 *   · footer (the screen's one primary action, within reach of a thumb) · tab bar (3 to 5 destinations)
 *
 * Built from Astryx parts: AppShell (page frame, skip link, main landmark), TopNav, Heading, IconButton.
 * Kasturi's own markup, with Astryx tokens: the footer and the tab bar. Astryx has no bottom tab bar.
 * The density is touch: every control inside is at least 44px and body text is 16px (src/kasturi.css).
 * AppShell stays the shell for staff screens on a desk. */

export interface PhoneTab {
  id: string;
  /** Always shown: a tab is never an icon alone. */
  label: string;
  icon: IconProps['icon'];
  href?: string;
  /** Things waiting behind the tab. */
  count?: number;
}

export interface PhoneShellProps {
  /** Scopes currency, locale and zone for every figure inside. */
  tenant?: TenantInput;
  title: string;
  /** One line under the title: the account, or where a flow stands ("Step 2 of 3"). */
  subtitle?: ReactNode;
  /** An inner screen: a back button takes the place of the institution's mark. */
  back?: { label?: string; href?: string; onClick?: () => void };
  institution?: { name?: string; mark?: string };
  /** One or two icon buttons at the end of the top bar. */
  actions?: ReactNode;
  /** Leave out inside a flow: a payment under way has one way forward and one way back. */
  tabs?: PhoneTab[];
  tab?: string;
  onTabChange?: (id: string) => void;
  /** The screen's one primary action. It stays above the tab bar while the page scrolls. */
  footer?: ReactNode;
  theme?: 'light' | 'dark';
  children?: ReactNode;
}

/** Wraps the shell in a TenantProvider when `tenant` is given, so every figure inside resolves the same locale. */
export function PhoneShell({ tenant, ...props }: PhoneShellProps) {
  if (tenant) return <TenantProvider {...tenant} style={{ height: '100%', minHeight: 0 }}><Shell {...props} /></TenantProvider>;
  return <Shell {...props} />;
}

function Shell({ title, subtitle, back, institution = {}, actions, tabs = [], tab, onTabChange, footer, theme, children }: Omit<PhoneShellProps, 'tenant'>) {
  const start = back
    ? <IconButton variant="ghost" label={back.label || 'Back'} href={back.href} onClick={back.onClick} icon={<Icon icon="chevronLeft" data-kasturi-flip="" />} />
    : institution.name || institution.mark ? <span className="kasturi-phone-mark" role="img" aria-label={institution.name}>{institution.mark || initials(institution.name)}</span> : null;
  const topBar = (
    <TopNav label="Screen" className="kasturi-phone-bar"
      startContent={(
        <div className="kasturi-phone-bar-start">
          {start}
          <div className="kasturi-phone-title">
            <Heading level={1}>{title}</Heading>
            {subtitle ? <span className="kasturi-meta">{subtitle}</span> : null}
          </div>
        </div>
      )}
      endContent={actions ? <div className="kasturi-phone-actions">{actions}</div> : undefined} />
  );
  return (
    <div className="kasturi-phone" data-theme={theme} data-density="touch" data-kasturi-phone="">
      <AstryxAppShell variant="section" mobileNav={false} contentPadding={0} topNav={topBar}>
        <div className="kasturi-phone-body">{children}</div>
      </AstryxAppShell>
      {footer ? <div className="kasturi-phone-footer">{footer}</div> : null}
      {tabs.length ? (
        <nav aria-label="Main" className="kasturi-phone-tabs">
          {tabs.map((t) => {
            const current = t.id === tab;
            const inner = (
              <>
                <span className="kasturi-phone-tab-icon"><Icon icon={t.icon} />{t.count ? <span className="kasturi-phone-tab-count">{t.count}<span className="kasturi-phone-hidden"> waiting</span></span> : null}</span>
                <span>{t.label}</span>
              </>
            );
            return t.href
              ? <a key={t.id} className="kasturi-phone-tab" href={t.href} aria-current={current ? 'page' : undefined} onClick={() => onTabChange?.(t.id)}>{inner}</a>
              : <button key={t.id} type="button" className="kasturi-phone-tab" aria-current={current ? 'page' : undefined} onClick={() => onTabChange?.(t.id)}>{inner}</button>;
          })}
        </nav>
      ) : null}
    </div>
  );
}

const initials = (s = '') => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
