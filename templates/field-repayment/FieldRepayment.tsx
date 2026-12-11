/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Field repayment. An officer taking a repayment at the client's door, in cash or by mobile money: enter, check, receipt.
 * The check step shows how the money is applied (the oldest instalment first, interest before principal) and what stays overdue. */
import { useState } from 'react';
import { RadioList, RadioListItem } from '@astryxdesign/core/RadioList';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Button, Footing, FootingRow, Money, MoneyInput, PhoneShell, Section, StatusChip } from '../../src/components/index.ts';
import { PhonePage } from '../shared.tsx';
import { Facts, Id, Receipt, STEP_WORDS, TODAY, date, money } from '../self-service.tsx';
import type { FlowPageProps } from '../self-service.tsx';
import { ARREARS, OFFICER, ageing, applyRepayment, arrearsToday, fieldBase, goField } from '../field.tsx';

/** When the specimen repayment was recorded: 11:40 in Kisumu, on the way from the second meeting. */
const RECORDED_AT = '2026-10-07T08:40:00Z';

export function FieldRepayment(props: FlowPageProps) {
  const { step, onStep } = props;
  const { client, loan, promise } = ARREARS; const now = arrearsToday();
  const [choice, setChoice] = useState('promise');
  const [other, setOther] = useState<number | null>(10000);
  const [how, setHow] = useState('cash');
  const [reference, setReference] = useState('');
  const sum = choice === 'promise' ? promise.amount : choice === 'overdue' ? now.overdue : other ?? 0;
  const after = applyRepayment(sum);
  const problem = !(sum > 0) ? 'Enter the amount received.' : sum > now.owed ? 'That is more than the loan owes.' : how === 'mobile' && !reference.trim() ? 'Enter the mobile money reference.' : '';
  const paidBy = how === 'cash' ? 'Cash' : <span>Mobile money<br /><Id>{reference}</Id></span>;
  const clientName = <span>{client.name}<br /><Id>{client.id}</Id></span>;
  const loanName = <span>{loan.product}<br /><Id>{loan.id}</Id></span>;
  const overdueAfter = <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', flexWrap: 'wrap' }}><Money amount={after.overdue} /><StatusChip {...ageing(after.dpd)} /></span>;
  const shell = fieldBase(props, { title: 'Record repayment', subtitle: STEP_WORDS[step] });
  return (
    <PhonePage {...props}>
      {step === 'enter' ? (
        <PhoneShell key="enter" {...shell} back={{ label: 'Back to the client', href: goField('visit') }}
          footer={<Button label="Check repayment" variant="primary" onClick={() => onStep?.('review')} isDisabled={Boolean(problem)} disabledReason={problem} />}>
          <Section title={client.name} description={<Id>{loan.id}</Id>}>
            <Facts rows={[['Overdue', <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', flexWrap: 'wrap' }}><Money amount={now.overdue} /><StatusChip {...ageing(now.dpd)} /></span>], ['Promised for today', <Money amount={promise.amount} />]]} />
          </Section>
          <Section title="How much">
            <RadioList label="Amount received" value={choice} onChange={setChoice}>
              <RadioListItem value="promise" label="The amount promised" endContent={<Money amount={promise.amount} />} />
              <RadioListItem value="overdue" label="All that is overdue" endContent={<Money amount={now.overdue} />} />
              <RadioListItem value="other" label="Another amount" />
            </RadioList>
            {choice === 'other' ? <MoneyInput label="Amount received" value={other} onChange={setOther} max={now.owed} maxLabel="what the loan owes" hasReadback isRequired /> : null}
          </Section>
          <Section title="How it was paid">
            <RadioList label="Paid by" value={how} onChange={setHow}>
              <RadioListItem value="cash" label="Cash" description="Counted in front of the client" />
              <RadioListItem value="mobile" label="Mobile money" description="Sent to the bank while you are there" />
            </RadioList>
            {how === 'mobile' ? <TextInput label="Mobile money reference" description="From the client's confirmation message" value={reference} onChange={setReference} isRequired /> : null}
          </Section>
        </PhoneShell>
      ) : step === 'review' ? (
        <PhoneShell key="review" {...shell} back={{ label: 'Back to the details', onClick: () => onStep?.('enter') }}
          footer={<><Button label={`Record ${money(props, sum)}`} variant="primary" onClick={() => onStep?.('done')} /><Button label="Change the details" onClick={() => onStep?.('enter')} /></>}>
          <Section title="Check the repayment">
            <Facts rows={[['Client', clientName], ['Loan', loanName], ['Paid by', paidBy], ['Received', `${date(props, TODAY)}, by ${OFFICER.name}`]]} />
          </Section>
          <Section title="How this payment is applied" footer={<span className="kasturi-meta" style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', flexWrap: 'wrap' }}>Overdue afterwards {overdueAfter}</span>}>
            <Footing label="How this payment is applied">
              <FootingRow label="Interest" sub="Oldest instalment first" value={<Money amount={after.interest} />} />
              <FootingRow op="+" label="Principal" sub="Reduces what the client owes" value={<Money amount={after.principal} />} />
              <FootingRow op="=" label="Repayment" value={<Money amount={sum} />} isTotal />
            </Footing>
          </Section>
        </PhoneShell>
      ) : (
        <PhoneShell key="done" {...shell} footer={<><Button label="Back to today" variant="primary" href={goField('today')} /><Button label="Share the receipt" /></>}>
          <Receipt title="Repayment recorded" amount={sum} note={`${client.name} · receipt sent by SMS`} asOf={RECORDED_AT}
            rows={[['Receipt', <Id>RCT-2610070102</Id>], ['Loan', loanName], ['Paid by', paidBy], ['Received by', OFFICER.name], ['Interest', <Money amount={after.interest} />], ['Principal', <Money amount={after.principal} />],
              ['Overdue now', overdueAfter], ['Principal outstanding', <Money amount={after.outstanding} />], ['Promise to pay', <StatusChip tone={sum >= promise.amount ? 'success' : 'warning'} label={sum >= promise.amount ? 'Kept' : 'Part kept'} size="sm" />]]} />
        </PhoneShell>
      )}
    </PhonePage>
  );
}
