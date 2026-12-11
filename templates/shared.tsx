/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* What the template screens share: the specimen bank's standing data, the tenant picker and the preview page around each screen.
 * Preview only, not part of the package. A real app keeps the shell's data in its own state and router. */
import { useEffect, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { Theme } from '@astryxdesign/core/theme';
import { kasturiTheme } from '../dist/kasturi.js';
import type { AppShellProps } from '../src/components/index.ts';
import { BrowserFrame } from '../src/preview/BrowserFrame.tsx';
import { PhoneFrame } from '../src/preview/PhoneFrame.tsx';

/** The preview options. Each one is a query parameter (?theme=dark&locale=fr-SN) and a control in the bar above the screen. */
export interface TemplateProps {
  theme: 'light' | 'dark';
  density: 'comfortable' | 'dense';
  /** One of TENANTS; currency and time zone follow it. */
  locale: string;
  /** browser: preview chrome around the screen. none: the screen alone, as it ships. */
  frame: 'browser' | 'none';
  panel: 'auto' | 'open' | 'closed';
  sidebar: 'auto' | 'expanded' | 'collapsed';
  /** Interest posting: where the run stands. */
  state: 'review' | 'running' | 'posted';
  /** Teller till: how the cash count comes out. */
  count: 'short' | 'balanced' | 'empty';
  /** Term deposit: which product. */
  kind: 'fixed' | 'recurring';
  /** Phone flows (transfer, apply, repay, close early, collection sheet, field repayment): where the flow stands. */
  step: 'enter' | 'review' | 'done';
}

export const TENANTS: Record<string, [currency: string, timeZone: string]> = {
  'en-KE': ['KES', 'Africa/Nairobi'], 'fr-SN': ['XOF', 'Africa/Dakar'], 'ar-AE': ['AED', 'Asia/Dubai'], 'es-MX': ['MXN', 'America/Mexico_City'], 'en-IN': ['INR', 'Asia/Kolkata'],
};
export const OPTIONS: { [K in keyof TemplateProps]: readonly TemplateProps[K][] } = {
  theme: ['light', 'dark'], density: ['comfortable', 'dense'], locale: Object.keys(TENANTS), frame: ['browser', 'none'], panel: ['auto', 'open', 'closed'],
  sidebar: ['auto', 'expanded', 'collapsed'], state: ['review', 'running', 'posted'], count: ['short', 'balanced', 'empty'], kind: ['fixed', 'recurring'], step: ['enter', 'review', 'done'],
};
const LABELS: Partial<Record<keyof TemplateProps, string>> = { theme: 'Theme', density: 'Density', locale: 'Tenant', sidebar: 'Sidebar', state: 'Run', count: 'Count', kind: 'Product', step: 'Step' };
export const DEFAULTS: TemplateProps = { theme: 'light', density: 'comfortable', locale: 'en-KE', frame: 'browser', panel: 'auto', sidebar: 'auto', state: 'review', count: 'short', kind: 'fixed', step: 'enter' };
export const tenantOf = (locale: string) => { const [currency, timeZone] = TENANTS[locale] ?? TENANTS['en-KE']; return { locale, currency, timeZone }; };

export const INSTITUTION = { name: 'Tamarind Community Bank', mark: 'TC', branch: 'Kisumu Central', branchCode: 'KSM-014' };
export const COUNTS = { tasks: '12', approvals: '5', clients: '21,408', kyc: '214', savings: '18,902', current: '1,244', fixed: '2,318', recurring: '3,071', holds: '57', maturities: '41', loans: '26,627', disbursals: '42', collections: '1,313', promises: '88', journals: '316', users: '38' };
// Sidebar item → the template that shows it. Items without a template stay plain.
const PAGES = { overview: 'portal-workspace', clients: 'customer-360', savings: 'savings-account', fixed: 'term-deposit', recurring: 'term-deposit', interest: 'interest-posting', portfolio: 'portfolio-dashboard', loans: 'loan-account', disbursals: 'disbursal-entry', collections: 'collections-worklist', till: 'teller-till', statements: 'statement-of-account' };

/** The shell's standing data for the specimen bank; `screen` is what this screen adds. Sidebar links carry the preview options along. */
export function shellBase(props: TemplateProps, screen: Partial<AppShellProps>): AppShellProps {
  const links = Object.fromEntries(Object.entries(PAGES).map(([nav, page]) => [nav, `../${page}/index.html${typeof location === 'undefined' ? '' : location.search}`]));
  return {
    tenant: tenantOf(props.locale), institution: INSTITUTION, businessDate: '2026-10-07', syncedAt: '2026-10-07T15:42:00Z', version: 'Mifos X 1.9', environment: 'Production',
    links, counts: COUNTS, panelState: props.panel, density: props.density, ...screen,
  };
}

/** The screen in preview chrome, laid out at 1440×900 and scaled to fit. frame="none" shows it alone. */
export function TemplatePage({ frame, url, children }: TemplateProps & { url: string; children: ReactNode }) {
  return <BrowserFrame url={url} bare={frame === 'none'}>{children}</BrowserFrame>;
}

/** A phone screen in a phone, laid out at 390×844. frame="none" shows it alone, filling the window as it does on a real phone. */
export function PhonePage({ frame, children }: TemplateProps & { children: ReactNode }) {
  return <PhoneFrame bare={frame === 'none'}>{children}</PhoneFrame>;
}

/** What the preview hands a flow besides its options: the way to move it to another step. */
export interface FlowProps { onStep?: (step: TemplateProps['step']) => void }

export interface Template { Page: ComponentType<TemplateProps & FlowProps>; defaults?: Partial<TemplateProps>; tweaks?: readonly (keyof TemplateProps)[]; /** phone: built on PhoneShell, whose density is always touch. */ device?: 'phone' }

/** Reads the options from the query string (anything not on the list falls back to the default) and keeps the two in step. */
export function TemplateRoot({ Page, defaults, tweaks = [], device }: Template) {
  const [props, setProps] = useState<TemplateProps>(() => {
    const query = new URLSearchParams(location.search);
    const base: TemplateProps = { ...DEFAULTS, ...defaults };
    const read = <K extends keyof TemplateProps>(k: K) => { const v = query.get(k) as TemplateProps[K] | null; return v !== null && OPTIONS[k].includes(v) ? v : base[k]; };
    return Object.fromEntries((Object.keys(OPTIONS) as (keyof TemplateProps)[]).map((k) => [k, read(k)])) as unknown as TemplateProps;
  });
  const set = (key: keyof TemplateProps, value: string) => {
    const query = new URLSearchParams(location.search); query.set(key, value);
    history.replaceState(null, '', `?${query}`); setProps({ ...props, [key]: value });
  };
  useEffect(() => { document.documentElement.dataset.theme = props.theme; }, [props.theme]);
  const shown: (keyof TemplateProps)[] = ['theme', ...(device === 'phone' ? [] : ['density' as const]), 'locale', ...tweaks];
  return (
    <Theme theme={kasturiTheme} mode={props.theme}>
      <div className="kasturi-template" data-theme={props.theme}>
        {props.frame === 'none' ? null : (
          <form className="kasturi-template-bar" aria-label="Preview options" onSubmit={(e) => e.preventDefault()}>
            <a href="../index.html">All templates</a>
            {shown.map((key) => (
              <label key={key}>{LABELS[key]}
                <select value={props[key]} onChange={(e) => set(key, e.target.value)}>{OPTIONS[key].map((o) => <option key={o}>{o}</option>)}</select>
              </label>
            ))}
          </form>
        )}
        <Page {...props} onStep={(step) => set('step', step)} />
      </div>
    </Theme>
  );
}
