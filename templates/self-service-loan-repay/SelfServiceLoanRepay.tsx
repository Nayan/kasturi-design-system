/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Self-service repayment. Paying the instalment due, or another amount, from the client's own account: enter, check, receipt.
 * The check step shows how the payment is applied (interest first, then principal) and what is owed afterwards. */
import { useState } from 'react';
import { RadioList, RadioListItem } from '@astryxdesign/core/RadioList';
import { Button, Footing, FootingRow, Money, MoneyInput, PhoneShell, Section } from '../../src/components/index.ts';
import { PhonePage } from '../shared.tsx';
import { Facts, Id, LOAN, PAY_FROM, PayFrom, Receipt, SAVINGS, STEP_WORDS, TODAY, date, go, loanToday, money, phoneBase } from '../self-service.tsx';
import type { FlowPageProps } from '../self-service.tsx';

export function SelfServiceLoanRepay(props: FlowPageProps) {
  const { step, onStep } = props;
  const loan = loanToday(props.locale);
  const [choice, setChoice] = useState('due');
  const [other, setOther] = useState<number | null>(10000);
  const [from, setFrom] = useState(SAVINGS.id);
  const account = PAY_FROM.find((a) => a.id === from) ?? SAVINGS;
  const most = loan.round(loan.outstanding + loan.next.interest);
  const sum = choice === 'due' ? loan.next.total : other ?? 0;
  const interest = Math.min(sum, loan.next.interest); const principal = loan.round(sum - interest);
  const problem = !(sum > 0) ? 'Enter the amount to repay.' : sum > account.available! ? 'The amount is more than the available balance.' : sum > most ? 'That is more than the loan owes. To pay it all, close the loan early.' : '';
  const applied = (
    <Footing label="How this payment is applied">
      <FootingRow label="Interest" sub={`Instalment ${loan.next.n}`} value={<Money amount={interest} />} />
      <FootingRow op="+" label="Principal" sub="Reduces what you owe" value={<Money amount={principal} />} />
      <FootingRow op="=" label="Repayment" value={<Money amount={sum} />} isTotal />
    </Footing>
  );
  const loanName = <span>{LOAN.product}<br /><Id>{LOAN.id}</Id></span>;
  const paidFrom = <span>{account.name}<br /><Id>{account.id}</Id></span>;
  const shell = phoneBase(props, { title: 'Repay loan', subtitle: STEP_WORDS[step] });
  return (
    <PhonePage {...props}>
      {step === 'enter' ? (
        <PhoneShell key="enter" {...shell} back={{ label: 'Back to the loan', href: go('loan') }}
          footer={<Button label="Check repayment" variant="primary" onClick={() => onStep?.('review')} isDisabled={Boolean(problem)} disabledReason={problem} />}>
          <Section title={LOAN.product} description={<Id>{LOAN.id}</Id>}>
            <Facts rows={[['Outstanding', <Money amount={loan.outstanding} />], [`Instalment ${loan.next.n} of ${LOAN.months}`, <><Money amount={loan.next.total} />, due today</>]]} />
          </Section>
          <Section title="How much">
            <RadioList label="Amount to repay" value={choice} onChange={setChoice}>
              <RadioListItem value="due" label="The instalment due today" endContent={<Money amount={loan.next.total} />} />
              <RadioListItem value="other" label="Another amount" description="More, to owe less sooner. Or part of the instalment." />
            </RadioList>
            {choice === 'other' ? <MoneyInput label="Amount to repay" value={other} onChange={setOther} max={Math.min(most, account.available!)} maxLabel="what you can pay" hasReadback isRequired /> : null}
          </Section>
          <Section title="From"><PayFrom value={from} onChange={setFrom} after={sum} /></Section>
        </PhoneShell>
      ) : step === 'review' ? (
        <PhoneShell key="review" {...shell} back={{ label: 'Back to the details', onClick: () => onStep?.('enter') }}
          footer={<><Button label={`Repay ${money(props, sum)}`} variant="primary" onClick={() => onStep?.('done')} /><Button label="Change the details" onClick={() => onStep?.('enter')} /></>}>
          <Section title="Check the repayment">
            <Facts rows={[['Loan', loanName], ['Pay from', paidFrom], ['Value date', date(props, TODAY)]]} />
          </Section>
          <Section title="How this payment is applied" footer={<span className="kasturi-meta">Outstanding afterwards <Money amount={loan.round(loan.outstanding - principal)} /></span>}>{applied}</Section>
        </PhoneShell>
      ) : (
        <PhoneShell key="done" {...shell} footer={<><Button label="Back to home" variant="primary" href={go('home')} /><Button label="Share the receipt" /></>}>
          <Receipt title="Repayment received" amount={sum} note={LOAN.product} rows={[['Receipt', <Id>RCT-2610070077</Id>], ['Loan', loanName], ['Paid from', paidFrom], ['Interest', <Money amount={interest} />], ['Principal', <Money amount={principal} />], ['Outstanding now', <Money amount={loan.round(loan.outstanding - principal)} />], ['Next instalment', date(props, loan.schedule[loan.next.n].due)]]} />
        </PhoneShell>
      )}
    </PhonePage>
  );
}
