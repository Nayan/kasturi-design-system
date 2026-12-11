/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Self-service account. One savings account as its holder sees it: what she can spend and why it is less than the balance, then every movement. */
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { AccountBalance, Button, LedgerTable, PhoneShell, Section } from '../../src/components/index.ts';
import type { LedgerColumn, LedgerRow, LedgerTotal, StatusChipProps } from '../../src/components/index.ts';
import { PhonePage } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';
import { AS_OF, Id, SAVINGS, go, phoneBase } from '../self-service.tsx';

export function SelfServiceAccount(props: TemplateProps) {
  const st = (tone: StatusChipProps['tone'], label: string): StatusChipProps => ({ family: 'status', tone, label, size: 'sm' });
  // A posted movement needs no chip: on a phone only what is not final is marked.
  const rows: LedgerRow[] = ([
    ['2026-10-07', 'TXN-2610070418', 'Cash deposit, till 1', 18450, null],
    ['2026-10-06', 'TXN-2610060233', 'Mobile money deposit', 3200, null],
    ['2026-10-05', 'TXN-2610050118', 'Cheque deposit, Equity Bank', 2500, st('warning', 'In clearing')],
    ['2026-10-03', 'TXN-2610030091', 'Standing instruction to recurring deposit', -5000, null],
    ['2026-10-01', 'TXN-2610010007', 'Monthly ledger fee', -50, null],
    ['2026-09-30', 'TXN-2609300002', 'Withholding tax on interest, 15%', -44.76, null],
    ['2026-09-30', 'TXN-2609300001', 'Interest posting, September', 298.4, null],
    ['2026-09-27', 'TXN-2609270410', 'Cash withdrawal, till 2', -12000, null],
  ] as const).map(([valueDate, ref, narration, amount, status], i) => ({ id: 't' + i, valueDate, ref, narration, amount, status }));
  const cols: LedgerColumn[] = [{ key: 'narration', header: 'Narration' }, { key: 'valueDate', header: 'Value date', type: 'date' }, { key: 'ref', header: 'Reference', type: 'id' }, { key: 'amount', header: 'Amount', type: 'money', signDisplay: 'always' }, { key: 'status', header: 'Status', type: 'status' }];
  const totals: LedgerTotal[] = [{ label: 'Money in', amount: 21948.4 }, { label: 'Money out', amount: -17094.76 }];
  return (
    <PhonePage {...props}>
      <PhoneShell {...phoneBase(props, { title: SAVINGS.name, subtitle: <Id>{SAVINGS.id}</Id>, back: { label: 'Back to home', href: go('home') }, actions: <IconButton variant="ghost" label="Statement" icon={<Icon icon="kasturi:receipt" />} /> }, 'accounts')}
        footer={<Button label="Transfer from this account" variant="primary" href={go('transfer')} icon={<Icon icon="kasturi:arrow-left-right" />} />}>
        <Section title="Balance" description="What you can spend now, and why">
          <AccountBalance ledger={SAVINGS.ledger} uncleared={2500} holds={[{ label: 'Loan guarantee', amount: 5000, ref: 'LN-0042-131002' }, { label: 'Court order', amount: 1200, ref: 'HLD-26-0091' }]}
            minimumBalance={500} accruedInterest={312.18} interestRate={6} interestBasis="p.a., daily balance, posted monthly" lastPosted="2026-09-30" asOf={AS_OF} />
        </Section>
        <Section title="Transactions" description="27 Sept to 07 Oct 2026" padding={0} actions={[{ label: 'Filter', icon: <Icon icon="funnel" /> }]}>
          <LedgerTable layout="list" columns={cols} rows={rows} totals={totals} totalsNote="Posted only · 1 cheque in clearing" isSelectable={false} caption="Transactions" />
        </Section>
      </PhoneShell>
    </PhonePage>
  );
}
