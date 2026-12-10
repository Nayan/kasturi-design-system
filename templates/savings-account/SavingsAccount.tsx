/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Savings account. Deposits › savings account: available balance that foots (holds, minimum, uncleared), interest, transactions, holds, client panel. */
import { Fragment, useState } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { AccountBalance, AppShell, Button, LedgerTable, Money, Section, StatusChip } from '../../src/components/index.ts';
import type { AccountBalanceProps, LedgerColumn, LedgerRow, LedgerTotal, SectionAction, StatusChipProps } from '../../src/components/index.ts';
import { TemplatePage, shellBase } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';

export function SavingsAccount(props: TemplateProps) {
  const [tab, setTab] = useState(0);
  const st = (tone: StatusChipProps['tone'], label: string): StatusChipProps => ({ family: 'status', tone, label });
  const t = tab;
  const tx = [
    ['2026-10-07', 'TXN-2610070418', 'Cash deposit, till 1', 18450, st('success', 'Posted'), 84250.4],
    ['2026-10-06', 'TXN-2610060233', 'Mobile money deposit', 3200, st('success', 'Posted'), 65800.4],
    ['2026-10-05', 'TXN-2610050118', 'Cheque deposit, Equity Bank', 2500, st('warning', 'In clearing'), 62600.4],
    ['2026-10-03', 'TXN-2610030091', 'Standing instruction to RD-0042-003071', -5000, st('success', 'Posted'), 60100.4],
    ['2026-10-01', 'TXN-2610010007', 'Monthly ledger fee', -50, st('success', 'Posted'), 65100.4],
    ['2026-09-30', 'TXN-2609300002', 'Withholding tax on interest, 15%', -44.76, st('success', 'Posted'), 65150.4],
    ['2026-09-30', 'TXN-2609300001', 'Interest posting, September', 298.4, st('success', 'Posted'), 65195.16],
    ['2026-09-27', 'TXN-2609270410', 'Cash withdrawal, till 2', -12000, st('success', 'Posted'), 64896.76],
  ].map(([valueDate, ref, narration, amount, status, balance], i) => ({ id: 't' + i, valueDate, ref, narration, amount, status, balance }));
  const shell = shellBase(props, {
    user: { name: 'Grace Wambui', role: 'Branch operations manager' }, notifications: 3,
    portal: 'deposits', nav: 'savings', crumbs: ['Deposits', 'Savings accounts', 'Wanjiru Kamau'], title: 'Wanjiru Kamau', titleId: 'SA-0042-118736', status: { tone: 'success', label: 'Active' },
    meta: ['Jamii Savings', 'Opened 14 Mar 2023', 'Single holder', 'Officer James Mutua'],
    tabs: ['Overview', { label: 'Transactions', count: 248 }, { label: 'Holds', count: 2 }], tab: t, onTabChange: (i) => setTab(i),
    agent: { agent: 'Dormancy agent', state: 'idle' },
  });
  const isOverview = t === 0;
  const isTx = t === 1;
  const isHolds = t === 2;
  const balance: AccountBalanceProps = { ledger: 84250.4, uncleared: 2500, holds: [{ label: 'Loan guarantee', amount: 5000, ref: 'LN-0042-131002' }, { label: 'Court order', amount: 1200, ref: 'HLD-26-0091' }], minimumBalance: 500, accruedInterest: 312.18, interestRate: 6, interestBasis: 'p.a., daily balance, posted monthly', lastPosted: '2026-09-30', asOf: '2026-10-07T15:42:00Z' };
  const terms = [{ k: 'Product', v: 'Jamii Savings' }, { k: 'Nominal rate', v: '6.0% p.a.' }, { k: 'Calculated on', v: 'Daily balance' }, { k: 'Posted', v: 'Monthly, last day' }, { k: 'Withholding tax', v: '15%' }, { k: 'Dormant after', v: '12 months' }];
  const sis = [{ what: 'To recurring deposit RD-0042-003071', amount: 5000, when: 'Monthly on the 3rd · next 03 Nov 2026' }, { what: 'To current account CA-0042-140551', amount: 2000, when: 'Weekly on Monday · next 12 Oct 2026' }];
  const txActions: SectionAction[] = [{ label: 'Filter', icon: <Icon icon="funnel" /> }, { label: 'Export', icon: <Icon icon="kasturi:download" /> }];
  const txCols: LedgerColumn[] = [{ key: 'valueDate', header: 'Value date', type: 'date' }, { key: 'ref', header: 'Reference', type: 'id' }, { key: 'narration', header: 'Narration' }, { key: 'status', header: 'Status', type: 'status' }, { key: 'amount', header: 'Amount', type: 'money' }, { key: 'balance', header: 'Balance', type: 'money' }];
  const txRecent: LedgerRow[] = tx;
  const txAll: LedgerRow[] = tx;
  const txTotals: LedgerTotal[] = [{ label: 'Credits', amount: 21948.4 }, { label: 'Debits', amount: -17094.76 }, { label: 'Net', amount: 4853.64 }];
  const holdCols: LedgerColumn[] = [{ key: 'placed', header: 'Placed', type: 'date' }, { key: 'reason', header: 'Reason', secondaryKey: 'by' }, { key: 'ref', header: 'Reference', type: 'id' }, { key: 'until', header: 'Until' }, { key: 'amount', header: 'Amount', type: 'money' }];
  const holdRows: LedgerRow[] = [{ id: 'h1', placed: '2026-03-15', reason: 'Loan guarantee', by: 'Placed by James Mutua', ref: 'LN-0042-131002', until: 'Loan closes', amount: 5000 }, { id: 'h2', placed: '2026-09-12', reason: 'Court order', by: 'Placed by Legal, head office', ref: 'HLD-26-0091', until: '12 Dec 2026', amount: 1200 }];
  const holdTotals: LedgerTotal[] = [{ label: 'On hold', amount: 6200 }];
  const others = [{ name: 'Recurring deposit', id: 'RD-0042-003071', amount: 45000 }, { name: 'Biashara Current', id: 'CA-0042-140551', amount: 12300 }, { name: 'Fixed deposit', id: 'FD-0042-002318', amount: 250000 }];
  return (
    <TemplatePage {...props} url="tamarind.mifos.cloud/deposits/savings/SA-0042-118736">
      <AppShell {...shell} actions={(
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button label="Statement" icon={<Icon icon="kasturi:printer" />} />
            <Button label="Add hold" icon={<Icon icon="kasturi:lock" />} />
            <Button label="Withdraw" icon={<Icon icon="arrowUp" />} />
            <Button label="Deposit" variant="primary" icon={<Icon icon="arrowDown" />} />
          </div>
        )} panel={(
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span className="kasturi-overline">Client</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-background-muted)', boxShadow: 'inset 0 0 0 1px var(--color-border-emphasized)', fontWeight: 600, fontSize: '12px' }}>WK</span>
                <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span style={{ fontWeight: 600 }}>Wanjiru Kamau</span>
                  <span style={{ fontFamily: 'var(--font-family-code)', fontSize: '12px', color: 'var(--color-text-secondary)', direction: 'ltr', unicodeBidi: 'isolate' }}>CL-0042-55190</span>
                </span>
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <StatusChip tone="success" label="Identity verified" size="sm" />
                <StatusChip tone="neutral" label="Client since 2019" size="sm" />
              </div>
            </section>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Other accounts</span>
              <div style={{ display: 'flex', flexDirection: 'column', fontSize: 'var(--text-supporting-size)' }}>
                {others.map((o, i) => (
                  <div
                    key={i}
                    style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: '2px 12px', padding: '8px 0', borderTop: '1px solid var(--color-border)' }}
                  >
                    <span style={{ fontWeight: 500 }}>{o.name}</span>
                    <Money amount={o.amount} />
                    <span style={{ fontFamily: 'var(--kasturi-text-id-family)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', direction: 'ltr', unicodeBidi: 'isolate' }}>{o.id}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}>
        {isOverview ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,380px),1fr))', gap: '16px', alignItems: 'start' }}>
              <Section title="Balance" description="What the client can withdraw now, and why">
                <AccountBalance {...balance} />
              </Section>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
                <Section title="Product terms" padding={0}>
                  <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto' }}>
                    {terms.map((t, i) => (
                      <Fragment key={i}>
                        <dt style={{ padding: '10px 16px', borderTop: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>{t.k}</dt>
                        <dd style={{ margin: 0, padding: '10px 16px', borderTop: '1px solid var(--color-border)', textAlign: 'end', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{t.v}</dd>
                      </Fragment>
                    ))}
                  </dl>
                </Section>
                <Section title="Standing instructions" count="2" padding={0}>
                  {sis.map((s, i) => (
                    <div
                      key={i}
                      style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: '4px 12px', padding: '10px 16px', borderTop: '1px solid var(--color-border)' }}
                    >
                      <span style={{ fontWeight: 500 }}>{s.what}</span>
                      <Money amount={s.amount} />
                      <span style={{ fontSize: 'var(--text-supporting-size)', color: 'var(--color-text-secondary)' }}>{s.when}</span>
                    </div>
                  ))}
                </Section>
              </div>
            </div>
            <Section title="Recent transactions" description="Last 8 of 248" padding={0} actions={txActions}>
              <LedgerTable columns={txCols} rows={txRecent} isSelectable={false} caption="Recent transactions" density={props.density} />
            </Section>
          </>
        ) : null}
        {isTx ? (
          <Section title="Transactions" description="01 Sept – 07 Oct 2026" padding={0} actions={txActions}>
            <LedgerTable
              columns={txCols}
              rows={txAll}
              totals={txTotals}
              totalsNote="Posted only · excludes 1 uncleared cheque"
              caption="Transactions"
              density={props.density}
            />
          </Section>
        ) : null}
        {isHolds ? (
          <Section title="Holds" count="2 active" padding={0}>
            <LedgerTable columns={holdCols} rows={holdRows} totals={holdTotals} caption="Holds" />
          </Section>
        ) : null}
      </AppShell>
    </TemplatePage>
  );
}
