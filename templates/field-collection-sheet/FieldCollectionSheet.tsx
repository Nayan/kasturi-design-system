/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Field collection sheet. One group meeting: every member starts as paid in full and the officer changes only the exceptions,
 * then counts the cash against the sheet before submitting it. Enter, check, receipt. */
import { useState } from 'react';
import type { ReactNode } from 'react';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { CheckboxList, CheckboxListItem } from '@astryxdesign/core/CheckboxList';
import { List, ListItem } from '@astryxdesign/core/List';
import { Switch } from '@astryxdesign/core/Switch';
import { Button, Footing, FootingRow, Money, MoneyInput, PhoneShell, Section, StatusChip } from '../../src/components/index.ts';
import { PhonePage } from '../shared.tsx';
import { Facts, Figure, Id, Receipt, STEP_WORDS, TODAY, date, money } from '../self-service.tsx';
import type { FlowPageProps } from '../self-service.tsx';
import { CASH_IN_HAND, MEETINGS, MEMBERS, SHEET, fieldBase, goField } from '../field.tsx';

/** When the specimen sheet reached the branch: 10:48 in Kisumu, as the meeting closed. */
const SUBMITTED_AT = '2026-10-07T07:48:00Z';

/** What one member who did not pay in full handed over. */
interface Shortfall { present: boolean; loan: number | null; savings: number | null }

