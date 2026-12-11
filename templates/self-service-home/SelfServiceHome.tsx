/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Self-service home. What a client sees on opening the app: what is due, what she can spend, her accounts, her loan, the last movements. */
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { List, ListItem } from '@astryxdesign/core/List';
import { AccountBalance, Button, LedgerTable, Money, PhoneShell, Section, StatusChip } from '../../src/components/index.ts';
import type { LedgerColumn, LedgerRow } from '../../src/components/index.ts';
import { PhonePage } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';
import { ACCOUNTS, AS_OF, CLIENT, Id, LOAN, SAVINGS, go, loanToday, phoneBase } from '../self-service.tsx';

/** An amount with the word for what it is, at the end of a row. */
const Figure = ({ amount, label }: { amount: number; label: string }) => (
  <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}><Money amount={amount} /><span className="kasturi-meta">{label}</span></span>
);

export function SelfServiceHome(props: TemplateProps) {
  const loan = loanToday(props.locale);
  const cols: LedgerColumn[] = [{ key: 'narration', header: 'Narration' }, { key: 'valueDate', header: 'Value date', type: 'date' }, { key: 'amount', header: 'Amount', type: 'money', signDisplay: 'always' }];
  const rows: LedgerRow[] = [
    { id: 't0', valueDate: '2026-10-07', narration: 'Cash deposit, till 1', amount: 18450 },
    { id: 't1', valueDate: '2026-10-06', narration: 'Mobile money deposit', amount: 3200 },
    { id: 't2', valueDate: '2026-10-03', narration: 'Standing instruction to recurring deposit', amount: -5000 },
  ];
  return (
    <PhonePage {...props}>
      <PhoneShell {...phoneBase(props, { title: 'Tamarind Community Bank', subtitle: CLIENT.name, actions: <IconButton variant="ghost" label="Notifications, 2 unread" icon={<Icon icon="kasturi:bell" />} /> }, 'home')}>
        <Section title="Due today" icon={<Icon icon="kasturi:calendar-clock" />}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-3)', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span style={{ fontWeight: 500 }}>{LOAN.product}, instalment {loan.next.n} of {LOAN.months}</span>
              <Money amount={loan.next.total} variant="kpi" scale="none" />
            </span>
            <Button label="Repay" variant="primary" href={go('repay')} icon={<Icon icon="kasturi:hand-coins" />} />
          </div>
        </Section>
        <Section title={SAVINGS.name} description={<Id>{SAVINGS.id}</Id>}>
          <AccountBalance variant="compact" ledger={SAVINGS.ledger} available={SAVINGS.available} asOf={AS_OF} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 'var(--spacing-2)' }}>
            <Button label="Transfer" href={go('transfer')} icon={<Icon icon="kasturi:arrow-left-right" />} />
            <Button label="Statement" icon={<Icon icon="kasturi:receipt" />} />
          </div>
        </Section>
        <Section title="Accounts" count={String(ACCOUNTS.length)} padding={0}>
          <List hasDividers>
            {ACCOUNTS.map((a) => (
              <ListItem key={a.id} label={a.name} description={<span className="kasturi-meta"><Id>{a.id}</Id>{a.note ? <><br />{a.note}</> : null}</span>} href={go('account')}
                endContent={<Figure amount={a.available ?? a.ledger} label={a.available == null ? 'Balance' : 'Available'} />} />
            ))}
          </List>
        </Section>
        <Section title="Loans" count="1" padding={0} actions={[{ label: 'Apply for a loan', onClick: () => { location.href = go('apply'); } }]}>
          <List hasDividers>
            <ListItem label={LOAN.product} href={go('loan')}
              description={<span style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', flexWrap: 'wrap' }}><span className="kasturi-meta"><Id>{LOAN.id}</Id></span><StatusChip tone="warning" label="Instalment due today" size="sm" /></span>}
              endContent={<Figure amount={loan.outstanding} label="Outstanding" />} />
          </List>
        </Section>
        <Section title="Recent activity" description={SAVINGS.name} padding={0} footer={<a href={go('account')}>All transactions</a>}>
          <LedgerTable layout="list" columns={cols} rows={rows} isSelectable={false} caption="Recent activity" />
        </Section>
      </PhoneShell>
    </PhonePage>
  );
}
