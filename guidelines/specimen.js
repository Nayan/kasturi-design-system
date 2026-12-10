/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Specimen data — one fictional institution, consistent across every preview. Figures foot across screens.
 * Tamarind Community Bank · a multi-country Mifos X deployment, one tenant per country.
 * Default proof tenant: Kenya (en-KE · KES · Africa/Nairobi), branch Kisumu Central (KSM-014).
 * Sets the page tenant on <html> so components resolve currency/locale/zone without props. */
(function () {
  const TENANTS = [
    { id: 'ke', country: 'Kenya', locale: 'en-KE', currency: 'KES', timeZone: 'Africa/Nairobi', branch: 'Kisumu Central', client: 'Wanjiru Kamau' },
    { id: 'us', country: 'United States', locale: 'en-US', currency: 'USD', timeZone: 'America/Chicago', branch: 'South Side', client: 'Maria Delgado' },
    { id: 'in', country: 'India', locale: 'en-IN', currency: 'INR', timeZone: 'Asia/Kolkata', branch: 'Pune Camp', client: 'Meera Krishnan' },
    { id: 'sn', country: 'Senegal', locale: 'fr-SN', currency: 'XOF', timeZone: 'Africa/Dakar', branch: 'Dakar Plateau', client: 'Aminata Diop' },
    { id: 'sw', country: 'Kenya · Kiswahili', locale: 'sw-KE', currency: 'KES', timeZone: 'Africa/Nairobi', branch: 'Mombasa Old Town', client: 'Fatuma Hassan' },
    { id: 'mx', country: 'Mexico', locale: 'es-MX', currency: 'MXN', timeZone: 'America/Mexico_City', branch: 'Oaxaca Centro', client: 'Guadalupe Ramírez' },
    { id: 'ae', country: 'United Arab Emirates', locale: 'ar-AE', currency: 'AED', timeZone: 'Asia/Dubai', branch: 'Deira', client: 'مريم الحمادي' },
    { id: 'id', country: 'Indonesia', locale: 'id-ID', currency: 'IDR', timeZone: 'Asia/Jakarta', branch: 'Yogyakarta', client: 'Siti Rahayu', precision: 0 },
    { id: 'ph', country: 'Philippines', locale: 'fil-PH', currency: 'PHP', timeZone: 'Asia/Manila', branch: 'Cebu City', client: 'Maricel Santos' },
    { id: 'br', country: 'Brazil', locale: 'pt-BR', currency: 'BRL', timeZone: 'America/Sao_Paulo', branch: 'Recife', client: 'Ana Souza' },
  ];
  const T = TENANTS[0];
  const h = document.documentElement;
  if (!h.hasAttribute('data-kasturi-currency')) {
    h.setAttribute('lang', T.locale); h.setAttribute('dir', 'ltr');
    h.dataset.kasturiCurrency = T.currency; h.dataset.kasturiTimeZone = T.timeZone;
  }
  const ASOF = '2026-10-07T15:42:00Z';          // 07 Oct 2026 18:42 EAT
  const ASOF_STALE = '2026-10-07T06:15:00Z';    // 07 Oct 2026 09:15 EAT
  const BUSINESS_DATE = '2026-10-07';
  const BUSINESS_DATE_PREV = '2026-10-06';
  const st = (tone, label) => ({ family: 'status', tone, label });
  const ledger = [
    { id: 'r1', valueDate: '2026-10-07', ref: 'TXN-2610070418', party: 'Wanjiru Kamau', account: 'SA-0042-118736', product: 'Savings', narration: 'Cash deposit, till 3', status: st('success', 'Posted'), amount: 18450.00, posted: true },
    { id: 'r2', valueDate: '2026-10-07', ref: 'TXN-2610070422', party: 'Otieno Hardware Ltd', account: 'CA-0042-120914', product: 'Current', narration: 'Cheque deposit', status: st('success', 'Posted'), amount: 42780.50, posted: true },
    { id: 'r3', valueDate: '2026-10-07', ref: 'TXN-2610070431', party: 'Achieng Odhiambo', account: 'LN-0042-131002', product: 'Loan', narration: 'Disbursement, tranche 1', status: st('success', 'Posted'), amount: -350000.00, posted: true },
    { id: 'r4', valueDate: '2026-10-06', ref: 'TXN-2610060377', party: 'Achieng Odhiambo', account: 'LN-0042-131002', product: 'Loan', narration: 'Processing fee incl. excise duty', status: st('success', 'Posted'), amount: 5900.00, posted: true },
    { id: 'r5', valueDate: '2026-10-06', ref: 'TXN-2610060389', party: 'Kiprono Langat', account: 'SA-0042-097551', product: 'Savings', narration: 'Ledger fee', status: st('neutral', 'Reversed'), amount: -590.00, state: 'reversed', stateReason: 'Reversed by TXN-2610060395', selectionDisabledReason: 'Reversed entries cannot be selected' },
    { id: 'r6', valueDate: '2026-10-06', ref: 'TXN-2610060402', party: 'Mwangi Njoroge', account: 'LN-0042-104288', product: 'Loan', narration: 'Instalment 22 of 48, mobile money', status: st('warning', 'Pending clearing'), amount: 12315.75 },
    { id: 'r7', valueDate: '2026-10-05', ref: 'TXN-2610050290', party: 'Fatuma Hassan', account: 'SA-0042-088410', product: 'Savings', narration: 'Withdrawal to mobile wallet', status: st('error', 'Failed'), amount: -2104.25, state: 'flagged', stateReason: 'Wallet name does not match account' },
    { id: 'r8', valueDate: '2026-10-05', ref: 'TXN-2610050301', party: 'Kilimo Farmers Cooperative', account: 'LN-0042-076193', product: 'Loan', narration: 'Part-payment', status: st('success', 'Posted'), amount: 27640.00, posted: true, state: 'overdue', stateReason: 'Loan 47 days past due' },
  ];
  const sum = (a) => Math.round(a.reduce((s, r) => s + r.amount * 100, 0)) / 100;
  const posted = ledger.filter((r) => r.posted);
  const credits = sum(posted.filter((r) => r.amount > 0));
  const debits = sum(posted.filter((r) => r.amount < 0));
  const net = Math.round((credits + debits) * 100) / 100;
  window.KASTURI = {
    institution: 'Tamarind Community Bank', branch: T.branch, branchCode: 'KSM-014', tenant: T, TENANTS,
    ASOF, ASOF_STALE, BUSINESS_DATE, BUSINESS_DATE_PREV,
    loanBook: 372741856.40, loanBookUSD: 4471302.18, loanBookDelta: 12450000.00,
    depositBook: 518204377.15, depositBookDelta: 8312406.90,
    collectionsToday: 61230.50, collectionsTodayUSD: 734.62,
    snapshot: 'SNAP-20261007-1842',
    ledger,
    ledgerColumns: [
      { key: 'valueDate', header: 'Value date', type: 'date' },
      { key: 'ref', header: 'Reference', type: 'id' },
      { key: 'party', header: 'Client', secondaryKey: 'account' },
      { key: 'product', header: 'Product' },
      { key: 'narration', header: 'Narration' },
      { key: 'status', header: 'Status', type: 'status' },
      { key: 'amount', header: 'Amount', type: 'money' },
    ],
    totals: [{ label: 'Credits posted', amount: credits }, { label: 'Debits posted', amount: debits }, { label: 'Net', amount: net }],
    totalsNote: 'Posted only · excludes 1 pending, 1 failed, 1 reversed',
  };
})();
