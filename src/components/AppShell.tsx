/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AppShell as AstryxAppShell } from '@astryxdesign/core/AppShell';
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { Layout, LayoutContent, LayoutPanel } from '@astryxdesign/core/Layout';
import { Breadcrumbs, BreadcrumbItem } from '@astryxdesign/core/Breadcrumbs';
import { TabList, Tab } from '@astryxdesign/core/TabList';
import { DropdownMenuItem } from '@astryxdesign/core/DropdownMenu';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Icon } from '@astryxdesign/core/Icon';
import type { IconProps } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Button } from '@astryxdesign/core/Button';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Badge } from '@astryxdesign/core/Badge';
import { Kbd } from '@astryxdesign/core/Kbd';
import { formatDate, formatDateTime } from '../format/index.ts';
import type { TenantInput } from '../format/index.ts';
import { AgentStatus } from './AgentStatus.tsx';
import type { AgentStatusProps } from './AgentStatus.tsx';
import { StatusChip } from './StatusChip.tsx';
import type { StatusChipProps } from './StatusChip.tsx';
import { TenantProvider, useTenant } from './TenantProvider.tsx';

/* The one application shell every Kasturi screen sits in.
 *   rail (portals) · sidebar (the portal's navigation) · main (page header + content) · optional right panel (agent + context) · status bar
 * No top bar: breadcrumb, title, identifier, status, meta and tabs live inside main and scroll with the page.
 *
 * Built from Astryx parts: AppShell (page frame, skip link, main landmark), SideNav (sidebar and portal menu),
 * Layout (content and right panel), Breadcrumbs, TabList, IconButton, Avatar, Kbd.
 * Kasturi's own markup, with Astryx tokens: the portal rail, the identifier chip and the status bar. Astryx has no part for those.
 * Astryx's phone drawer is off (mobileNav breakpoint 'none'): the canon's shell keeps its regions at every width. */

export interface Portal {
  id: string;
  label: string;
  icon: IconProps['icon'];
  desc: string;
  /** Groups of [id, label] items. */
  nav: [group: string, items: [id: string, label: string][]][];
}

/** Default Mifos X portal map. Screens pass `portal` + `nav` ids; `counts` and `links` decorate nav items. */
export const KasturiPortals: Portal[] = [
  { id: 'home', label: 'Home', icon: 'kasturi:layout-dashboard', desc: 'Branch overview, tasks, approvals', nav: [['Today', [['overview', 'Branch overview'], ['tasks', 'My tasks'], ['approvals', 'Approvals']]]] },
  { id: 'clients', label: 'Clients', icon: 'kasturi:users', desc: 'Clients, groups, identity checks', nav: [['Find', [['clients', 'All clients'], ['groups', 'Groups and centres'], ['recent', 'Recently viewed']]], ['Compliance', [['kyc', 'Identity checks due'], ['dormant', 'Dormant clients']]]] },
  { id: 'deposits', label: 'Deposits', icon: 'kasturi:piggy-bank', desc: 'Savings, current, fixed and recurring', nav: [['Accounts', [['savings', 'Savings accounts'], ['current', 'Current accounts'], ['fixed', 'Fixed deposits'], ['recurring', 'Recurring deposits']]], ['Operations', [['holds', 'Holds'], ['interest', 'Interest posting'], ['maturities', 'Maturing this week']]]] },
  { id: 'lending', label: 'Lending', icon: 'kasturi:hand-coins', desc: 'Portfolio, loans, disbursals, collections', nav: [['Book', [['portfolio', 'Portfolio'], ['loans', 'Loan accounts'], ['disbursals', 'Disbursals']]], ['Recovery', [['collections', 'Collections queue'], ['promises', 'Promises to pay'], ['restructures', 'Restructures']]]] },
  { id: 'teller', label: 'Teller', icon: 'kasturi:banknote', desc: 'Till, cash transactions, vault', nav: [['Cash desk', [['till', 'My till'], ['cash-in', 'Cash deposit'], ['cash-out', 'Cash withdrawal']]], ['Branch', [['vault', 'Vault'], ['tills', 'All tills']]]] },
  { id: 'accounting', label: 'Accounting', icon: 'kasturi:book-open', desc: 'Journals, end of day, statements', nav: [['Books', [['journals', 'Journal entries'], ['trial', 'Trial balance'], ['statements', 'Statements']]], ['Close', [['eod', 'End of day'], ['recon', 'Reconciliations']]]] },
  { id: 'admin', label: 'Admin', icon: 'kasturi:settings', desc: 'Users, products, charges, tenant', nav: [['Access', [['users', 'Users'], ['roles', 'Roles']]], ['Configuration', [['products', 'Products'], ['charges', 'Charges'], ['tenant', 'Tenant settings']]]] },
];

