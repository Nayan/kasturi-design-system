/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Portal workspace (base shell). The base every screen copies: browser frame, AppShell with rail, portal sidebar, in-page header, optional agent/context panel, status bar. Shown as the branch overview. */
import { Fragment } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { AppShell, Button, KpiTile, LedgerTable, Money, Section, StatusChip } from '../../src/components/index.ts';
import type { KpiTileProps, LedgerColumn, LedgerRow, LedgerTotal, SectionAction, StatusChipProps } from '../../src/components/index.ts';
import { TemplatePage, shellBase } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';

export function PortalWorkspace(props: TemplateProps) {
  const st = (tone: StatusChipProps['tone'], label: string): StatusChipProps => ({ family: 'status', tone, label });
  const at = '2026-10-07T15:42:00Z';
  const shell = shellBase(props, {
    user: { name: 'Grace Wambui', role: 'Branch operations manager' }, notifications: 3, sidebar: props.sidebar,
    portal: 'home', nav: 'overview', crumbs: ['Home', 'Branch overview'], title: 'Kisumu Central', titleId: 'KSM-014',
    meta: ['Manager Grace Wambui', 'Day opened 08:02 EAT', '4 cashiers, 9 loan officers'],
    agent: { agent: 'Reconciliation agent', state: 'working', task: 'matching mobile-money receipts to savings deposits', progress: { done: 212, total: 248, unit: 'receipts' }, actions: [{ label: 'Pause', onClick: () => {} }] },
  });
  const kpis: KpiTileProps[] = [
    { variant: 'flush', label: 'Deposits held', amount: 518204377.15, delta: 8312406.9, deltaBasis: 'vs 30 Sept 2026', style: { background: 'var(--color-background-surface)' }, provenance: { source: 'Savings + term deposit ledgers', record: 'GL-2101…2140', formula: 'Σ ledger balance, active accounts', computedAt: at } },
    { variant: 'flush', label: 'Loan book outstanding', amount: 372741856.4, delta: 12450000, deltaBasis: 'vs 30 Sept 2026', style: { background: 'var(--color-background-surface)' } },
    { variant: 'flush', label: 'Cash in tills', amount: 612450, scale: 'none', footnote: '3 of 4 tills open', style: { background: 'var(--color-background-surface)' } },
    { variant: 'flush', label: 'Repayments today', amount: 61230.5, scale: 'none', delta: 4810, deltaBasis: 'vs same day last week', style: { background: 'var(--color-background-surface)' } },
  ];
  const approvalActions: SectionAction[] = [{ label: 'Open queue', icon: <Icon icon="kasturi:arrow-right" /> }];
  const apCols: LedgerColumn[] = [{ key: 'req', header: 'Request', secondaryKey: 'maker' }, { key: 'acct', header: 'Account', type: 'id' }, { key: 'amount', header: 'Amount', type: 'money' }];
  const apRows: LedgerRow[] = [
    { id: 'a1', req: 'Disburse tranche 2', maker: 'James Mutua · 14:10', acct: 'LN-0042-131002', amount: 150000 },
    { id: 'a2', req: 'Cash withdrawal over limit', maker: 'Daniel Otieno · 15:02', acct: 'SA-0042-120377', amount: 85000 },
    { id: 'a3', req: 'Waive late-payment interest', maker: 'Mercy Achieng · 13:47', acct: 'LN-0042-076193', amount: 1840 },
    { id: 'a4', req: 'Close fixed deposit early', maker: 'Daniel Otieno · 11:20', acct: 'FD-0042-002291', amount: 258417.3 },
    { id: 'a5', req: 'Release hold', maker: 'Mercy Achieng · 10:05', acct: 'SA-0042-097551', amount: 5000 },
  ];
  const tills = [
    { cashier: 'Daniel Otieno', id: 'TILL-KSM-01', note: 'since 08:04', cash: 374650, tone: 'success', state: 'Open' },
    { cashier: 'Mercy Achieng', id: 'TILL-KSM-02', note: 'since 08:11', cash: 188300, tone: 'success', state: 'Open' },
    { cashier: 'Brian Kiptoo', id: 'TILL-KSM-03', note: 'counting', cash: 49500, tone: 'warning', state: 'Closing' },
    { cashier: 'Faith Njeri', id: 'TILL-KSM-04', note: 'on leave', cash: 0, tone: 'neutral', state: 'Closed' },
  ] as const;
  const ledgerActions: SectionAction[] = [{ label: 'Export', icon: <Icon icon="kasturi:download" /> }];
  const lgCols: LedgerColumn[] = [{ key: 'ref', header: 'Reference', type: 'id' }, { key: 'party', header: 'Client', secondaryKey: 'account' }, { key: 'narration', header: 'Narration' }, { key: 'status', header: 'Status', type: 'status' }, { key: 'amount', header: 'Amount', type: 'money' }];
  const lgRows: LedgerRow[] = [
    { id: 'r1', ref: 'TXN-2610070418', party: 'Wanjiru Kamau', account: 'SA-0042-118736', narration: 'Cash deposit, till 1', status: st('success', 'Posted'), amount: 18450 },
    { id: 'r2', ref: 'TXN-2610070422', party: 'Otieno Hardware Ltd', account: 'CA-0042-120914', narration: 'Cheque deposit', status: st('success', 'Posted'), amount: 42780.5 },
    { id: 'r3', ref: 'TXN-2610070431', party: 'Achieng Odhiambo', account: 'LN-0042-131002', narration: 'Disbursement, tranche 1', status: st('success', 'Posted'), amount: -350000 },
    { id: 'r4', ref: 'TXN-2610070377', party: 'Achieng Odhiambo', account: 'LN-0042-131002', narration: 'Processing fee incl. excise duty', status: st('success', 'Posted'), amount: 5900 },
    { id: 'r5', ref: 'TXN-2610070389', party: 'Kiprono Langat', account: 'SA-0042-097551', narration: 'Ledger fee', status: st('neutral', 'Reversed'), amount: -590, state: 'reversed', stateReason: 'Reversed by TXN-2610070395' },
    { id: 'r6', ref: 'TXN-2610070402', party: 'Mwangi Njoroge', account: 'LN-0042-104288', narration: 'Instalment 22 of 48, mobile money', status: st('warning', 'Pending clearing'), amount: 12315.75 },
    { id: 'r7', ref: 'TXN-2610070290', party: 'Fatuma Hassan', account: 'SA-0042-088410', narration: 'Withdrawal to mobile wallet', status: st('error', 'Failed'), amount: -2104.25, state: 'flagged', stateReason: 'Wallet name does not match account' },
    { id: 'r8', ref: 'TXN-2610070301', party: 'Kilimo Farmers Cooperative', account: 'LN-0042-076193', narration: 'Part-payment', status: st('success', 'Posted'), amount: 27640, state: 'overdue', stateReason: 'Loan 47 days past due' },
  ];
  const lgTotals: LedgerTotal[] = [{ label: 'Credits posted', amount: 94770.5 }, { label: 'Debits posted', amount: -350000 }, { label: 'Net', amount: -255229.5 }];
  const day = [{ k: 'Business date', v: '07 Oct 2026' }, { k: 'Tills open', v: '3 of 4' }, { k: 'Approvals waiting', v: '5' }, { k: 'Unposted journals', v: '2' }, { k: 'End-of-day cut-off', v: '18:00 EAT' }];
  const recent = [{ text: 'Interest accrual posted, 18,902 savings accounts', t: '07 Oct 2026 02:15 EAT' }, { text: 'Brian Kiptoo started till close', t: '07 Oct 2026 15:30 EAT' }, { text: '41 fixed deposits mature this week', t: '07 Oct 2026 06:00 EAT' }];
  return (
    <TemplatePage {...props} url="tamarind.mifos.cloud/home/overview">
      <AppShell {...shell} actions={(
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button label="End of day" icon={<Icon icon="kasturi:calendar-clock" />} />
            <Button label="New client" variant="primary" icon={<Icon icon="kasturi:users" />} />
          </div>
        )} panel={(
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Business day</span>
              <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', fontSize: 'var(--text-supporting-size)' }}>
                {day.map((d, i) => (
                  <Fragment key={i}>
                    <dt style={{ padding: '7px 0', borderTop: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>{d.k}</dt>
                    <dd style={{ margin: 0, padding: '7px 0', borderTop: '1px solid var(--color-border)', textAlign: 'end', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{d.v}</dd>
                  </Fragment>
                ))}
              </dl>
            </section>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Recent</span>
              <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', fontSize: 'var(--text-supporting-size)' }}>
                {recent.map((r, i) => (
                  <li key={i} style={{ display: 'flex', flexDirection: 'column', padding: '8px 0', borderTop: '1px solid var(--color-border)' }}>
                    <span>{r.text}</span>
                    <span style={{ color: 'var(--color-text-secondary)' }}>{r.t}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        )}>
        <Section title="Branch position" asOf="2026-10-07T15:42:00Z" padding={0}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', overflow: 'hidden' }}>
            {kpis.map((k, i) => (
              <KpiTile key={i} {...k} />
            ))}
          </div>
        </Section>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: '16px', alignItems: 'start' }}>
          <Section title="Waiting for your approval" count="5" padding={0} actions={approvalActions}>
            <LedgerTable columns={apCols} rows={apRows} isSelectable={false} caption="Approvals" />
          </Section>
          <Section title="Tills" count="3 of 4 open" padding={0}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {tills.map((t, i) => (
                <div
                  key={i}
                  style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto auto', alignItems: 'center', gap: '12px', padding: '12px 16px', borderTop: '1px solid var(--color-border)' }}
                >
                  <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <span style={{ fontWeight: 500 }}>{t.cashier}</span>
                    <span style={{ fontSize: 'var(--text-supporting-size)', color: 'var(--color-text-secondary)' }}><span style={{ fontFamily: 'var(--font-family-code)', direction: 'ltr', unicodeBidi: 'isolate' }}>{t.id}</span> · {t.note}</span>
                  </span>
                  <Money variant="column" amount={t.cash} />
                  <StatusChip tone={t.tone} label={t.state} size="sm" />
                </div>
              ))}
            </div>
          </Section>
        </div>
        <Section title="Branch ledger · today" description="Every posting at Kisumu Central on the business date" padding={0} actions={ledgerActions}>
          <LedgerTable
            columns={lgCols}
            rows={lgRows}
            totals={lgTotals}
            totalsNote="Posted only · excludes 1 pending, 1 failed, 1 reversed"
            caption="Branch ledger"
            density={props.density}
          />
        </Section>
      </AppShell>
    </TemplatePage>
  );
}
