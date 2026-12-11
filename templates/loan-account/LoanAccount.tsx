/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Loan account. Lending › loan account: outstanding, next instalment, arrears, repayment schedule, audit trail, product terms and collections agent in the panel. */
import { Fragment, useState } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { AppShell, AuditTrailRow, Button, KpiTile, LedgerTable, Money, Section } from '../../src/components/index.ts';
import type { AuditTrailRowProps, KpiTileProps, LedgerColumn, LedgerRow, SectionAction, StatusChipProps } from '../../src/components/index.ts';
import { TemplatePage, shellBase } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';

export function LoanAccount(props: TemplateProps) {
  const [tab, setTab] = useState(0);
  const t = tab;
  const st = (tone: StatusChipProps['tone'], label: string): StatusChipProps => ({ family: 'status', tone, label });
  const s = { background: 'var(--color-background-surface)' };
  const shell = shellBase(props, {
    user: { name: 'James Mutua', role: 'Loan officer' }, notifications: 3,
    portal: 'lending', nav: 'loans', crumbs: ['Lending', 'Loan accounts', 'Achieng Odhiambo'], title: 'Achieng Odhiambo', titleId: 'LN-0042-131002', status: { tone: 'success', label: 'Active · current' },
    meta: ['Biashara business loan', 'Disbursed 07 Oct 2026, tranche 1 of 2', 'Officer James Mutua'],
    tabs: ['Overview', 'Schedule', 'Audit trail'], tab: t, onTabChange: (i) => setTab(i),
    agent: { agent: 'Collections agent', state: 'idle' },
  });
  const showSchedule = t !== 2;
  const showAudit = t !== 1;
  const kpis: KpiTileProps[] = [
    { variant: 'flush', style: s, label: 'Principal outstanding', amount: 350000, scale: 'none', footnote: <>Of <Money amount={500000} /> approved</> },
    { variant: 'flush', style: s, label: 'Next instalment', amount: 17473.4, scale: 'none', footnote: 'Due 07 Nov 2026' },
    { variant: 'flush', style: s, label: 'In arrears', amount: 0, scale: 'none', footnote: 'Current' },
    { variant: 'flush', style: s, label: 'Interest rate', amount: 18, unit: '% p.a.', footnote: 'Declining balance, fixed' },
  ];
  const schedActions: SectionAction[] = [{ label: 'Full schedule', icon: <Icon icon="kasturi:arrow-right" /> }];
  const schedCols: LedgerColumn[] = [{ key: 'n', header: '#', list: 'hidden' }, { key: 'due', header: 'Due', type: 'date', list: 'title' }, { key: 'principal', header: 'Principal', type: 'money' }, { key: 'interest', header: 'Interest', type: 'money' }, { key: 'fees', header: 'Fees', type: 'money' }, { key: 'total', header: 'Instalment', type: 'money', list: 'amount' }, { key: 'balance', header: 'Balance after', type: 'money' }, { key: 'status', header: 'Status', type: 'status' }];
  const schedRows: LedgerRow[] = ([
    [1, '2026-11-07', 12223.4, 5250, 0, 337776.6], [2, '2026-12-07', 12406.75, 5066.65, 0, 325369.85], [3, '2027-01-07', 12592.85, 4880.55, 0, 312777], [4, '2027-02-07', 12781.74, 4691.66, 0, 299995.26], [5, '2027-03-07', 12973.47, 4499.93, 0, 287021.79],
  ] as const).map(([n, due, principal, interest, fees, balance]) => ({ id: 'i' + n, n: String(n), due, principal, interest, fees, total: Math.round((principal + interest + fees) * 100) / 100, balance, status: st('neutral', 'Due') }));
  const audit: AuditTrailRowProps[] = [
    { at: '2026-10-07T11:31:00Z', actor: { name: 'Grace Wambui', role: 'Branch operations manager' }, action: 'approved disbursement of', target: 'TXN-2610070431', changes: [{ field: 'Principal disbursed', from: 0, to: 350000, kind: 'money' }], status: { tone: 'success', label: 'Posted' }, isFirst: true },
    { at: '2026-10-07T11:10:00Z', actor: { name: 'Fees engine', kind: 'system' }, action: 'charged processing fee on', target: 'TXN-2610070377', changes: [{ field: 'Fee', from: null, to: 5900, kind: 'money' }], reason: '1% of principal + 18% excise duty on the fee' },
    { at: '2026-10-06T07:45:00Z', actor: { name: 'Credit agent', kind: 'agent', on: 'James Mutua' }, action: 'completed affordability check for', target: 'LN-0042-131002', reason: 'Instalment is 21% of verified monthly income (limit 40%). Sources: 6 months of mobile-money statements.' },
    { at: '2026-10-04T09:12:00Z', actor: { name: 'James Mutua', role: 'Loan officer' }, action: 'submitted application', target: 'LN-0042-131002', changes: [{ field: 'Amount requested', from: null, to: 500000, kind: 'money' }, { field: 'Term', from: null, to: '24 months' }], isLast: true },
  ];
  const terms = [{ k: 'Product', v: 'Biashara business loan' }, { k: 'Approved', v: <Money amount={500000} /> }, { k: 'Term', v: '24 months' }, { k: 'Rate', v: '18.0% p.a., declining' }, { k: 'Repayment', v: 'Monthly, 7th' }, { k: 'Grace', v: 'None' }, { k: 'Late-payment interest', v: '2.0% per month on overdue' }];
  const security = [{ what: 'Savings hold, SA-0042-118736', amount: 5000, detail: 'Placed 15 Mar 2026' }, { what: 'Guarantor: Wanjiru Kamau', amount: 100000, detail: 'Signed 04 Oct 2026' }];
  return (
    <TemplatePage {...props} url="tamarind.mifos.cloud/lending/loans/LN-0042-131002">
      <AppShell {...shell} actions={(
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button label="Statement" icon={<Icon icon="kasturi:printer" />} />
            <Button label="Reschedule" icon={<Icon icon="kasturi:calendar-clock" />} />
            <Button label="Record repayment" variant="primary" icon={<Icon icon="kasturi:hand-coins" />} />
          </div>
        )} panel={(
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Terms</span>
              <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', fontSize: 'var(--text-supporting-size)' }}>
                {terms.map((d, i) => (
                  <Fragment key={i}>
                    <dt style={{ padding: '7px 0', borderTop: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>{d.k}</dt>
                    <dd style={{ margin: 0, padding: '7px 0', borderTop: '1px solid var(--color-border)', textAlign: 'end', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{d.v}</dd>
                  </Fragment>
                ))}
              </dl>
            </section>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Security</span>
              <div style={{ display: 'flex', flexDirection: 'column', fontSize: 'var(--text-supporting-size)' }}>
                {security.map((g, i) => (
                  <div
                    key={i}
                    style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: '2px 12px', padding: '8px 0', borderTop: '1px solid var(--color-border)' }}
                  >
                    <span style={{ fontWeight: 500 }}>{g.what}</span>
                    <Money amount={g.amount} />
                    <span style={{ color: 'var(--color-text-secondary)' }}>{g.detail}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}>
        <Section title="Position" asOf="2026-10-07T15:42:00Z" padding={0}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', overflow: 'hidden' }}>
            {kpis.map((k, i) => (
              <KpiTile key={i} {...k} />
            ))}
          </div>
        </Section>
        {showSchedule ? (
          <Section title="Repayment schedule" description="Monthly, declining balance, 24 instalments" count="5 of 24" padding={0} actions={schedActions}>
            <LedgerTable columns={schedCols} rows={schedRows} isSelectable={false} caption="Repayment schedule" density={props.density} />
          </Section>
        ) : null}
        {showAudit ? (
          <Section title="Audit trail" description="Every change to this loan, newest first">
            <ol style={{ margin: 0, padding: 0 }}>
              {audit.map((a, i) => (
                <AuditTrailRow key={i} {...a} />
              ))}
            </ol>
          </Section>
        ) : null}
      </AppShell>
    </TemplatePage>
  );
}