type AgentState = 'idle' | 'working' | 'needs-input' | 'done' | 'paused';
const AGENT_WORD: Record<AgentState, string> = { idle: 'Idle', working: 'Working', 'needs-input': 'Needs input', done: 'Done', paused: 'Paused' };

export interface AppShellProps {
  /** Scopes currency, locale and zone for every figure inside. */
  tenant?: TenantInput;
  portal?: string;
  nav?: string;
  portals?: Portal[];
  counts?: Record<string, ReactNode>;
  links?: Record<string, string>;
  onNavigate?: (portal: string, nav: string) => void;
  institution?: { name?: string; mark?: string; branch?: string; branchCode?: string };
  user?: { name?: string; role?: string };
  notifications?: number;
  crumbs?: (string | { label: string; id?: boolean })[];
  title?: string;
  titleId?: string;
  status?: StatusChipProps;
  meta?: ReactNode[];
  /** Only when each tab shows content the first view does not. */
  tabs?: (string | { label: string; count?: ReactNode })[];
  tab?: number;
  defaultTab?: number;
  onTabChange?: (index: number) => void;
  /** Page actions, beside the title. */
  actions?: ReactNode;
  businessDate?: string;
  dayState?: string;
  environment?: string;
  version?: string;
  syncedAt?: string;
  agent?: AgentStatusProps;
  /** Context for the right panel. The panel exists only when this is set or the agent has something to say. */
  panel?: ReactNode;
  panelState?: 'auto' | 'open' | 'closed';
  panelTitle?: string;
  sidebar?: 'auto' | 'expanded' | 'collapsed';
  theme?: 'light' | 'dark';
  density?: string;
  children?: ReactNode;
}

/** Wraps the shell in a TenantProvider when `tenant` is given, so every figure inside resolves the same locale. */
export function AppShell({ tenant, ...props }: AppShellProps) {
  if (tenant) return <TenantProvider {...tenant} style={{ height: '100%', minHeight: 0 }}><Shell {...props} /></TenantProvider>;
  return <Shell {...props} />;
}

