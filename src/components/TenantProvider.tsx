/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { createContext, createElement, useContext, useMemo } from 'react';
import type { CSSProperties, ElementType, ReactNode } from 'react';
import { resolveTenant } from '../format/index.ts';
import type { Tenant, TenantInput } from '../format/index.ts';
import { clean, layer } from '../format/tenant.ts';

/* The tenant (locale, currency, time zone, digits) as React context. Resolution itself lives in src/format/tenant.ts, with no React:
 *   component prop → nearest <TenantProvider> → KasturiTenant.apply() or <html lang> → fallback (en-US, USD, UTC). */
const TenantContext = createContext<TenantInput | null>(null);

/** The tenant a component formats for. Pass the component's own locale / currency / timeZone props; they win over the provider. */
export function useTenant(props: TenantInput = {}): Tenant { return resolveTenant(props, useContext(TenantContext)); }

export interface TenantProviderProps extends TenantInput {
  /** The wrapper element. It carries lang and dir, so bidi and :lang() rules apply to everything inside. */
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

/** Scopes the tenant for everything beneath it. Nest one to show another country's figures inside a page. */
export function TenantProvider({ as = 'div', className, style, children, locale, currency, timeZone, digits, zoneLabel, hourCycle, dir }: TenantProviderProps) {
  const parent = useContext(TenantContext);
  const value = useMemo(() => ({ ...clean(parent), ...layer({ locale, currency, timeZone, digits, zoneLabel, hourCycle, dir }) }), [parent, locale, currency, timeZone, digits, zoneLabel, hourCycle, dir]);
  const r = resolveTenant({}, value);
  return <TenantContext.Provider value={value}>{createElement(as, { lang: r.locale, dir: r.dir, 'data-kasturi-tenant': '', className, style }, children)}</TenantContext.Provider>;
}
