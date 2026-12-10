/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Client 360. Clients › one client across deposits, loans and guarantees: relationship figures, accounts, identity documents with expiry, activity trail, contact panel. */
import { Fragment } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { AppShell, AuditTrailRow, Button, KpiTile, LedgerTable, Section, StatusChip } from '../../src/components/index.ts';
import type { AuditTrailRowProps, KpiTileProps, LedgerColumn, LedgerRow, LedgerTotal, StatusChipProps } from '../../src/components/index.ts';
import { TemplatePage, shellBase } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';

export function Customer360(props: TemplateProps) {
  const st = (tone: StatusChipProps['tone'], label: string): StatusChipProps => ({ family: 'status', tone, label });
  const s = { background: 'var(--color-background-surface)' };
  const shell = shellBase(props, {
    user: { name: 'Grace Wambui', role: 'Branch operations manager' }, notifications: 3,
    portal: 'clients', nav: 'clients', crumbs: ['Clients', 'All clients', 'Wanjiru Kamau'], title: 'Wanjiru Kamau', titleId: 'CL-0042-55190', status: { tone: 'success', label: 'Active' },
    meta: ['Client since 12 Feb 2019', 'Kisumu Central', 'Officer James Mutua', 'Individual'],
    agent: { agent: 'Identity agent', state: 'done', task: 'checked document expiry for 21,408 clients', changes: ['Proof of address for this client expires 12 Nov 2026; reminder queued for 13 Oct'] },
  });
  const kpis: KpiTileProps[] = [
    { variant: 'flush', style: s, label: 'Deposits held', amount: 391550.4, scale: 'none' },
    { variant: 'flush', style: s, label: 'Loans outstanding', amount: 0, scale: 'none', footnote: 'No loans as borrower' },
    { variant: 'flush', style: s, label: 'Guarantees given', amount: 100000, scale: 'none', footnote: '1 loan, current' },
    { variant: 'flush', style: s, label: 'Monthly inflow', amount: 41280, scale: 'none', footnote: 'Last 6 months' },
  ];
  const aCols: LedgerColumn[] = [{ key: 'name', header: 'Account', secondaryKey: 'product' }, { key: 'id', header: 'Number', type: 'id' }, { key: 'status', header: 'Status', type: 'status' }, { key: 'balance', header: 'Balance', type: 'money' }];
  const aRows: LedgerRow[] = [
    { id: 'SA-0042-118736', name: 'Savings', product: 'Jamii Savings · 6.0% p.a.', status: st('success', 'Active'), balance: 84250.4 },
    { id: 'CA-0042-140551', name: 'Current', product: 'Biashara Current', status: st('success', 'Active'), balance: 12300 },
    { id: 'FD-0042-002318', name: 'Fixed deposit', product: 'Amana Fixed 12 · matures 14 Mar 2027', status: st('success', 'Active'), balance: 250000 },
    { id: 'RD-0042-003071', name: 'Recurring deposit', product: 'Jamii Recurring 24 · 9 of 24 paid', status: st('warning', 'Instalment overdue'), balance: 45000 },
    { id: 'LN-0042-131002', name: 'Guarantee', product: 'For Achieng Odhiambo’s business loan', status: st('neutral', 'Contingent'), balance: 100000, state: undefined },
  ];
  const aTotals: LedgerTotal[] = [{ label: 'Deposits held', amount: 391550.4 }, { label: 'Guarantees', amount: 100000 }];
  const docs = [
    { doc: 'National ID', no: 'ID 2•••••81', note: 'verified 12 Feb 2019', tone: 'success', state: 'Verified' },
    { doc: 'Tax PIN', no: 'A0•••••••3K', note: 'verified 12 Feb 2019', tone: 'success', state: 'Verified' },
    { doc: 'Proof of address', no: 'DOC-ADR-2025-1182', note: 'expires 12 Nov 2026', tone: 'warning', state: 'Expires soon' },
    { doc: 'Photo', no: 'DOC-PHO-2019-0442', note: 'captured at branch', tone: 'success', state: 'On file' },
  ] as const;
  const audit: AuditTrailRowProps[] = [
    { at: '2026-10-07T11:14:00Z', actor: { name: 'Daniel Otieno', role: 'Cashier' }, action: 'posted cash deposit to', target: 'SA-0042-118736', changes: [{ field: 'Amount', from: null, to: 18450, kind: 'money' }], status: { tone: 'success', label: 'Posted' }, isFirst: true },
    { at: '2026-10-04T09:30:00Z', actor: { name: 'James Mutua', role: 'Loan officer' }, action: 'recorded guarantee on', target: 'LN-0042-131002', changes: [{ field: 'Guaranteed', from: null, to: 100000, kind: 'money' }] },
    { at: '2026-09-12T08:02:00Z', actor: { name: 'Legal, head office', kind: 'system' }, action: 'placed court-order hold on', target: 'SA-0042-118736', changes: [{ field: 'On hold', from: 5000, to: 6200, kind: 'money' }], reason: 'Order HLD-26-0091 until 12 Dec 2026', isLast: true },
  ];
  const contact = [{ k: 'Mobile', v: '+254 7•• ••• 412' }, { k: 'Language', v: 'Kiswahili, English' }, { k: 'Address', v: 'Milimani, Kisumu' }, { k: 'Date of birth', v: '03 May 1986' }, { k: 'Occupation', v: 'Tailoring business' }];
  return (
    <TemplatePage {...props} url="tamarind.mifos.cloud/clients/CL-0042-55190">
      <AppShell {...shell} actions={(
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button label="Edit client" icon={<Icon icon="kasturi:settings" />} />
            <Button label="Open account" icon={<Icon icon="kasturi:piggy-bank" />} />
            <Button label="New loan" variant="primary" icon={<Icon icon="kasturi:hand-coins" />} />
          </div>
        )} panel={(
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Contact</span>
              <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr)', fontSize: 'var(--text-supporting-size)' }}>
                {contact.map((d, i) => (
                  <Fragment key={i}>
                    <dt style={{ padding: '7px 0', paddingInlineEnd: '12px', borderTop: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>{d.k}</dt>
                    <dd style={{ margin: 0, padding: '7px 0', borderTop: '1px solid var(--color-border)', textAlign: 'end', fontWeight: 500 }}>{d.v}</dd>
                  </Fragment>
                ))}
              </dl>
            </section>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Groups</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: 'var(--text-supporting-size)' }}>
                <span style={{ fontWeight: 500 }}>Umoja Women’s Group</span>
                <span style={{ color: 'var(--color-text-secondary)' }}>Treasurer · Centre KSM-C-07 · meets Thursdays</span>
              </div>
            </section>
          </div>
        )}>
        <Section title="Relationship" asOf="2026-10-07T15:42:00Z" padding={0}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', overflow: 'hidden' }}>
            {kpis.map((k, i) => (
              <KpiTile key={i} {...k} />
            ))}
          </div>
        </Section>
        <Section title="Accounts" count="5" padding={0}>
          <LedgerTable
            columns={aCols}
            rows={aRows}
            totals={aTotals}
            totalsNote="Guarantee is contingent and not included in deposits"
            isSelectable={false}
            caption="Accounts"
            density={props.density}
          />
        </Section>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,400px),1fr))', gap: '16px', alignItems: 'start' }}>
          <Section title="Identity documents" padding={0}>
            {docs.map((d, i) => (
              <div
                key={i}
                style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', alignItems: 'center', gap: '2px 12px', padding: '10px 16px', borderTop: '1px solid var(--color-border)' }}
              >
                <span style={{ fontWeight: 500 }}>{d.doc}</span>
                <StatusChip tone={d.tone} label={d.state} size="sm" />
                <span style={{ fontSize: 'var(--text-supporting-size)', color: 'var(--color-text-secondary)' }}><span style={{ fontFamily: 'var(--font-family-code)', direction: 'ltr', unicodeBidi: 'isolate' }}>{d.no}</span> · {d.note}</span>
              </div>
            ))}
          </Section>
          <Section title="Activity" description="Newest first">
            <ol style={{ margin: 0, padding: 0 }}>
              {audit.map((a, i) => (
                <AuditTrailRow key={i} {...a} />
              ))}
            </ol>
          </Section>
        </div>
      </AppShell>
    </TemplatePage>
  );
}
