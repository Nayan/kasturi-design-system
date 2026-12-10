/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Specimen data for the showcase: Tamarind Community Bank, branch Kisumu Central, as of 07 Oct 2026 18:42 EAT.
 * Amounts are plain numbers in the tenant's currency; the components format them for whichever tenant the top bar picks. */
import type { LedgerColumn, LedgerRow, LedgerTotal, StatusChipProps } from '../src/components/index.ts';

export const AS_OF = '2026-10-07T15:42:00Z';
export const AS_OF_STALE = '2026-10-07T06:15:00Z';
export const BUSINESS_DATE = '2026-10-07';

const st = (tone: StatusChipProps['tone'], label: string): StatusChipProps => ({ family: 'status', tone, label });

export const LEDGER_ROWS: LedgerRow[] = [
  { id: 'r1', valueDate: '2026-10-07', ref: 'TXN-2610070418', party: 'Wanjiru Kamau', account: 'SA-0042-118736', narration: 'Cash deposit, till 3', status: st('success', 'Posted'), amount: 18450, posted: true },
  { id: 'r2', valueDate: '2026-10-07', ref: 'TXN-2610070422', party: 'Otieno Hardware Ltd', account: 'CA-0042-120914', narration: 'Cheque deposit', status: st('success', 'Posted'), amount: 42780.5, posted: true },
  { id: 'r3', valueDate: '2026-10-07', ref: 'TXN-2610070431', party: 'Achieng Odhiambo', account: 'LN-0042-131002', narration: 'Disbursement, tranche 1', status: st('success', 'Posted'), amount: -350000, posted: true },
  { id: 'r4', valueDate: '2026-10-06', ref: 'TXN-2610060389', party: 'Kiprono Langat', account: 'SA-0042-097551', narration: 'Ledger fee', status: st('neutral', 'Reversed'), amount: -590, state: 'reversed', stateReason: 'Reversed by TXN-2610060395', selectionDisabledReason: 'Reversed entries cannot be selected' },
  { id: 'r5', valueDate: '2026-10-06', ref: 'TXN-2610060402', party: 'Mwangi Njoroge', account: 'LN-0042-104288', narration: 'Instalment 22 of 48, mobile money', status: st('warning', 'Pending clearing'), amount: 12315.75 },
  { id: 'r6', valueDate: '2026-10-05', ref: 'TXN-2610050290', party: 'Fatuma Hassan', account: 'SA-0042-088410', narration: 'Withdrawal to mobile wallet', status: st('error', 'Failed'), amount: -2104.25, state: 'flagged', stateReason: 'Wallet name does not match account' },
];
export const LEDGER_COLUMNS: LedgerColumn[] = [
  { key: 'valueDate', header: 'Value date', type: 'date' },
  { key: 'ref', header: 'Reference', type: 'id' },
  { key: 'party', header: 'Client', secondaryKey: 'account' },
  { key: 'narration', header: 'Narration' },
  { key: 'status', header: 'Status', type: 'status' },
  { key: 'amount', header: 'Amount', type: 'money' },
];
// Totals are computed from the rows, in minor units, so the band always foots.
const posted = LEDGER_ROWS.filter((r) => r.posted);
const sum = (rows: LedgerRow[]) => rows.reduce((s, r) => s + Math.round((r.amount as number) * 100), 0) / 100;
const credits = sum(posted.filter((r) => (r.amount as number) > 0));
const debits = sum(posted.filter((r) => (r.amount as number) < 0));
export const LEDGER_TOTALS: LedgerTotal[] = [{ label: 'Credits posted', amount: credits }, { label: 'Debits posted', amount: debits }, { label: 'Net', amount: Math.round((credits + debits) * 100) / 100 }];

/** Loan accounts for the table examples. */
export interface Loan extends Record<string, unknown> { id: string; client: string; product: string; officer: string; outstanding: number; rate: number; dpd: number; nextDue: string }
export const LOANS: Loan[] = [
  { id: 'LN-0042-131002', client: 'Achieng Odhiambo', product: 'Business loan', officer: 'J. Wekesa', outstanding: 350000, rate: 14.5, dpd: 0, nextDue: '2026-11-07' },
  { id: 'LN-0042-104288', client: 'Mwangi Njoroge', product: 'Salary loan', officer: 'J. Wekesa', outstanding: 286410.75, rate: 13, dpd: 0, nextDue: '2026-10-28' },
  { id: 'LN-0042-076193', client: 'Kilimo Farmers Cooperative', product: 'Agri seasonal', officer: 'P. Atieno', outstanding: 1284300, rate: 12.5, dpd: 47, nextDue: '2026-08-21' },
  { id: 'LN-0042-118820', client: 'Wanjiru Kamau', product: 'Business loan', officer: 'P. Atieno', outstanding: 92150, rate: 14.5, dpd: 12, nextDue: '2026-09-25' },
  { id: 'LN-0042-099417', client: 'Otieno Hardware Ltd', product: 'Asset finance', officer: 'S. Kiptoo', outstanding: 2405800.5, rate: 11.75, dpd: 0, nextDue: '2026-10-15' },
  { id: 'LN-0042-087733', client: 'Fatuma Hassan', product: 'Group loan', officer: 'S. Kiptoo', outstanding: 41200, rate: 16, dpd: 68, nextDue: '2026-07-31' },
  { id: 'LN-0042-125064', client: 'Kiprono Langat', product: 'Salary loan', officer: 'J. Wekesa', outstanding: 157900, rate: 13, dpd: 3, nextDue: '2026-10-04' },
  { id: 'LN-0042-110951', client: 'Nafula Barasa', product: 'Group loan', officer: 'P. Atieno', outstanding: 28750, rate: 16, dpd: 95, nextDue: '2026-07-04' },
  { id: 'LN-0042-132210', client: 'Mutua Kilonzo', product: 'Agri seasonal', officer: 'S. Kiptoo', outstanding: 640000, rate: 12.5, dpd: 0, nextDue: '2026-12-01' },
  { id: 'LN-0042-093358', client: 'Zawadi Chebet', product: 'Business loan', officer: 'J. Wekesa', outstanding: 73480.25, rate: 14.5, dpd: 31, nextDue: '2026-09-06' },
  { id: 'LN-0042-128876', client: 'Baraka Omondi', product: 'Asset finance', officer: 'P. Atieno', outstanding: 912600, rate: 11.75, dpd: 0, nextDue: '2026-10-20' },
  { id: 'LN-0042-101645', client: 'Amina Yusuf', product: 'Salary loan', officer: 'S. Kiptoo', outstanding: 54300, rate: 13, dpd: 0, nextDue: '2026-10-28' },
];
export const PRODUCTS = [...new Set(LOANS.map((l) => l.product))];
