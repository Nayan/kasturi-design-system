/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Self-service loan application. Product, amount and term, with the cost shown before the client commits: what she receives,
 * what she repays, and the instalment. Three steps: enter, check, received. A real app asks core banking for the schedule. */
import { useState } from 'react';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { List, ListItem } from '@astryxdesign/core/List';
import { RadioList, RadioListItem } from '@astryxdesign/core/RadioList';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Selector } from '@astryxdesign/core/Selector';
import { Button, Footing, FootingRow, Money, MoneyInput, PhoneShell, Section, StatusChip } from '../../src/components/index.ts';
import { PhonePage } from '../shared.tsx';
import { Facts, Id, Receipt, SAVINGS, STEP_WORDS, TODAY, amortise, date, go, money, phoneBase } from '../self-service.tsx';
import type { FlowPageProps } from '../self-service.tsx';
import { TENANTS } from '../shared.tsx';

const PRODUCTS = [
  { id: 'biashara', name: 'Biashara working capital', rate: 14, min: 20000, max: 500000, terms: [6, 12, 18, 24] },
  { id: 'school', name: 'School fees loan', rate: 16, min: 10000, max: 200000, terms: [6, 12, 18, 24] },
  { id: 'emergency', name: 'Emergency loan', rate: 18, min: 2000, max: 30000, terms: [3, 6] },
];
const PURPOSES = ['Stock for the shop', 'Equipment', 'School fees', 'Medical costs', 'Something else'];
/** Processing fee, percent of the loan, taken from the amount paid out. */
const FEE = 1.5;

export function SelfServiceLoanApply(props: FlowPageProps) {
  const { step, onStep } = props;
  const [productId, setProductId] = useState(PRODUCTS[0].id);
  const [amount, setAmount] = useState<number | null>(150000);
  const [months, setMonths] = useState(18);
  const [purpose, setPurpose] = useState(PURPOSES[0]);
  const [agreed, setAgreed] = useState(false);
  const product = PRODUCTS.find((p) => p.id === productId) ?? PRODUCTS[0];
  const term = product.terms.includes(months) ? months : product.terms[product.terms.length - 1];
  const sum = amount ?? 0;
  const [currency] = TENANTS[props.locale] ?? TENANTS['en-KE'];
  const schedule = sum > 0 ? amortise(sum, product.rate, term, TODAY, currency) : [];
  const total = (key: 'interest' | 'total') => Math.round(schedule.reduce((s, i) => s + i[key], 0) * 1000) / 1000;
  const fee = Math.round(sum * FEE * 10) / 1000;
  const problem = !(sum > 0) ? 'Enter the amount you want to borrow.' : sum < product.min || sum > product.max ? `${product.name} lends ${money(props, product.min)} to ${money(props, product.max)}.` : '';
  const receive = (
    <Footing label="What you receive">
      <FootingRow label="Loan" value={<Money amount={sum} />} />
      <FootingRow op="−" label="Processing fee" sub={`${FEE}% of the loan, taken once`} value={<Money amount={fee} />} />
      <FootingRow op="=" label={`Paid into ${SAVINGS.name}`} value={<Money amount={sum - fee} />} isTotal />
    </Footing>
  );
  const repay = (
    <Footing label="What you repay">
      <FootingRow label="Loan" value={<Money amount={sum} />} />
      <FootingRow op="+" label="Interest" sub={`${product.rate}% a year on the reducing balance, over ${term} months`} value={<Money amount={total('interest')} />} />
      <FootingRow op="=" label="Total to repay" value={<Money amount={total('total')} />} isTotal />
    </Footing>
  );
  const instalment = schedule[0]?.total ?? null;
  const shell = phoneBase(props, { title: 'Apply for a loan', subtitle: STEP_WORDS[step] });
  return (
    <PhonePage {...props}>
      {step === 'enter' ? (
        <PhoneShell key="enter" {...shell} back={{ label: 'Back to home', href: go('home') }}
          footer={<Button label="Check application" variant="primary" onClick={() => onStep?.('review')} isDisabled={Boolean(problem)} disabledReason={problem} />}>
          <Section title="Loan">
            <RadioList label="Product" value={productId} onChange={setProductId}>
              {PRODUCTS.map((p) => <RadioListItem key={p.id} value={p.id} label={p.name} description={`${p.rate}% a year · ${money(props, p.min)} to ${money(props, p.max)}`} />)}
            </RadioList>
          </Section>
          <Section title="Amount and term">
            <MoneyInput label="Amount to borrow" value={amount} onChange={setAmount} min={product.min} max={product.max} maxLabel="product limit" hasReadback isRequired />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-1)' }}>
              <span id="term-label" style={{ fontWeight: 500 }}>Months to repay</span>
              <SegmentedControl label="Months to repay" value={String(term)} onChange={(v) => setMonths(Number(v))}>
                {product.terms.map((t) => <SegmentedControlItem key={t} value={String(t)} label={String(t)} />)}
              </SegmentedControl>
            </div>
            <Selector label="What it is for" value={purpose} onChange={(v) => { if (v) setPurpose(v); }} options={PURPOSES} />
          </Section>
          <Section title="Your instalment" description={`${term} instalments, the first on ${date(props, schedule[0]?.due ?? TODAY)}`}>
            <Money amount={instalment} variant="kpi" scale="none" />
            {repay}
          </Section>
        </PhoneShell>
      ) : step === 'review' ? (
        <PhoneShell key="review" {...shell} back={{ label: 'Back to the details', onClick: () => onStep?.('enter') }}
          footer={<><Button label="Submit application" variant="primary" onClick={() => onStep?.('done')} isDisabled={!agreed} disabledReason="Agree to the loan terms first." /><Button label="Change the details" onClick={() => onStep?.('enter')} /></>}>
          <Section title="Check your application">
            <Facts rows={[['Product', product.name], ['Amount', <Money amount={sum} />], ['Term', `${term} months`], ['Instalment', <><Money amount={instalment} /> a month</>], ['What it is for', purpose]]} />
          </Section>
          <Section title="What you receive">{receive}</Section>
          <Section title="What you repay">{repay}</Section>
          <Section>
            <CheckboxInput label="I have read the loan terms and agree to them" description="The terms and the full schedule are sent to you with the decision." value={agreed} onChange={setAgreed} />
          </Section>
        </PhoneShell>
      ) : (
        <PhoneShell key="done" {...shell} footer={<Button label="Back to home" variant="primary" href={go('home')} />}>
          <Receipt title="Application received" amount={sum} note={<StatusChip tone="info" label="Under review" />}
            rows={[['Reference', <Id>LA-0042-007731</Id>], ['Product', product.name], ['Term', `${term} months`], ['Instalment', <><Money amount={instalment} /> a month</>], ['Paid into', <span>{SAVINGS.name}<br /><Id>{SAVINGS.id}</Id></span>]]} />
          <Section title="What happens next" padding={0}>
            <List hasDividers listStyle="decimal">
              <ListItem label="A loan officer reviews it" description="Within 2 working days" />
              <ListItem label="You get the decision by SMS" description="And here, under Loans" />
              <ListItem label={`The money is paid into ${SAVINGS.name}`} description="The same day you accept the offer" />
            </List>
          </Section>
        </PhoneShell>
      )}
    </PhonePage>
  );
}
