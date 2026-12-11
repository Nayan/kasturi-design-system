/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Field client visit. What an officer needs at the door of a client in arrears: how much is overdue and for how long,
 * what was promised, where to find the client, what was said before, and the one thing to do next. */
import { List, ListItem } from '@astryxdesign/core/List';
import { Button, Money, PhoneShell, Section, StatusChip } from '../../src/components/index.ts';
import { PhonePage } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';
import { Facts, Id, date } from '../self-service.tsx';
import { ARREARS, FIELD_AS_OF, OFFICER, ageing, arrearsToday, fieldBase, goField } from '../field.tsx';

export function FieldClientVisit(props: TemplateProps) {
  const { client, loan, missed, promise, lastPaid } = ARREARS; const now = arrearsToday();
  const row = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-2)', flexWrap: 'wrap' } as const;
  const log = [
    { what: <>Promised <Money amount={promise.amount} /> for {date(props, promise.due)}</>, who: `${date(props, promise.made)} · by phone · ${promise.to}` },
    { what: 'Reminder sent by SMS', who: `${date(props, '2026-10-01')} · automatic` },
    { what: 'Visit: shop closed, note left', who: `${date(props, '2026-09-24')} · ${OFFICER.name}` },
  ];
  return (
    <PhonePage {...props}>
      <PhoneShell {...fieldBase(props, { title: client.name, subtitle: <Id>{client.id}</Id>, back: { label: 'Back to today', href: goField('today') } }, 'clients')}
        footer={<><Button label="Record a repayment" variant="primary" href={goField('repay')} /><Button label="Log the visit" /></>}>
        <Section title="Overdue" asOf={FIELD_AS_OF}>
          <div style={row}><Money amount={now.overdue} variant="kpi" scale="none" /><StatusChip {...ageing(now.dpd)} size="md" /></div>
          <Facts rows={[['Loan', <span>{loan.product}<br /><Id>{loan.id}</Id></span>], ['Missed', `Instalments ${missed.map((m) => m.n).join(' and ')} of ${loan.months}`], ['Instalment', <><Money amount={now.each} />, monthly</>],
            ['Principal outstanding', <Money amount={now.outstanding} />], ['Last payment', date(props, lastPaid)]]} />
        </Section>
        <Section title="Promise to pay">
          <div style={row}><Money amount={promise.amount} /><StatusChip tone="warning" label="Due today" size="sm" /></div>
          <span className="kasturi-meta">Made {date(props, promise.made)}, by phone, to {promise.to}</span>
        </Section>
        <Section title="Where">
          <Facts rows={[['Business', client.place], ['Phone', <Id>{client.phone}</Id>]]} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 'var(--spacing-2)' }}>
            <Button label="Call" href={`tel:${client.phone.replace(/\s/g, '')}`} />
            <Button label="Directions" />
          </div>
        </Section>
        <Section title="Contact log" count={String(log.length)} padding={0}>
          <List hasDividers>
            {log.map((l) => <ListItem key={l.who} label={l.what} description={<span className="kasturi-meta">{l.who}</span>} />)}
          </List>
        </Section>
      </PhoneShell>
    </PhonePage>
  );
}
