/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Self-service loan. A client's own loan: what she still owes, how far along she is, the instalments around today,
 * and the two things she can do about it. */
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { Button, LedgerTable, Money, PhoneShell, Section } from '../../src/components/index.ts';
import type { LedgerColumn, LedgerRow, StatusChipProps } from '../../src/components/index.ts';
import { PhonePage } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';
import { AS_OF, Facts, Id, LOAN, date, go, loanToday, money, phoneBase } from '../self-service.tsx';

export function SelfServiceLoan(props: TemplateProps) {
  const loan = loanToday(props.locale);
  const st = (tone: StatusChipProps['tone'], label: string): StatusChipProps => ({ family: 'status', tone, label, size: 'sm' });
  const cols: LedgerColumn[] = [{ key: 'label', header: 'Instalment' }, { key: 'due', header: 'Due', type: 'date' }, { key: 'principal', header: 'Principal', type: 'money', list: 'hidden' }, { key: 'interest', header: 'Interest', type: 'money', list: 'hidden' }, { key: 'total', header: 'Instalment amount', type: 'money', list: 'amount' }, { key: 'status', header: 'Status', type: 'status' }];
  // Two paid, the one due, three to come: the part of the schedule a client asks about.
  // The split into principal and interest stays off the list: it is one tap away, and the repayment flow shows it for the instalment due.
  const rows: LedgerRow[] = loan.schedule.slice(LOAN.paid - 2, LOAN.paid + 4).map((i) => ({
    id: 'i' + i.n, label: `Instalment ${i.n}`, due: i.due, principal: i.principal, interest: i.interest, total: i.total,
    status: i.n <= LOAN.paid ? st('success', 'Paid') : i.n === loan.next.n ? st('warning', 'Due today') : null,
  }));
  return (
    <PhonePage {...props}>
      <PhoneShell {...phoneBase(props, { title: LOAN.product, subtitle: <Id>{LOAN.id}</Id>, back: { label: 'Back to home', href: go('home') } }, 'loans')}
        footer={<><Button label={`Repay ${money(props, loan.next.total)}`} variant="primary" href={go('repay')} /><Button label="Close the loan early" href={go('close')} /></>}>
        <Section title="Outstanding" asOf={AS_OF}>
          <Money amount={loan.outstanding} variant="kpi" scale="none" />
          <ProgressBar label={`${LOAN.paid} of ${LOAN.months} instalments paid`} value={LOAN.paid} max={LOAN.months} />
          <Facts rows={[['Due today', <Money amount={loan.next.total} />], ['Borrowed', <Money amount={LOAN.principal} />], ['Interest', `${LOAN.rate}% a year, on the reducing balance`], ['Term', `${LOAN.months} months, to ${date(props, loan.schedule[LOAN.months - 1].due)}`], ['Paid out', date(props, LOAN.disbursed)]]} />
        </Section>
        <Section title="Schedule" description={`Instalments ${LOAN.paid - 1} to ${LOAN.paid + 4} of ${LOAN.months}`} padding={0} footer={<a href="#schedule">All {LOAN.months} instalments</a>}>
          <LedgerTable layout="list" columns={cols} rows={rows} isSelectable={false} caption="Schedule" />
        </Section>
      </PhoneShell>
    </PhonePage>
  );
}
