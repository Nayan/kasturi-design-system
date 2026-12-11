/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* What the seven self-service screens share (the field officer's screens borrow the small parts): the specimen client, her accounts and her loan, the tab bar, the links between the
 * screens, and two small parts every flow ends with (Facts, Receipt). Preview only, not part of the package.
 * A real app reads every figure here from core banking. The phone computes nothing but what the client types. */
import type { ReactNode } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { Selector } from '@astryxdesign/core/Selector';
import { AsOfChip, Money, Section } from '../src/components/index.ts';
import type { PhoneShellProps, PhoneTab } from '../src/components/index.ts';
import { formatDate, formatMoney, minorDigits } from '../src/format/index.ts';
import { INSTITUTION, TENANTS, tenantOf } from './shared.tsx';
import type { FlowProps, TemplateProps } from './shared.tsx';

export const CLIENT = { name: 'Wanjiru Kamau', id: 'CL-0042-55190' };
/** The business date, and when the balances were read. */
export const TODAY = '2026-10-07';
export const AS_OF = '2026-10-07T15:42:00Z';

export interface Account { id: string; name: string; ledger: number; /** null: a term product, nothing to draw on. */ available: number | null; note?: string }
export const ACCOUNTS: Account[] = [
  { id: 'SA-0042-118736', name: 'Jamii Savings', ledger: 84250.4, available: 75050.4 },
  { id: 'CA-0042-140551', name: 'Biashara Current', ledger: 12300, available: 12300 },
  { id: 'RD-0042-003071', name: 'Recurring deposit', ledger: 45000, available: null, note: 'Next instalment 03 Nov 2026' },
  { id: 'FD-0042-002318', name: 'Fixed deposit', ledger: 250000, available: null, note: 'Matures 07 Jan 2027' },
];
/** The accounts money can be paid from. */
export const PAY_FROM = ACCOUNTS.filter((a) => a.available != null);
export const SAVINGS = ACCOUNTS[0];

export const LOAN = { id: 'LN-0042-128455', product: 'School fees loan', principal: 100000, rate: 16, months: 24, disbursed: '2026-01-07', paid: 8, /** Early-closure charge, percent of the principal outstanding. */ closeCharge: 2 };

export interface Instalment { n: number; due: string; principal: number; interest: number; total: number; balance: number }
/** Equal instalments on a declining balance, rounded to the currency's own minor unit, as core banking would return them.
 * It is here only so the specimen figures agree with each other on every screen and in every tenant. */
export function amortise(principal: number, ratePa: number, months: number, start: string, currency = 'KES'): Instalment[] {
  const unit = 10 ** minorDigits(currency); const round = (v: number) => Math.round(v * unit) / unit;
  const r = ratePa / 1200;
  const instalment = round((principal * r) / (1 - (1 + r) ** -months));
  const [y, m, d] = start.split('-').map(Number);
  let balance = principal;
  return Array.from({ length: months }, (_, i) => {
    const interest = round(balance * r);
    const part = i === months - 1 ? balance : round(instalment - interest);
    balance = round(balance - part);
    return { n: i + 1, due: new Date(Date.UTC(y, m + i, d)).toISOString().slice(0, 10), principal: part, interest, total: round(part + interest), balance };
  });
}

/** The specimen loan as it stands on the business date: what is outstanding, the instalment due, and what closing it today costs. */
export function loanToday(locale: string) {
  const [currency] = TENANTS[locale] ?? TENANTS['en-KE'];
  const unit = 10 ** minorDigits(currency); const round = (v: number) => Math.round(v * unit) / unit;
  const schedule = amortise(LOAN.principal, LOAN.rate, LOAN.months, LOAN.disbursed, currency);
  const next = schedule[LOAN.paid];
  const outstanding = schedule[LOAN.paid - 1].balance;
  const charge = round((outstanding * LOAN.closeCharge) / 100);
  const interestLeft = round(schedule.slice(LOAN.paid + 1).reduce((sum, i) => sum + i.interest, 0));
  return { schedule, next, outstanding, charge, interestLeft, payoff: round(outstanding + next.interest + charge), round };
}

const PAGES = { home: 'self-service-home', account: 'self-service-account', transfer: 'self-service-transfer', loan: 'self-service-loan', apply: 'self-service-loan-apply', repay: 'self-service-loan-repay', close: 'self-service-foreclosure' };
/** The address of another phone screen, by its folder. It carries the preview options along, except the step of the flow being left. */
export function linkTo(folder: string): string {
  const query = new URLSearchParams(typeof location === 'undefined' ? '' : location.search); query.delete('step');
  return `../${folder}/index.html${query.size ? `?${query}` : ''}`;
}
export const go = (page: keyof typeof PAGES) => linkTo(PAGES[page]);

/** The shell's standing data for the specimen client. `tab` names the current tab; leave it out inside a flow, which has no tab bar. */
export function phoneBase(props: TemplateProps, screen: Partial<PhoneShellProps> & { title: string }, tab?: 'home' | 'accounts' | 'transfer' | 'loans'): PhoneShellProps {
  const tabs: PhoneTab[] = [
    { id: 'home', label: 'Home', icon: 'kasturi:house', href: go('home') },
    { id: 'accounts', label: 'Accounts', icon: 'kasturi:wallet', href: go('account') },
    { id: 'transfer', label: 'Transfer', icon: 'kasturi:arrow-left-right', href: go('transfer') },
    { id: 'loans', label: 'Loans', icon: 'kasturi:hand-coins', href: go('loan') },
    { id: 'more', label: 'More', icon: 'moreHorizontal' },
  ];
  return { tenant: tenantOf(props.locale), institution: INSTITUTION, ...(tab ? { tabs, tab } : null), ...screen };
}

/** A flow screen's props: the preview options, and the way to the next step. */
export type FlowPageProps = TemplateProps & FlowProps;
/** Where a three-step flow stands, in words for the line under the title. */
export const STEP_WORDS = { enter: 'Step 1 of 3', review: 'Step 2 of 3 · Check', done: 'Done' };
/** An amount or a date as text, in the tenant's grammar, for a button label or a sentence. */
export const money = (props: TemplateProps, amount: number) => formatMoney(amount, tenantOf(props.locale))!.text;
export const date = (props: TemplateProps, iso: string) => formatDate(iso, tenantOf(props.locale));

/** People and accounts the client has paid before. */
export const PAYEES = [
  { id: 'CA-0042-140551', name: 'Biashara Current', note: 'Your account', fee: 0 },
  { id: 'SA-0042-120014', name: 'Achieng Odhiambo', note: 'Tamarind Community Bank', fee: 30 },
  { id: 'SA-0017-093355', name: 'Otieno Hardware', note: 'Tamarind Community Bank, Kisumu West', fee: 30 },
];

/** Choosing the account to pay from, with what it can pay shown under the choice. */
export function PayFrom({ value, onChange, after }: { value: string; onChange: (id: string) => void; /** Shown as what is left: the amount about to leave. */ after?: number }) {
  const account = PAY_FROM.find((a) => a.id === value) ?? SAVINGS;
  return (
    <>
      <Selector label="Pay from" value={value} onChange={(v) => { if (v) onChange(v); }} options={PAY_FROM.map((a) => ({ value: a.id, label: `${a.name} · ${a.id}` }))} />
      <span className="kasturi-meta">Available <Money amount={account.available} />{after != null ? <> · after this payment <Money amount={account.available! - after} /></> : null}</span>
    </>
  );
}

/** An identifier: monospaced, left to right in every script. */
export const Id = ({ children }: { children: ReactNode }) => <span data-kasturi-id="" style={{ fontFamily: 'var(--kasturi-text-id-family)', fontSize: 'var(--kasturi-text-id-size)' }}>{children}</span>;

/** An amount with the word for what it is, at the end of a row. */
export const Figure = ({ amount, label }: { amount: number; label: string }) => (
  <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}><Money amount={amount} /><span className="kasturi-meta">{label}</span></span>
);

/** Facts about one payment or request, label beside value: what a review step restates and what a receipt records. */
export function Facts({ rows }: { rows: [label: string, value: ReactNode][] }) {
  return <MetadataList label={{ position: 'start', width: '42%' }}>{rows.map(([label, value]) => <MetadataListItem key={label} label={label}>{value}</MetadataListItem>)}</MetadataList>;
}

/** The last step of a flow: what happened, the amount, and the reference to quote if something is wrong. */
export function Receipt({ title, amount, note, rows, asOf = AS_OF }: { title: string; amount: number; note?: ReactNode; rows: [label: string, value: ReactNode][]; /** When it was recorded. */ asOf?: string }) {
  return (
    <Section>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--spacing-2)', paddingBlock: 'var(--spacing-3)', textAlign: 'center' }}>
        <Icon icon="success" color="success" size="lg" />
        <strong>{title}</strong>
        <Money amount={amount} variant="kpi" scale="none" />
        {note ? <span className="kasturi-meta">{note}</span> : null}
        <AsOfChip asOf={asOf} />
      </div>
      <Facts rows={rows} />
    </Section>
  );
}
