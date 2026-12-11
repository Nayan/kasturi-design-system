/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Self-service transfer. Money from one of the client's accounts to a saved payee, in three steps: enter, check, receipt.
 * The button names the act and the amount, and the amount that leaves the account foots: transfer plus fee. */
import { useState } from 'react';
import { RadioList, RadioListItem } from '@astryxdesign/core/RadioList';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Button, Footing, FootingRow, Money, MoneyInput, PhoneShell, Section } from '../../src/components/index.ts';
import { PhonePage } from '../shared.tsx';
import { Facts, Id, PAYEES, PAY_FROM, PayFrom, Receipt, SAVINGS, STEP_WORDS, TODAY, date, go, money, phoneBase } from '../self-service.tsx';
import type { FlowPageProps } from '../self-service.tsx';

export function SelfServiceTransfer(props: FlowPageProps) {
  const { step, onStep } = props;
  const [from, setFrom] = useState(SAVINGS.id);
  const [to, setTo] = useState(PAYEES[1].id);
  const [amount, setAmount] = useState<number | null>(15000);
  const [note, setNote] = useState('School uniform');
  const account = PAY_FROM.find((a) => a.id === from) ?? SAVINGS;
  const payee = PAYEES.find((p) => p.id === to) ?? PAYEES[1];
  const sum = amount ?? 0; const total = sum + payee.fee;
  const problem = !(sum > 0) ? 'Enter the amount to transfer.' : total > account.available! ? 'The amount and its fee are more than the available balance.' : to === from ? 'Choose a different account to pay.' : '';
  const party = (name: string, id: string) => <span>{name}<br /><Id>{id}</Id></span>;
  const debit = (
    <Footing label="What leaves your account">
      <FootingRow label="Transfer" value={<Money amount={sum} />} />
      <FootingRow op="+" label="Transfer fee" sub={payee.fee ? 'To another client of the bank' : 'Free between your own accounts'} value={<Money amount={payee.fee} />} />
      <FootingRow op="=" label={`Taken from ${account.name}`} value={<Money amount={total} />} isTotal />
    </Footing>
  );
  const shell = phoneBase(props, { title: 'Transfer', subtitle: STEP_WORDS[step] }, step === 'enter' ? 'transfer' : undefined);
  return (
    <PhonePage {...props}>
      {step === 'enter' ? (
        <PhoneShell key="enter" {...shell} footer={<Button label="Check transfer" variant="primary" onClick={() => onStep?.('review')} isDisabled={Boolean(problem)} disabledReason={problem} />}>
          <Section title="From"><PayFrom value={from} onChange={setFrom} /></Section>
          <Section title="To" actions={[{ label: 'New payee' }]}>
            <RadioList label="Pay to" value={to} onChange={setTo}>
              {PAYEES.map((p) => <RadioListItem key={p.id} value={p.id} label={p.name} description={<span className="kasturi-meta"><Id>{p.id}</Id> · {p.note}</span>} />)}
            </RadioList>
          </Section>
          <Section title="Amount">
            <MoneyInput label="Amount to transfer" value={amount} onChange={setAmount} max={account.available! - payee.fee} maxLabel="available balance" hasReadback isRequired />
            <TextInput label="What it is for" description="Shown on both statements" value={note} onChange={setNote} width="100%" />
          </Section>
        </PhoneShell>
      ) : step === 'review' ? (
        <PhoneShell key="review" {...shell} back={{ label: 'Back to the details', onClick: () => onStep?.('enter') }}
          footer={<><Button label={`Transfer ${money(props, sum)}`} variant="primary" onClick={() => onStep?.('done')} /><Button label="Change the details" onClick={() => onStep?.('enter')} /></>}>
          <Section title="Check the transfer">
            <Facts rows={[['From', party(account.name, account.id)], ['To', party(payee.name, payee.id)], ['What it is for', note || 'Not given'], ['When', `Now, ${date(props, TODAY)}`]]} />
          </Section>
          <Section title="What leaves your account" footer={<span className="kasturi-meta">Available afterwards <Money amount={account.available! - total} /></span>}>{debit}</Section>
        </PhoneShell>
      ) : (
        <PhoneShell key="done" {...shell} footer={<><Button label="Back to home" variant="primary" href={go('home')} /><Button label="Share the receipt" /></>}>
          <Receipt title="Transfer sent" amount={sum} note={`to ${payee.name}`} rows={[['Reference', <Id>TXN-2610070502</Id>], ['From', party(account.name, account.id)], ['To', party(payee.name, payee.id)], ['Transfer fee', <Money amount={payee.fee} />], ['Available now', <Money amount={account.available! - total} />]]} />
        </PhoneShell>
      )}
    </PhonePage>
  );
}
