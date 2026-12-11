/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Teller till. Teller › my till: opening float, cash in and out, expected cash, count by denomination with live variance, today's cash transactions, close-till guarded by the count. */
import { Fragment, useState } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { AppShell, Button, LedgerTable, Money, Section, TillSummary } from '../../src/components/index.ts';
import type { LedgerColumn, LedgerRow, LedgerTotal, SectionAction, StatusChipProps, TillDenomination } from '../../src/components/index.ts';
import { TemplatePage, shellBase } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';

const VALUES: [value: number, kind: 'note' | 'coin'][] = [[1000, 'note'], [500, 'note'], [200, 'note'], [100, 'note'], [50, 'note'], [20, 'coin'], [10, 'coin'], [5, 'coin'], [1, 'coin']];
const PRESET: Record<TemplateProps['count'], (number | null)[]> = { balanced: [302, 61, 140, 120, 38, 10, 4, 2, 0], short: [302, 61, 140, 119, 38, 10, 4, 2, 0], empty: [null, null, null, null, null, null, null, null, null] };

export function TellerTill(props: TemplateProps) {
  // What the cashier typed, kept only while the count option it started from is still the one shown.
  const [edited, setEdited] = useState<{ preset: TemplateProps['count']; counts: (number | null)[] } | null>(null);
  const preset = props.count;
  const counts = edited?.preset === preset ? edited.counts : PRESET[preset];
  const counted = counts.some((c) => c != null) ? VALUES.reduce((s, [v], i) => s + v * (counts[i] || 0), 0) : null;
  const st = (tone: StatusChipProps['tone'], label: string): StatusChipProps => ({ family: 'status', tone, label });
  const shell = shellBase(props, {
    user: { name: 'Daniel Otieno', role: 'Cashier' }, notifications: 1,
    portal: 'teller', nav: 'till', crumbs: ['Teller', 'My till'], title: 'Till 1 · Daniel Otieno', titleId: 'TILL-KSM-01', status: { tone: 'success', label: 'Open' },
    meta: ['Opened 08:04 EAT', 'Float issued by Grace Wambui', 'Kisumu Central'],
  });
  const denoms: TillDenomination[] = VALUES.map(([value, kind], i) => ({ value, kind, count: counts[i] }));
  const setCount = (i: number, n: number | null) => { const next = counts.slice(); next[i] = n; setEdited({ preset, counts: next }); };
  const cannotClose = counted !== 374650;
  const txActions: SectionAction[] = [{ label: 'Export', icon: <Icon icon="kasturi:download" /> }];
  const txCols: LedgerColumn[] = [{ key: 'time', header: 'Time' }, { key: 'ref', header: 'Reference', type: 'id' }, { key: 'party', header: 'Client', secondaryKey: 'account', list: 'title' }, { key: 'kind', header: 'Type' }, { key: 'status', header: 'Status', type: 'status' }, { key: 'amount', header: 'Cash', type: 'money' }];
  const tx: [time: string, ref: string, party: string, account: string, kind: string, status: StatusChipProps, amount: number, state?: LedgerRow['state'], stateReason?: string][] = [
    ['15:38', 'TXN-2610071533', 'Joseph Kariuki', 'SA-0042-140221', 'Cash deposit', st('success', 'Posted'), 7500],
    ['15:21', 'TXN-2610071519', 'Otieno Hardware Ltd', 'CA-0042-120914', 'Cash withdrawal', st('success', 'Posted'), -45000],
    ['15:02', 'TXN-2610071497', 'Akinyi Omondi', 'SA-0042-120377', 'Cash withdrawal', st('warning', 'Awaiting approval'), -85000],
    ['14:47', 'TXN-2610071462', 'Mwangi Njoroge', 'LN-0042-104288', 'Loan repayment', st('success', 'Posted'), 12315.75],
    ['14:12', 'TXN-2610071430', 'Wanjiru Kamau', 'SA-0042-118736', 'Cash deposit', st('success', 'Posted'), 18450],
    ['13:55', 'TXN-2610071408', 'Kilimo Farmers Cooperative', 'LN-0042-076193', 'Loan repayment', st('success', 'Posted'), 27640],
    ['13:30', 'TXN-2610071377', 'Peter Ochieng', 'SA-0042-061733', 'Cash withdrawal', st('neutral', 'Reversed'), -3000, 'reversed', 'Reversed by TXN-2610071381: wrong account'],
    ['12:48', 'TXN-2610071322', 'Faith Wairimu', 'SA-0042-133904', 'Cash deposit', st('success', 'Posted'), 2200],
  ];
  const txRows: LedgerRow[] = tx.map(([time, ref, party, account, kind, status, amount, state, stateReason], i) => ({ id: 'c' + i, time, ref, party, account, kind, status, amount, state, stateReason }));
  const txTotals: LedgerTotal[] = [{ label: 'Cash in · 46', amount: 412850 }, { label: 'Cash out · 19', amount: -188200 }, { label: 'Net', amount: 224650 }];
  const facts = [{ k: 'Cashier', v: 'Daniel Otieno' }, { k: 'Supervisor', v: 'Grace Wambui' }, { k: 'Opened', v: '08:04 EAT' }, { k: 'Till limit', v: <Money amount={500000} /> }, { k: 'Single withdrawal limit', v: <Money amount={70000} /> }, { k: 'Close by', v: '17:30 EAT' }];
  const vault = [{ what: 'Float issued from vault', amount: 150000, when: '08:04 EAT · Grace Wambui' }, { what: 'Requested from vault', amount: null, when: 'None today' }];
  return (
    <TemplatePage {...props} url="tamarind.mifos.cloud/teller/till/TILL-KSM-01">
      <AppShell {...shell} actions={(
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button label="Request cash" icon={<Icon icon="arrowDown" />} />
            <Button label="Return cash to vault" icon={<Icon icon="kasturi:vault" />} />
            <Button
              label="Close till"
              variant="primary"
              icon={<Icon icon="kasturi:lock" />}
              isDisabled={cannotClose}
              disabledReason="Counted cash does not match the expected balance. Recount, or record the variance with your supervisor."
            />
          </div>
        )} panel={(
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Till</span>
              <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', fontSize: 'var(--text-supporting-size)' }}>
                {facts.map((d, i) => (
                  <Fragment key={i}>
                    <dt style={{ padding: '7px 0', borderTop: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>{d.k}</dt>
                    <dd style={{ margin: 0, padding: '7px 0', borderTop: '1px solid var(--color-border)', textAlign: 'end', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{d.v}</dd>
                  </Fragment>
                ))}
              </dl>
            </section>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Vault movements</span>
              <div style={{ display: 'flex', flexDirection: 'column', fontSize: 'var(--text-supporting-size)' }}>
                {vault.map((v, i) => (
                  <div
                    key={i}
                    style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: '2px 12px', padding: '8px 0', borderTop: '1px solid var(--color-border)' }}
                  >
                    <span style={{ fontWeight: 500 }}>{v.what}</span>
                    <Money amount={v.amount} />
                    <span style={{ color: 'var(--color-text-secondary)' }}>{v.when}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}>
        <Section title="Till position and cash count" description="Count every note and coin before you close" asOf="2026-10-07T15:42:00Z">
          <TillSummary
            opening={150000}
            cashIn={412850}
            cashOut={188200}
            cashInCount={46}
            cashOutCount={19}
            limit={500000}
            denominations={denoms}
            onCountChange={setCount}
          />
        </Section>
        <Section title="Cash transactions today" description="Last 8 of 65" padding={0} actions={txActions}>
          <LedgerTable
            columns={txCols}
            rows={txRows}
            totals={txTotals}
            totalsNote="All 65 transactions on TILL-KSM-01 today"
            isSelectable={false}
            caption="Cash transactions"
            density={props.density}
          />
        </Section>
      </AppShell>
    </TemplatePage>
  );
}