export function FieldCollectionSheet(props: FlowPageProps) {
  const { step, onStep } = props;
  // The specimen meeting: Dorcas paid part of her instalment, Florence did not come.
  const [short, setShort] = useState<Record<string, Shortfall>>({ 'CL-0042-60148': { present: true, loan: 1000, savings: 0 }, 'CL-0042-60166': { present: false, loan: 0, savings: 0 } });
  const [counted, setCounted] = useState(false);
  const paidInFull = MEMBERS.filter((m) => !short[m.id]).map((m) => m.id);
  const setPaidInFull = (ids: string[]) => setShort(Object.fromEntries(MEMBERS.filter((m) => !ids.includes(m.id)).map((m) => [m.id, short[m.id] ?? { present: true, loan: 0, savings: 0 }])));
  const change = (id: string, part: Partial<Shortfall>) => setShort({ ...short, [id]: { ...short[id], ...part } });
  const got = (m: typeof MEMBERS[number]) => (short[m.id] ? { loan: short[m.id].loan ?? 0, savings: short[m.id].savings ?? 0 } : { loan: m.loan, savings: m.savings });
  const loans = MEMBERS.reduce((a, m) => a + got(m).loan, 0); const savings = MEMBERS.reduce((a, m) => a + got(m).savings, 0);
  const collected = loans + savings; const missing = SHEET.due - collected;
  const exceptions = MEMBERS.filter((m) => short[m.id]);
  const present = MEMBERS.filter((m) => short[m.id]?.present !== false).length;
  const problem = exceptions.some((m) => got(m).loan > m.loan || got(m).savings > m.savings) ? 'An amount is more than the member owes at this meeting.' : '';
  const next = MEETINGS[MEETINGS.indexOf(SHEET) + 1];
  const shell = fieldBase(props, { title: 'Collection sheet', subtitle: STEP_WORDS[step] }, step === 'enter' ? 'meetings' : undefined);
  const meeting: [string, ReactNode][] = [['Group', SHEET.group], ['Centre', SHEET.centre], ['Meeting', `${date(props, TODAY)}, ${SHEET.time}`]];
  return (
    <PhonePage {...props}>
      {step === 'enter' ? (
        <PhoneShell key="enter" {...shell} back={{ label: 'Back to today', href: goField('today') }}
          footer={<Button label="Check the sheet" variant="primary" onClick={() => onStep?.('review')} isDisabled={Boolean(problem)} disabledReason={problem} />}>
          <Section title={SHEET.group} description={`${SHEET.centre} · ${SHEET.time}`}>
            <Footing label="What this meeting has collected">
              <FootingRow label="Due" sub={`${MEMBERS.length} members`} value={<Money amount={SHEET.due} />} />
              <FootingRow op="−" label="Not collected" sub={exceptions.length ? `${exceptions.length} not paid in full` : 'Everyone paid in full'} value={<Money amount={missing} />} />
              <FootingRow op="=" label="Collected" value={<Money amount={collected} />} isTotal />
            </Footing>
          </Section>
          <Section title="Paid in full" count={`${paidInFull.length} of ${MEMBERS.length}`} description="Untick a member who paid less or did not come">
            <CheckboxList label="Paid in full" isLabelHidden hasDividers value={paidInFull} onChange={setPaidInFull}>
              {MEMBERS.map((m) => (
                <CheckboxListItem key={m.id} value={m.id} label={m.name} description={<span className="kasturi-meta"><Id>{m.id}</Id></span>} endContent={<Figure amount={m.loan + m.savings} label="Due" />} />
              ))}
            </CheckboxList>
          </Section>
          {exceptions.map((m) => (
            <Section key={m.id} title={m.name} description="Not paid in full">
              <Switch label="Came to the meeting" value={short[m.id].present} onChange={(present) => change(m.id, { present })} />
              <MoneyInput label="Loan repayment" hint={`Instalment due ${money(props, m.loan)}`} value={short[m.id].loan} onChange={(loan) => change(m.id, { loan })} max={m.loan} maxLabel="the instalment due" hasReadback={false} />
              <MoneyInput label="Savings deposit" hint={`Deposit due ${money(props, m.savings)}`} value={short[m.id].savings} onChange={(v) => change(m.id, { savings: v })} max={m.savings} maxLabel="the deposit due" hasReadback={false} />
            </Section>
          ))}
        </PhoneShell>
      ) : step === 'review' ? (
        <PhoneShell key="review" {...shell} back={{ label: 'Back to the sheet', onClick: () => onStep?.('enter') }}
          footer={<><Button label="Submit the sheet" variant="primary" onClick={() => onStep?.('done')} isDisabled={!counted} disabledReason="Count the cash and tick the box first." /><Button label="Change the sheet" onClick={() => onStep?.('enter')} /></>}>
          <Section title="Check the sheet">
            <Facts rows={[...meeting, ['Attendance', `${present} of ${MEMBERS.length} came`]]} />
          </Section>
          <Section title="Cash to count">
            <Footing label="What the cash is made up of">
              <FootingRow label="Loan repayments" value={<Money amount={loans} />} />
              <FootingRow op="+" label="Savings deposits" value={<Money amount={savings} />} />
              <FootingRow op="=" label="Cash collected" value={<Money amount={collected} />} isTotal />
            </Footing>
            <CheckboxInput label={`I have counted ${money(props, collected)} in cash`} value={counted} onChange={setCounted} />
          </Section>
          {exceptions.length ? (
            <Section title="Not paid in full" count={String(exceptions.length)} padding={0} footer={<span className="kasturi-meta">Not collected <Money amount={missing} /></span>}>
              <List hasDividers>
                {exceptions.map((m) => (
                  <ListItem key={m.id} label={m.name} description={<StatusChip tone={short[m.id].present ? 'warning' : 'neutral'} label={!short[m.id].present ? 'Did not come' : got(m).loan + got(m).savings > 0 ? 'Paid part' : 'Paid nothing'} size="sm" />}
                    endContent={<Figure amount={m.loan + m.savings - got(m).loan - got(m).savings} label="Short" />} />
                ))}
              </List>
            </Section>
          ) : null}
        </PhoneShell>
      ) : (
        <PhoneShell key="done" {...shell} footer={<Button label="Back to today" variant="primary" href={goField('today')} />}>
          <Receipt title="Collection sheet submitted" amount={collected} note={`${SHEET.group} · ${present} of ${MEMBERS.length} came`} asOf={SUBMITTED_AT}
            rows={[['Sheet', <Id>CS-0042-261007-02</Id>], ['Loan repayments', <Money amount={loans} />], ['Savings deposits', <Money amount={savings} />], ['Not collected', <Money amount={missing} />],
              ['Cash in hand now', <Money amount={CASH_IN_HAND + collected} />], ['Receipts', `${MEMBERS.length - exceptions.filter((m) => got(m).loan + got(m).savings === 0).length} sent by SMS`], ...(next ? [['Next meeting', `${next.group}, ${next.time}`] as [string, string]] : [])]} />
        </PhoneShell>
      )}
    </PhonePage>
  );
}
