/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Field officer's day. What an officer sees on opening the app in the morning and between stops: the cash he is carrying,
 * how the day's collections stand, the group meetings on his round and the clients in arrears he is due to visit. */
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { List, ListItem } from '@astryxdesign/core/List';
import { Footing, FootingRow, Money, PhoneShell, Section, StatusChip } from '../../src/components/index.ts';
import { INSTITUTION, PhonePage } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';
import { Figure, Id, TODAY, date } from '../self-service.tsx';
import { CASH_IN_HAND, FIELD_AS_OF, MEETINGS, OFFICER, SHEET, VISITS, ageing, fieldBase, goField } from '../field.tsx';

export function FieldToday(props: TemplateProps) {
  const due = MEETINGS.reduce((a, m) => a + m.due, 0);
  const done = MEETINGS.filter((m) => m.collected != null);
  const collected = done.reduce((a, m) => a + m.collected!, 0);
  const row = { display: 'flex', alignItems: 'center', gap: 'var(--spacing-2)', flexWrap: 'wrap' } as const;
  return (
    <PhonePage {...props}>
      <PhoneShell {...fieldBase(props, { title: 'Today', subtitle: `${OFFICER.name} · ${date(props, TODAY)}`, actions: <IconButton variant="ghost" label="Notifications, 1 unread" icon={<Icon icon="kasturi:bell" />} /> }, 'today')}>
        <Section title="Cash in hand" icon={<Icon icon="kasturi:banknote" />} asOf={FIELD_AS_OF}
          footer={<span style={row}><StatusChip tone="success" label="Every receipt sent" size="sm" /><span className="kasturi-meta">Bank the cash at {INSTITUTION.branch} today</span></span>}>
          <Money amount={CASH_IN_HAND} variant="kpi" scale="none" />
          <Footing label="How today's meetings stand">
            <FootingRow label="Due" sub={`${MEETINGS.length} meetings`} value={<Money amount={due} />} />
            <FootingRow op="−" label="Collected" sub={`${done.length} of ${MEETINGS.length} sheets submitted`} value={<Money amount={collected} />} />
            <FootingRow op="=" label="Still to collect" value={<Money amount={due - collected} />} isTotal />
          </Footing>
        </Section>
        <Section title="Meetings" count={String(MEETINGS.length)} padding={0}>
          <List hasDividers>
            {MEETINGS.map((m) => (
              <ListItem key={m.id} label={`${m.time} · ${m.group}`} href={m === SHEET ? goField('sheet') : undefined}
                description={<span style={row}><span className="kasturi-meta">{m.centre} · {m.members} members</span>{m.collected != null ? <StatusChip tone="success" label="Sheet submitted" size="sm" /> : m === SHEET ? <StatusChip tone="info" label="Next" size="sm" /> : null}</span>}
                endContent={<Figure amount={m.collected ?? m.due} label={m.collected != null ? 'Collected' : 'Due'} />} />
            ))}
          </List>
        </Section>
        <Section title="Visits" count={String(VISITS.length)} description="Clients in arrears on your round" padding={0}>
          <List hasDividers>
            {VISITS.map((v, i) => (
              <ListItem key={v.loan} label={v.name} href={i === 0 ? goField('visit') : undefined}
                description={<span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--spacing-1)' }}><span className="kasturi-meta"><Id>{v.loan}</Id></span><StatusChip {...ageing(v.dpd)} /><span className="kasturi-meta">{v.note}</span></span>}
                endContent={<Figure amount={v.overdue} label="Overdue" />} />
            ))}
          </List>
        </Section>
      </PhoneShell>
    </PhonePage>
  );
}
