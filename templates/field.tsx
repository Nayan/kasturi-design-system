/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* What the four field officer screens share: the officer, his day (meetings and visits), one meeting's collection sheet, one
 * client in arrears, the tab bar and the links between the screens. Preview only, not part of the package.
 * A real app reads every figure here from core banking, and keeps what the officer records on the phone until it has sent it. */
import type { PhoneShellProps, PhoneTab, StatusChipProps } from '../src/components/index.ts';
import { INSTITUTION, tenantOf } from './shared.tsx';
import type { TemplateProps } from './shared.tsx';
import { TODAY, linkTo } from './self-service.tsx';

export const OFFICER = { name: 'James Mutua', role: 'Field officer' };
/** When the phone last heard from the branch: 09:50 in Kisumu, after the first meeting and before the second. */
export const FIELD_AS_OF = '2026-10-07T06:50:00Z';

/** One member's line on a collection sheet: what she owes at this meeting. */
export interface Member { id: string; name: string; loan: number; savings: number }
export const MEMBERS: Member[] = [
  { id: 'CL-0042-60112', name: 'Atieno Owino', loan: 1450, savings: 200 },
  { id: 'CL-0042-60127', name: 'Beatrice Anyango', loan: 1450, savings: 200 },
  { id: 'CL-0042-60133', name: 'Caroline Awuor', loan: 2175, savings: 200 },
  { id: 'CL-0042-60148', name: 'Dorcas Akoth', loan: 1450, savings: 200 },
  { id: 'CL-0042-60151', name: 'Eunice Adongo', loan: 2900, savings: 200 },
  { id: 'CL-0042-60166', name: 'Florence Auma', loan: 1450, savings: 200 },
  { id: 'CL-0042-60172', name: 'Grace Akinyi', loan: 2175, savings: 200 },
  { id: 'CL-0042-60189', name: 'Hellen Apiyo', loan: 1450, savings: 200 },
];
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** A group's meeting on the officer's round. `collected` is null until its sheet is submitted. */
export interface Meeting { id: string; time: string; centre: string; group: string; members: number; due: number; collected: number | null }
export const MEETINGS: Meeting[] = [
  { id: 'm1', time: '08:30', centre: 'Nyalenda Centre', group: 'Tumaini Group', members: 10, due: 21750, collected: 21750 },
  { id: 'm2', time: '10:00', centre: 'Kondele Centre', group: 'Umoja Women Group', members: MEMBERS.length, due: sum(MEMBERS.map((m) => m.loan + m.savings)), collected: null },
  { id: 'm3', time: '14:00', centre: 'Manyatta Centre', group: 'Bidii Youth Group', members: 9, due: 18400, collected: null },
];
/** The meeting whose collection sheet is open. */
export const SHEET = MEETINGS[1];
/** Cash the officer is carrying before the next meeting. */
export const CASH_IN_HAND = sum(MEETINGS.map((m) => m.collected ?? 0));

const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
/** The ageing chip for a number of days past due, in the same five bands as the collections queue. */
export const ageing = (d: number): StatusChipProps => ({ family: 'ageing', tone: d <= 0 ? 1 : d <= 30 ? 2 : d <= 60 ? 3 : d <= 90 ? 4 : 5, label: d <= 0 ? 'Up to date' : `${d} days past due`, size: 'sm' });

/** The client the officer is visiting: two instalments behind, with a promise to pay that falls due today. */
export const ARREARS = {
  client: { name: 'Joseph Kariuki', id: 'CL-0042-48817', phone: '+254 700 000 142', place: 'Kariuki Spares, Kibuye Market, stall 14' },
  loan: { id: 'LN-0042-101233', product: 'Soko trader loan', principal: 156000, rate: 20, months: 12, paid: 4 },
  /** Equal instalments at a flat rate: the same principal and interest in every one. */
  instalment: { principal: 13000, interest: 2600 },
  missed: [{ n: 5, due: '2026-08-30' }, { n: 6, due: '2026-09-30' }],
  lastPaid: '2026-07-30',
  promise: { amount: 15600, due: TODAY, made: '2026-10-02', to: 'Mercy Achieng' },
};
/** Where the loan in arrears stands on the business date. */
export function arrearsToday() {
  const { loan, instalment, missed } = ARREARS;
  const each = instalment.principal + instalment.interest;
  return { each, overdue: missed.length * each, outstanding: loan.principal - loan.paid * instalment.principal, owed: (loan.months - loan.paid) * each, dpd: days(missed[0].due, TODAY) };
}
/** How a repayment is applied, as core banking would: the oldest instalment first, and within it interest before principal. */
export function applyRepayment(amount: number) {
  const { loan, instalment, missed } = ARREARS; const now = arrearsToday();
  let left = amount; let interest = 0; let principal = 0; let cleared = 0;
  for (let n = loan.paid; n < loan.months && left > 0; n += 1) {
    const i = Math.min(left, instalment.interest); left -= i; interest += i;
    const p = Math.min(left, instalment.principal); left -= p; principal += p;
    if (p === instalment.principal) cleared += 1;
  }
  return { interest, principal, overdue: Math.max(0, now.overdue - amount), outstanding: now.outstanding - principal, dpd: cleared >= missed.length ? 0 : days(missed[cleared].due, TODAY) };
}

/** Clients in arrears on today's round, as the collections queue lists them. */
export const VISITS = [
  { name: ARREARS.client.name, loan: ARREARS.loan.id, dpd: arrearsToday().dpd, overdue: arrearsToday().overdue, note: 'Promise to pay due today' },
  { name: 'Lucy Adhiambo', loan: 'LN-0042-095718', dpd: 63, overdue: 9860, note: 'Group guarantee invoked' },
  { name: 'Brian Ouma', loan: 'LN-0042-091140', dpd: 66, overdue: 22140, note: 'Promise broken yesterday' },
];

const PAGES = { today: 'field-today', sheet: 'field-collection-sheet', visit: 'field-client-visit', repay: 'field-repayment' };
/** The address of another field screen. */
export const goField = (page: keyof typeof PAGES) => linkTo(PAGES[page]);

/** The shell's standing data for the officer. `tab` names the current tab; leave it out inside a flow, which has no tab bar. */
export function fieldBase(props: TemplateProps, screen: Partial<PhoneShellProps> & { title: string }, tab?: 'today' | 'meetings' | 'clients'): PhoneShellProps {
  const tabs: PhoneTab[] = [
    { id: 'today', label: 'Today', icon: 'kasturi:calendar-clock', href: goField('today') },
    { id: 'meetings', label: 'Meetings', icon: 'kasturi:users', href: goField('sheet') },
    { id: 'clients', label: 'Clients', icon: 'kasturi:circle-user', href: goField('visit'), count: VISITS.length },
    { id: 'more', label: 'More', icon: 'moreHorizontal' },
  ];
  return { tenant: tenantOf(props.locale), institution: INSTITUTION, ...(tab ? { tabs, tab } : null), ...screen };
}