function Shell({
  portal = 'home', nav, portals = KasturiPortals, counts = {}, links = {}, onNavigate,
  institution = {}, user = {}, notifications = 0,
  crumbs = [], title, titleId, status, meta = [], tabs = [], tab, defaultTab = 0, onTabChange, actions,
  businessDate, dayState = 'Day open', environment = 'Production', version, syncedAt,
  agent, panel, panelState = 'auto', panelTitle = 'Context', sidebar = 'auto', theme, density, children,
}: Omit<AppShellProps, 'tenant'>) {
  const tenant = useTenant({});
  const rootRef = useRef<HTMLDivElement>(null);
  // The first render never reads the window: the server has none, and a different first render in the browser is a hydration mismatch.
  // The ResizeObserver below sets the real width once mounted.
  const [width, setWidth] = useState(1440);
  const [portalId, setPortalId] = useState(portal);
  const [navId, setNavId] = useState(nav);
  // What the operator last chose with [ or the collapse button. It holds until the sidebar prop changes; then the prop decides again.
  const [sideUser, setSideUser] = useState<boolean | null>(null);
  const [sidebarWas, setSidebarWas] = useState(sidebar);
  if (sidebarWas !== sidebar) { setSidebarWas(sidebar); setSideUser(null); }
  const [panelUser, setPanelUser] = useState<boolean | null>(null);
  const [tabInner, setTabInner] = useState(defaultTab);
  useEffect(() => setPortalId(portal), [portal]);
  useEffect(() => setNavId(nav), [nav]);
  useEffect(() => {
    const el = rootRef.current; if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width)); ro.observe(el); return () => ro.disconnect();
  }, []);

  const agentState: AgentState = agent?.state || 'idle';
  const showAgent = Boolean(agent) && agentState !== 'idle';
  const hasPanel = showAgent || Boolean(panel);
  const sideOpen = sideUser ?? (sidebar === 'auto' ? width >= 1024 : sidebar === 'expanded');
  const panelOpen = hasPanel && (panelUser ?? (panelState === 'open' ? true : panelState === 'closed' ? false : width >= 1240));
  const tabIndex = tab ?? tabInner;
  const setTab = (i: number) => { setTabInner(i); onTabChange?.(i); };
  const P = portals.find((p) => p.id === portalId) || portals[0];
  const pIndex = portals.indexOf(P);

  // Shortcuts: Alt+1–9 portals, [ sidebar, ] panel.
  useEffect(() => {
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && (/input|textarea|select/i.test(t.tagName) || t.isContentEditable);
    const onKey = (e: KeyboardEvent) => {
      // Never while typing, and never with Ctrl or Cmd: AltGr (Ctrl+Alt) and Option plus a digit type @ { [ ] } on many keyboards.
      if (typing(e.target) || e.metaKey || e.ctrlKey) return;
      if (e.altKey && /^Digit[1-9]$/.test(e.code) && portals[Number(e.code.slice(5)) - 1]) { e.preventDefault(); setPortalId(portals[Number(e.code.slice(5)) - 1].id); }
      else if (e.key === ']' && hasPanel) setPanelUser(!panelOpen);
      else if (e.key === '[') setSideUser(!sideOpen);
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [portals, hasPanel, panelOpen, sideOpen]);

  const bd = businessDate ? formatDate(businessDate, { tenant }) : null;
  const synced = syncedAt ? formatDateTime(syncedAt, { tenant }).replace(formatDate(syncedAt, { tenant }), '').trim() : null;
  const envWarn = !/^prod/i.test(environment || '');

  const rail = (
    <nav aria-label="Portals" className="kasturi-rail">
      <span className="kasturi-rail-mark" title={institution.name} aria-label={institution.name}>{institution.mark || initials(institution.name || 'K')}</span>
      {portals.map((p, i) => (
        <span key={p.id} className="kasturi-rail-item" data-current={p.id === P.id ? '' : undefined}>
          <IconButton variant="ghost" size="lg" label={`${p.label} (Alt+${i + 1})`} tooltip={`${p.label} · Alt+${i + 1}`} icon={<Icon icon={p.icon} size="sm" />} aria-current={p.id === P.id ? 'true' : undefined}
            onClick={() => { setPortalId(p.id); if (!sideOpen) setSideUser(true); }} />
        </span>
      ))}
      <span aria-hidden="true" className="kasturi-rail-gap"></span>
      <IconButton variant="ghost" size="lg" label="Search (/)" tooltip="Search · /" icon={<Icon icon="search" size="sm" />} />
      <span className="kasturi-rail-item">
        <IconButton variant="ghost" size="lg" label={`Notifications, ${notifications} unread`} tooltip="Notifications" icon={<Icon icon="kasturi:bell" size="sm" />} />
        {notifications ? <span aria-hidden="true" className="kasturi-rail-count">{notifications}</span> : null}
      </span>
      <Avatar name={user.name || 'Account'} size={32} />
    </nav>
  );

  const sideNav = sideOpen ? (
    <SideNav aria-label={`${P.label} navigation`}
      header={<SideNavHeading heading={P.label} subheading={`Switch portal · Alt+${pIndex + 1}`} icon={<Icon icon={P.icon} />}
        menu={portals.map((p, i) => <DropdownMenuItem key={p.id} icon={p.icon} label={p.label} description={p.desc} endContent={<Kbd keys={`Alt+${i + 1}`} />} onClick={() => setPortalId(p.id)} />)} />}
      footer={
        <div className="kasturi-shell-who">
          <SideNavItem size="sm" label={institution.branch || 'Head office'} icon="kasturi:landmark" endContent={institution.branchCode ? <code data-kasturi-id="">{institution.branchCode}</code> : undefined} onClick={() => {}} />
          <div className="kasturi-shell-user">
            <Avatar name={user.name || 'Account'} size={24} tooltip={false} />
            <span className="kasturi-shell-user-text"><Text weight="semibold" maxLines={1}>{user.name || 'Signed in'}</Text>{user.role ? <Text type="supporting" color="secondary" maxLines={2}>{user.role}</Text> : null}</span>
            <IconButton variant="ghost" size="sm" label="Sign out" tooltip="Sign out" icon={<Icon icon="kasturi:log-out" />} />
            <IconButton variant="ghost" size="sm" label="Collapse sidebar ([)" tooltip="Collapse sidebar · [" icon={<Icon icon="chevronLeft" data-kasturi-flip="" />} onClick={() => setSideUser(false)} />
          </div>
        </div>
      }>
      {P.nav.map(([group, items]) => (
        <SideNavSection key={group} title={group}>
          {items.map(([id, label]) => (
            <SideNavItem key={id} size="sm" label={label} href={links[id]} isSelected={P.id === portal && id === navId}
              onClick={() => { setNavId(id); onNavigate?.(P.id, id); }}
              endContent={counts[id] != null ? <Text type="supporting" color="secondary" weight="medium">{counts[id]}</Text> : undefined} />
          ))}
        </SideNavSection>
      ))}
    </SideNav>
  ) : null;

  const pageHeader = (
    <header className="kasturi-page-header">
      <div className="kasturi-page-crumbs">
        {!sideOpen ? <IconButton variant="secondary" size="sm" label="Show sidebar ([)" tooltip="Show sidebar · [" icon={<Icon icon="chevronRight" data-kasturi-flip="" />} onClick={() => setSideUser(true)} /> : null}
        <Breadcrumbs variant="supporting" separator={<Icon icon="chevronRight" size="xsm" data-kasturi-flip="" />}>
          {crumbs.map((c, i) => { const label = typeof c === 'string' ? c : c.label; return <BreadcrumbItem key={i}>{typeof c !== 'string' && c.id ? <code data-kasturi-id="">{label}</code> : label}</BreadcrumbItem>; })}
        </Breadcrumbs>
      </div>
      {title ? (
        <div className="kasturi-page-title-row">
          <div className="kasturi-page-title-block">
            <div className="kasturi-page-title">
              <Heading level={1}>{title}</Heading>
              {titleId ? <code data-kasturi-id="" className="kasturi-id-chip">{titleId}</code> : null}
              {status ? <StatusChip {...status} /> : null}
            </div>
            {meta.length ? <div className="kasturi-page-meta">{meta.map((m, i) => <span key={i}>{m}</span>)}</div> : null}
          </div>
          {actions ? <div className="kasturi-page-actions">{actions}</div> : null}
        </div>
      ) : null}
      {tabs.length ? (
        <TabList value={String(tabIndex)} onChange={(v) => setTab(Number(v))} hasDivider isFullBleed>
          {tabs.map((t, i) => { const label = typeof t === 'string' ? t : t.label; const count = typeof t === 'string' ? null : t.count; return <Tab key={label} value={String(i)} label={label} endContent={count != null ? <Badge label={count} /> : undefined} />; })}
        </TabList>
      ) : null}
    </header>
  );

  const panelEl = panelOpen ? (
    <LayoutPanel label={panelTitle} role="complementary" width={320} hasDivider padding={0} data-kasturi-overlay={width < 1240 ? '' : undefined}>
      <div className="kasturi-panel-header">
        <Text weight="semibold">{panelTitle}</Text>
        <IconButton variant="ghost" label="Close panel (])" tooltip="Close panel · ]" icon={<Icon icon="close" />} onClick={() => setPanelUser(false)} />
      </div>
      <div className="kasturi-panel-body">
        {agent && showAgent ? <section className="kasturi-panel-agent"><span className="kasturi-overline">Agent</span><AgentStatus {...agent} /></section> : null}
        {panel}
      </div>
    </LayoutPanel>
  ) : undefined;

  const statusBar = (
    <footer className="kasturi-status-bar">
      <span className="kasturi-status-start">
        <strong>{institution.name}{institution.branch ? ' · ' + institution.branch : ''}</strong>
        {bd ? <span>Business date <b>{bd}</b> · {dayState}</span> : null}
        <span className="kasturi-status-keys"><Kbd keys="Alt+1" /> to <Kbd keys={`Alt+${portals.length}`} /> portal · <Kbd keys="[" /> sidebar{hasPanel ? <> · <Kbd keys="]" /> panel</> : null}</span>
      </span>
      <span className="kasturi-status-end">
        <span className="kasturi-status-env" data-warn={envWarn ? '' : undefined}><i aria-hidden="true"></i>{environment}</span>
        {version ? <span>{version}</span> : null}
        {synced ? <span>Synced <b>{synced}</b></span> : null}
        {agent && !showAgent ? <span className="kasturi-status-agent" data-state="idle"><i aria-hidden="true"></i>Agent · Idle</span> : null}
        {hasPanel ? (
          <Button size="sm" variant="ghost" aria-pressed={panelOpen} tooltip={panelOpen ? 'Hide panel · ]' : 'Show panel · ]'} onClick={() => setPanelUser(!panelOpen)}
            label={showAgent ? `Agent · ${AGENT_WORD[agentState]}` : panelTitle}
            icon={showAgent ? <span className="kasturi-status-agent" data-state={agentState}><i aria-hidden="true"></i></span> : <Icon icon="kasturi:panel-right" />} />
        ) : null}
      </span>
    </footer>
  );

  return (
    <div ref={rootRef} className="kasturi-shell" data-theme={theme} data-density={density} data-kasturi-shell="">
      <AstryxAppShell variant="section" mobileNav={{ breakpoint: 'none' }} sideNav={<div className="kasturi-shell-nav">{rail}{sideNav}</div>}>
        <Layout content={<LayoutContent padding={6} className="kasturi-page">{pageHeader}<div className="kasturi-page-body">{children}</div></LayoutContent>} end={panelEl} />
      </AstryxAppShell>
      {statusBar}
    </div>
  );
}

const initials = (s = '') => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
