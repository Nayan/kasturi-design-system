/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Term deposit. Deposits › fixed or recurring deposit: term track, rate with basis, maturity amount, instalments, interest schedule, payout account, early-closure figure. */
import { Fragment } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { AccountBalance, AppShell, Button, DepositTerm, LedgerTable, Money, Section } from '../../src/components/index.ts';
import type { DepositTermProps, LedgerColumn, LedgerRow, StatusChipProps } from '../../src/components/index.ts';
import { TemplatePage, shellBase } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';

export function TermDeposit(props: TemplateProps) {
  const fixed = (props.kind) === 'fixed';
  const st = (tone: StatusChipProps['tone'], label: string): StatusChipProps => ({ family: 'status', tone, label });
  const id = fixed ? 'FD-0042-002318' : 'RD-0042-003071';
  const url = 'tamarind.mifos.cloud/deposits/' + (fixed ? 'fixed/' : 'recurring/') + id;
  const shell = shellBase(props, {
    user: { name: 'Grace Wambui', role: 'Branch operations manager' }, notifications: 3,
    portal: 'deposits', nav: fixed ? 'fixed' : 'recurring', crumbs: ['Deposits', fixed ? 'Fixed deposits' : 'Recurring deposits', 'Wanjiru Kamau'],
    title: 'Wanjiru Kamau', titleId: id, status: fixed ? { tone: 'success', label: 'Active' } : { tone: 'warning', label: 'Instalment overdue' },
    meta: fixed ? ['Amana Fixed 12', 'Opened 14 Mar 2026', 'Officer James Mutua'] : ['Jamii Recurring 24', 'Opened 05 Jan 2026', 'Paid by standing instruction'],
    agent: fixed ? { agent: 'Maturity agent', state: 'done', task: 'checked renewal instructions for 41 deposits maturing this week', changes: ['This deposit is not in this week’s batch'] }
      : { agent: 'Maturity agent', state: 'needs-input', task: 'instalment 6 (05 Jun 2026) was missed; apply the product’s late-instalment rule or waive it?', actions: [{ label: 'Apply rule', onClick: () => {} }, { label: 'Waive', onClick: () => {} }] },
  });
  const term: DepositTermProps = fixed
    ? { kind: 'fixed', termLabel: '12 months', principal: 250000, rate: 9.5, rateBasis: 'p.a., compounded quarterly', startDate: '2026-03-14', maturityDate: '2027-03-14', today: '2026-10-07', interestToDate: 13588.84, maturityAmount: 274609.57, onMaturity: 'Renew principal for 12 months at the rate then in force; pay interest to SA-0042-118736', earlyClosure: { amount: 258417.3, basis: 'Rate reduced by 1.0 pp for closing before term; no other charge' } }
    : { kind: 'recurring', termLabel: '24 months', instalment: 5000, paid: { done: 9, total: 24, missed: 1, missedAt: [6] }, depositedToDate: 45000, rate: 8, rateBasis: 'p.a., compounded quarterly', startDate: '2026-01-05', maturityDate: '2028-01-05', today: '2026-10-07', interestToDate: 1688.4, maturityAmount: 130414.5, nextDue: '2026-11-05', state: 'overdue', onMaturity: 'Transfer principal and interest to SA-0042-118736', earlyClosure: { amount: 45912.6, basis: 'Interest at the savings rate (6.0%) for closing before term' } };
  const schedTitle = fixed ? 'Interest postings' : 'Instalments';
  const schedCols: LedgerColumn[] = fixed
    ? [{ key: 'date', header: 'Posting date', type: 'date' }, { key: 'period', header: 'Quarter' }, { key: 'status', header: 'Status', type: 'status' }, { key: 'amount', header: 'Interest', type: 'money' }]
    : [{ key: 'date', header: 'Due', type: 'date' }, { key: 'period', header: 'Instalment' }, { key: 'status', header: 'Status', type: 'status' }, { key: 'amount', header: 'Amount', type: 'money' }];
  const schedRows: LedgerRow[] = fixed
    ? [{ id: 'q1', date: '2026-06-14', period: 'Q1 · 14 Mar – 14 Jun', status: st('success', 'Posted'), amount: 5937.5 }, { id: 'q2', date: '2026-09-14', period: 'Q2 · 14 Jun – 14 Sept', status: st('success', 'Posted'), amount: 6078.52 }, { id: 'q3', date: '2026-12-14', period: 'Q3 · 14 Sept – 14 Dec', status: st('neutral', 'Accruing'), amount: 1572.82 }, { id: 'q4', date: '2027-03-14', period: 'Q4 · at maturity', status: st('neutral', 'Due'), amount: 6370.67 }]
    : [{ id: 'i10', date: '2026-10-05', period: '10 of 24', status: st('success', 'Paid'), amount: 5000 }, { id: 'i9', date: '2026-09-05', period: '9 of 24', status: st('success', 'Paid'), amount: 5000 }, { id: 'i8', date: '2026-08-05', period: '8 of 24', status: st('success', 'Paid'), amount: 5000 }, { id: 'i6', date: '2026-06-05', period: '6 of 24', status: st('warning', 'Missed'), amount: 5000, state: 'overdue', stateReason: 'Not received; standing instruction failed for insufficient funds' }, { id: 'i11', date: '2026-11-05', period: '11 of 24', status: st('neutral', 'Due'), amount: 5000 }];
  const product = fixed
    ? [{ k: 'Product', v: 'Amana Fixed 12' }, { k: 'Term', v: '12 months' }, { k: 'Minimum deposit', v: <Money amount={10000} /> }, { k: 'Compounding', v: 'Quarterly' }, { k: 'Early closure', v: 'Rate − 1.0 pp' }, { k: 'Withholding tax', v: '15% at posting' }]
    : [{ k: 'Product', v: 'Jamii Recurring 24' }, { k: 'Term', v: '24 months' }, { k: 'Instalment', v: 'Monthly, fixed' }, { k: 'Missed instalments allowed', v: '2' }, { k: 'Early closure', v: 'Savings rate' }, { k: 'Withholding tax', v: '15% at posting' }];
  const chart = fixed
    ? [{ term: '3 months', rate: '7.00%', mark: '' }, { term: '6 months', rate: '8.25%', mark: '' }, { term: '12 months', rate: '9.50%', mark: ' · this deposit' }, { term: '24 months', rate: '10.00%', mark: '' }]
    : [{ term: '12 months', rate: '7.00%', mark: '' }, { term: '24 months', rate: '8.00%', mark: ' · this deposit' }, { term: '36 months', rate: '8.75%', mark: '' }];
  return (
    <TemplatePage {...props} url={url}>
      <AppShell {...shell} actions={(
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button label="Certificate" icon={<Icon icon="kasturi:printer" />} />
            <Button label="Change maturity instruction" icon={<Icon icon="kasturi:calendar-clock" />} />
            <Button label="Close early" variant="destructive" icon={<Icon icon="close" />} />
          </div>
        )} panel={(
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Product</span>
              <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', fontSize: 'var(--text-supporting-size)' }}>
                {product.map((d, i) => (
                  <Fragment key={i}>
                    <dt style={{ padding: '7px 0', borderTop: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>{d.k}</dt>
                    <dd style={{ margin: 0, padding: '7px 0', borderTop: '1px solid var(--color-border)', textAlign: 'end', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{d.v}</dd>
                  </Fragment>
                ))}
              </dl>
            </section>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Rate chart</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', fontSize: 'var(--text-supporting-size)' }}>
                {chart.map((c, i) => (
                  <Fragment key={i}>
                    <span style={{ padding: '6px 0', borderTop: '1px solid var(--color-border)' }}>{c.term}{c.mark}</span>
                    <span style={{ padding: '6px 0', borderTop: '1px solid var(--color-border)', textAlign: 'end', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{c.rate}</span>
                  </Fragment>
                ))}
              </div>
            </section>
          </div>
        )}>
        <Section title="Term" asOf="2026-10-07T15:42:00Z">
          <DepositTerm {...term} />
        </Section>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,400px),1fr))', gap: '16px', alignItems: 'start' }}>
          <Section title={schedTitle} padding={0}>
            <LedgerTable columns={schedCols} rows={schedRows} isSelectable={false} caption="Schedule" density={props.density} />
          </Section>
          <Section title="Linked savings account" description="Interest and maturity proceeds are paid here">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--text-supporting-size)' }}>
              <span style={{ fontWeight: 600, fontSize: 'var(--text-body-size)' }}>Jamii Savings</span>
              <span style={{ fontFamily: 'var(--font-family-code)', color: 'var(--color-text-secondary)', direction: 'ltr', unicodeBidi: 'isolate' }}>SA-0042-118736</span>
            </div>
            <AccountBalance variant="compact" ledger={84250.4} available={75050.4} />
          </Section>
        </div>
      </AppShell>
    </TemplatePage>
  );
}
