/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Interest posting. Deposits › monthly interest and charge posting run: accounts, interest, withholding tax, stages, exceptions to resolve, totals by product, guarded post action. */
import { Fragment } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { AppShell, Button, LedgerTable, Money, PostingRun, Section } from '../../src/components/index.ts';
import type { LedgerColumn, LedgerRow, LedgerTotal, PostingRunProps } from '../../src/components/index.ts';
import { INSTITUTION, TemplatePage, shellBase } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';

export function InterestPosting(props: TemplateProps) {
  const state = props.state;
  const posted = state === 'posted';
  const net = 2891800.64;
  const ex = [{ account: 'SA-0042-088410', client: 'Fatuma Hassan', reason: 'Account blocked for debits and credits by court order', amount: 41.2 }, { account: 'SA-0042-061733', client: 'Peter Ochieng', reason: 'Client deceased; awaiting estate instruction', amount: 188.06 }, { account: 'SA-0042-130977', client: 'Kilimo Farmers Cooperative', reason: 'Withholding-tax exemption certificate expired 30 Sept 2026', amount: 2210.5 }];
  const shell = shellBase(props, {
    user: { name: 'Samuel Kiprop', role: 'Deposits operations' }, notifications: 2, institution: { ...INSTITUTION, branch: 'Head office', branchCode: 'HO-001' },
    portal: 'deposits', nav: 'interest', crumbs: ['Deposits', 'Interest posting', 'September 2026'], title: 'Interest posting · September 2026', titleId: 'JOB-SAV-INT-2609',
    status: posted ? { tone: 'success', label: 'Posted' } : { tone: 'warning', label: 'Needs review' },
    meta: ['All savings products', '01 – 30 Sept 2026', 'Tenant-wide, 23 branches'],
    agent: posted ? { agent: 'Interest agent', state: 'done', task: 'posted September interest', changes: ['18,902 accounts credited', 'Journal JE-26-10-0412 created'] }
      : { agent: 'Interest agent', state: 'needs-input', task: 'Kilimo Farmers Cooperative’s tax exemption expired on 30 Sept. Withhold 15% this month, or hold their posting until a new certificate arrives?', sources: ['SA-0042-130977', 'DOC-TAX-EX-2025-0091'], actions: [{ label: 'Withhold 15%', onClick: () => {} }, { label: 'Hold posting', onClick: () => {} }] },
  });
  const isReview = !posted;
  const postLabel = posted ? 'Posted' : 'Send to checker';
  const postDisabled = true;
  const postReason = posted ? 'September interest is already posted. Reverse the journal to post again.' : 'Resolve or exclude the 3 exceptions first.';
  const run: PostingRunProps = {
    title: 'Savings interest', product: '6 products', period: { from: '2026-09-01', to: '2026-09-30' }, state,
    accounts: { total: 18902, done: posted ? 18902 : state === 'running' ? 11240 : 18899, exceptions: posted ? 0 : 3 }, amount: 3402118.4, withheld: 510317.76,
    stages: [{ label: 'Accrue', detail: 'Daily, 30 days', state: 'done' }, { label: 'Calculate', detail: '18,902 accounts', state: 'done' }, { label: 'Review', detail: posted ? 'Approved by Ruth Chebet' : '3 exceptions', state: posted ? 'done' : 'current' }, { label: 'Post', detail: posted ? '07 Oct 2026 16:05 EAT' : 'Needs checker', state: posted ? 'done' : 'todo' }],
    exceptions: posted ? [] : ex, postedAt: posted ? '2026-10-07T13:05:00Z' : undefined, scheduledFor: posted ? undefined : '2026-10-07T15:00:00Z',
  };
  const cols: LedgerColumn[] = [{ key: 'product', header: 'Product', secondaryKey: 'basis' }, { key: 'accounts', header: 'Accounts', type: 'number' }, { key: 'gross', header: 'Gross interest', type: 'money' }, { key: 'tax', header: 'Withholding tax', type: 'money' }, { key: 'net', header: 'Net credited', type: 'money' }];
  const rows: LedgerRow[] = ([
    ['Jamii Savings', '6.0% p.a., daily balance', 12408, 1984220.16, -297633.02],
    ['Jamii Junior', '7.0% p.a., daily balance', 2116, 211804.4, -31770.66],
    ['Biashara Current', <>2.0% p.a. above <Money amount={50000} /></>, 1244, 402118.3, -60317.75],
    ['Wanawake Group Savings', '6.5% p.a., minimum monthly balance', 2907, 640512.74, -96076.91],
    ['Staff Savings', '8.0% p.a., daily balance', 188, 98770.2, -14815.53],
    ['Diaspora Savings', '5.0% p.a., daily balance', 39, 64692.6, -9703.89],
  ] as const).map(([product, basis, accounts, gross, tax], i) => ({ id: 'p' + i, product, basis, accounts, gross, tax, net: Math.round((gross + tax) * 100) / 100 }));
  const totals: LedgerTotal[] = [{ label: 'Gross interest', amount: 3402118.4 }, { label: 'Withholding tax', amount: -510317.76 }, { label: 'Net credited', amount: net }];
  const sched = [{ k: 'Job', v: 'Post interest for savings' }, { k: 'Frequency', v: 'Monthly, last day' }, { k: 'Calculated', v: '07 Oct 2026 15:00 EAT' }, { k: 'Previous run', v: 'August · posted 01 Sept' }, { k: 'Journal', v: posted ? 'JE-26-10-0412' : 'Created on post' }];
  const mc = [{ who: 'Samuel Kiprop · maker', what: 'Ran calculation 07 Oct 2026 15:00 EAT' }, { who: 'Ruth Chebet · checker', what: posted ? 'Approved 07 Oct 2026 16:04 EAT' : 'Waiting for exceptions to clear' }];
  return (
    <TemplatePage {...props} url="tamarind.mifos.cloud/deposits/interest/2026-09">
      <AppShell {...shell} actions={(
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button label="Download register" icon={<Icon icon="kasturi:download" />} />
            {isReview ? (
              <Button label="Exclude 3 accounts" icon={<Icon icon="close" />} />
            ) : null}
            <Button label={`${postLabel}`} variant="primary" icon={<Icon icon="check" />} isDisabled={postDisabled} disabledReason={postReason} />
          </div>
        )} panel={(
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Schedule</span>
              <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', fontSize: 'var(--text-supporting-size)' }}>
                {sched.map((d, i) => (
                  <Fragment key={i}>
                    <dt style={{ padding: '7px 0', borderTop: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>{d.k}</dt>
                    <dd style={{ margin: 0, padding: '7px 0', borderTop: '1px solid var(--color-border)', textAlign: 'end', fontWeight: 500 }}>{d.v}</dd>
                  </Fragment>
                ))}
              </dl>
            </section>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="kasturi-overline">Maker–checker</span>
              <div style={{ display: 'flex', flexDirection: 'column', fontSize: 'var(--text-supporting-size)' }}>
                {mc.map((m, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', padding: '8px 0', borderTop: '1px solid var(--color-border)' }}>
                    <span style={{ fontWeight: 500 }}>{m.who}</span>
                    <span style={{ color: 'var(--color-text-secondary)' }}>{m.what}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}>
        <Section title="Run" asOf="2026-10-07T15:42:00Z">
          <PostingRun {...run} />
        </Section>
        <Section title="By product" description="Interest is calculated on daily balance and posted on the last day of the month" padding={0}>
          <LedgerTable
            columns={cols}
            rows={rows}
            totals={totals}
            totalsNote="Gross interest less withholding tax foots to net credited"
            isSelectable={false}
            caption="Interest by product"
            density={props.density}
          />
        </Section>
      </AppShell>
    </TemplatePage>
  );
}
