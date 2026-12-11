/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Collections worklist. Lending › collections queue: today's loans in arrears by days past due, promises to pay, bulk assign, contact log and collections agent in the panel. */
import { Fragment, useState } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { AppShell, Button, KpiTile, LedgerTable, Money, Section } from '../../src/components/index.ts';
import type { KpiTileProps, LedgerColumn, LedgerRow, LedgerTotal, StatusChipProps } from '../../src/components/index.ts';
import { COUNTS, TemplatePage, shellBase } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';

/** The worklist is a dense screen unless the preview says otherwise. */
export const defaults: Partial<TemplateProps> = { density: 'dense' };

export function CollectionsWorklist(props: TemplateProps) {
  const [tab, setTab] = useState(0);
  const [sel, setSel] = useState<string[]>([]);
  const t = tab;
  const s = { background: 'var(--color-background-surface)' };
  const ag = (d: number): StatusChipProps => ({ family: 'ageing', tone: d <= 0 ? 1 : d <= 30 ? 2 : d <= 60 ? 3 : d <= 90 ? 4 : 5, label: d + ' days' });
  const q = [
    ['Kilimo Farmers Cooperative', 'LN-0042-076193', 132, 412600, 'Promise to pay 10 Oct'],
    ['Mama Pima Dairy', 'LN-0042-080362', 97, 118900, 'No answer, 3 attempts'],
    ['Otieno Hardware Ltd', 'LN-0042-069904', 71, 96300, 'Field visit booked 08 Oct'],
    ['Brian Ouma', 'LN-0042-091140', 66, 22140, 'Salary delayed, employer letter'],
    ['Lucy Adhiambo', 'LN-0042-095718', 63, 9860, 'Group guarantee invoked'],
    ['Joseph Kariuki', 'LN-0042-101233', 38, 31200, 'Promise to pay today'],
    ['Faith Wairimu', 'LN-0042-104017', 24, 8450, 'Direct debit returned'],
    ['Peter Ochieng', 'LN-0042-108861', 12, 14010, 'Deceased; estate notified'],
    ['Akinyi Omondi', 'LN-0042-110402', 5, 36010, 'Mobile money pending'],
  ] as const;
  const n = sel.length;
  const shell = shellBase(props, {
    user: { name: 'Mercy Achieng', role: 'Collections officer' }, notifications: 4, counts: { ...COUNTS, collections: '9', promises: '4' },
    portal: 'lending', nav: t === 1 ? 'promises' : 'collections', crumbs: ['Lending', 'Collections queue'], title: 'My collections queue', meta: ['Mercy Achieng', 'Kisumu Central'],
    tabs: [{ label: 'Queue', count: 9 }, { label: 'Promises to pay', count: 4 }, { label: 'Field visits', count: 3 }], tab: t, onTabChange: (i) => setTab(i),
    agent: { agent: 'Collections agent', state: 'needs-input', task: 'cannot tell whether direct-debit return R03 on LN-0042-104017 is a bank-side fault or a closed account', sources: ['LN-0042-104017', 'DD-RET-2610050112'], actions: [{ label: 'Bank-side', onClick: () => {} }, { label: 'Account closed', onClick: () => {} }] },
  });
  const isQueue = t !== 1;
  const isPromises = t === 1;
  const kpis: KpiTileProps[] = [
    { variant: 'flush', style: s, label: 'Loans in queue', amount: 9, unit: 'loans', footnote: '4 new since yesterday' },
    { variant: 'flush', style: s, label: 'Overdue in queue', amount: 749470, scale: 'none' },
    { variant: 'flush', style: s, label: 'Promises due today', amount: 4, unit: 'promises', footnote: '1 already kept' },
    { variant: 'flush', style: s, label: 'Collected today', amount: 112400, scale: 'none', delta: 18300, deltaBasis: 'vs yesterday' },
  ];
  const noSel = n === 0;
  const assignLabel = n ? `Assign ${n} to officer` : 'Assign to officer';
  const qCols: LedgerColumn[] = [{ key: 'name', header: 'Client', secondaryKey: 'note' }, { key: 'loan', header: 'Loan account', type: 'id' }, { key: 'dpd', header: 'Days past due', type: 'status' }, { key: 'overdue', header: 'Overdue', type: 'money' }];
  const qRows: LedgerRow[] = q.map(([name, loan, d, overdue, note], i) => ({ id: 'q' + i, name, loan, dpd: ag(d), overdue, note, state: d > 90 ? 'overdue' : undefined, stateReason: d > 90 ? 'Non-performing' : undefined }));
  const pCols: LedgerColumn[] = [{ key: 'date', header: 'Promised for', type: 'date' }, { key: 'name', header: 'Client' }, { key: 'loan', header: 'Loan account', type: 'id' }, { key: 'status', header: 'Status', type: 'status' }, { key: 'amount', header: 'Promised', type: 'money' }];
  const pRows: LedgerRow[] = [
    { id: 'p1', date: '2026-10-07', name: 'Joseph Kariuki', loan: 'LN-0042-101233', status: { family: 'status', tone: 'success', label: 'Kept' }, amount: 15600 },
    { id: 'p2', date: '2026-10-07', name: 'Lucy Adhiambo', loan: 'LN-0042-095718', status: { family: 'status', tone: 'neutral', label: 'Due today' }, amount: 9860 },
    { id: 'p3', date: '2026-10-06', name: 'Brian Ouma', loan: 'LN-0042-091140', status: { family: 'status', tone: 'error', label: 'Broken' }, amount: 11070 },
    { id: 'p4', date: '2026-10-10', name: 'Kilimo Farmers Cooperative', loan: 'LN-0042-076193', status: { family: 'status', tone: 'neutral', label: 'Upcoming' }, amount: 200000 },
  ];
  const pTotals: LedgerTotal[] = [{ label: 'Promised', amount: 236530 }, { label: 'Kept', amount: 15600 }];
  const top = [{ k: 'Days past due', v: '132' }, { k: 'Overdue', v: <Money amount={412600} /> }, { k: 'Principal', v: <Money amount={3840000} /> }, { k: 'Last payment', v: '27 Sept 2026' }, { k: 'Officer', v: 'James Mutua' }];
  const log = [{ text: <>Chairperson promised <Money amount={200000} /> by 10 Oct</>, t: '06 Oct 2026 10:41 EAT · Mercy Achieng' }, { text: <>Part-payment <Money amount={27640} /> received</>, t: '05 Oct 2026 13:55 EAT · till 1' }, { text: 'Field visit: harvest delayed by rains', t: '29 Sept 2026 · James Mutua' }];
  return (
    <TemplatePage {...props} url="tamarind.mifos.cloud/lending/collections">
      <AppShell {...shell} actions={(
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button label="Filter" icon={<Icon icon="funnel" />} />
            <Button label={`${assignLabel}`} icon={<Icon icon="kasturi:users" />} isDisabled={noSel} disabledReason="Select loans in the queue to assign them" />
            <Button label="Record repayment" variant="primary" icon={<Icon icon="kasturi:hand-coins" />} />
          </div>
        )} panel={(
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Top of queue</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontWeight: 600 }}>Kilimo Farmers Cooperative</span>
                <span style={{ fontFamily: 'var(--font-family-code)', fontSize: '12px', color: 'var(--color-text-secondary)', direction: 'ltr', unicodeBidi: 'isolate' }}>LN-0042-076193</span>
              </div>
              <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', fontSize: 'var(--text-supporting-size)' }}>
                {top.map((d, i) => (
                  <Fragment key={i}>
                    <dt style={{ padding: '7px 0', borderTop: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>{d.k}</dt>
                    <dd style={{ margin: 0, padding: '7px 0', borderTop: '1px solid var(--color-border)', textAlign: 'end', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{d.v}</dd>
                  </Fragment>
                ))}
              </dl>
            </section>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Contact log</span>
              <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', fontSize: 'var(--text-supporting-size)' }}>
                {log.map((l, i) => (
                  <li key={i} style={{ display: 'flex', flexDirection: 'column', padding: '8px 0', borderTop: '1px solid var(--color-border)' }}>
                    <span>{l.text}</span>
                    <span style={{ color: 'var(--color-text-secondary)' }}>{l.t}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        )}>
        <Section title="Today" asOf="2026-10-07T15:42:00Z" padding={0}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', overflow: 'hidden' }}>
            {kpis.map((k, i) => (
              <KpiTile key={i} {...k} />
            ))}
          </div>
        </Section>
        {isQueue ? (
          <Section title="Queue" description="Sorted by days past due, then overdue amount" count="9 loans" padding={0}>
            <LedgerTable columns={qCols} rows={qRows} selectedIds={sel} onSelectionChange={setSel} caption="Collections queue" density={props.density} />
          </Section>
        ) : null}
        {isPromises ? (
          <Section title="Promises to pay" description="Due today and overdue" count="4" padding={0}>
            <LedgerTable columns={pCols} rows={pRows} totals={pTotals} isSelectable={false} caption="Promises to pay" density={props.density} />
          </Section>
        ) : null}
      </AppShell>
    </TemplatePage>
  );
}
