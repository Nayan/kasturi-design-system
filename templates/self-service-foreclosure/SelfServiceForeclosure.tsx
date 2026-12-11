/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Self-service foreclosure: closing a loan before its term. The quote foots (principal, interest to today, the early-closure
 * charge), the saving is shown beside the cost, and the last step needs the client's own tick before it can be pressed.
 * Three steps: quote, check, closed. Core banking prices the quote. The phone only shows it. */
import { useState } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { List, ListItem } from '@astryxdesign/core/List';
import { Button, Footing, FootingRow, Money, PhoneShell, Section } from '../../src/components/index.ts';
import { PhonePage } from '../shared.tsx';
import { AS_OF, Facts, Id, LOAN, PAY_FROM, PayFrom, Receipt, SAVINGS, TODAY, date, go, loanToday, money, phoneBase } from '../self-service.tsx';
import type { FlowPageProps } from '../self-service.tsx';

const WORDS = { enter: 'Step 1 of 3 · Quote', review: 'Step 2 of 3 · Check', done: 'Done' };

export function SelfServiceForeclosure(props: FlowPageProps) {
  const { step, onStep } = props;
  const loan = loanToday(props.locale);
  const [from, setFrom] = useState(SAVINGS.id);
  const [sure, setSure] = useState(false);
  const account = PAY_FROM.find((a) => a.id === from) ?? SAVINGS;
  const left = LOAN.months - loan.next.n;
  const problem = loan.payoff > account.available! ? `${account.name} has less than the amount to close.` : '';
  const loanName = <span>{LOAN.product}<br /><Id>{LOAN.id}</Id></span>;
  const paidFrom = <span>{account.name}<br /><Id>{account.id}</Id></span>;
  const shell = phoneBase(props, { title: 'Close loan early', subtitle: WORDS[step] });
  return (
    <PhonePage {...props}>
      {step === 'enter' ? (
        <PhoneShell key="enter" {...shell} back={{ label: 'Back to the loan', href: go('loan') }}
          footer={<Button label="Check and close" variant="primary" onClick={() => onStep?.('review')} isDisabled={Boolean(problem)} disabledReason={problem} />}>
          <Section title="Amount to close today" description={<>{LOAN.product} · <Id>{LOAN.id}</Id></>} asOf={AS_OF}>
            <Money amount={loan.payoff} variant="kpi" scale="none" />
            <Footing label="How the amount to close is made up">
              <FootingRow label="Principal outstanding" sub={`After ${LOAN.paid} of ${LOAN.months} instalments`} value={<Money amount={loan.outstanding} />} />
              <FootingRow op="+" label="Interest to today" sub={`Since ${date(props, loan.schedule[LOAN.paid - 1].due)}`} value={<Money amount={loan.next.interest} />} />
              <FootingRow op="+" label="Early-closure charge" sub={`${LOAN.closeCharge}% of the principal outstanding`} value={<Money amount={loan.charge} />} />
              <FootingRow op="=" label="Amount to close" value={<Money amount={loan.payoff} />} isTotal />
            </Footing>
            <span className="kasturi-meta">This quote is for {date(props, TODAY)}. Interest is added each day, so tomorrow it is a little more.</span>
          </Section>
          <Section title="What closing early saves">
            <Footing label="What closing early saves">
              <FootingRow label="Interest you no longer pay" sub={`Instalments ${loan.next.n + 1} to ${LOAN.months}, ${left} in all`} value={<Money amount={loan.interestLeft} />} />
              <FootingRow op="−" label="Early-closure charge" value={<Money amount={loan.charge} />} />
              <FootingRow op="=" label="You save" value={<Money amount={loan.round(loan.interestLeft - loan.charge)} />} isTotal />
            </Footing>
          </Section>
          <Section title="From"><PayFrom value={from} onChange={setFrom} after={loan.payoff} /></Section>
        </PhoneShell>
      ) : step === 'review' ? (
        <PhoneShell key="review" {...shell} back={{ label: 'Back to the quote', onClick: () => onStep?.('enter') }}
          footer={<><Button label={`Pay ${money(props, loan.payoff)} and close`} variant="primary" onClick={() => onStep?.('done')} isDisabled={!sure} disabledReason="Tick the box above to confirm." /><Button label="Back to the quote" onClick={() => onStep?.('enter')} /></>}>
          <Banner status="warning" title="A closed loan cannot be opened again" description="To borrow again you apply for a new loan." />
          <Section title="Check the closure">
            <Facts rows={[['Loan', loanName], ['Pay from', paidFrom], ['Amount to close', <Money amount={loan.payoff} />], ['Left in the account', <Money amount={account.available! - loan.payoff} />], ['Closes on', date(props, TODAY)]]} />
          </Section>
          <Section>
            <CheckboxInput label={`I want to close ${LOAN.product} today`} description="The amount is taken from the account at once." value={sure} onChange={setSure} />
          </Section>
        </PhoneShell>
      ) : (
        <PhoneShell key="done" {...shell} footer={<><Button label="Back to home" variant="primary" href={go('home')} /><Button label="Share the receipt" /></>}>
          <Receipt title="Loan closed" amount={loan.payoff} note={LOAN.product} rows={[['Reference', <Id>TXN-2610070519</Id>], ['Loan', loanName], ['Paid from', paidFrom], ['Closed on', date(props, TODAY)], ['Available now', <Money amount={account.available! - loan.payoff} />]]} />
          <Section title="What happens next" padding={0}>
            <List hasDividers>
              <ListItem label="A closure letter is sent to you" description="By SMS and email, within 1 working day" />
              <ListItem label="Your guarantors are released" description="Their held savings are freed today" />
            </List>
          </Section>
        </PhoneShell>
      )}
    </PhonePage>
  );
}
