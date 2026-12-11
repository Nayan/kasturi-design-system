/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Statement of account. Accounting › statement for a savings account: issuer and client block, opening + credits − debits = closing, dated transactions with running balance, print-ready. */
import { Icon } from '@astryxdesign/core/Icon';
import { AppShell, Button, LedgerTable, Money } from '../../src/components/index.ts';
import type { LedgerColumn } from '../../src/components/index.ts';
import { TemplatePage, shellBase } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';

export function StatementOfAccount(props: TemplateProps) {
  const rows = ([
    ['2026-09-27', 'TXN-2609270410', 'Cash withdrawal, till 2', -12000, 64896.76],
    ['2026-09-30', 'TXN-2609300001', 'Interest posting, September', 298.4, 65195.16],
    ['2026-09-30', 'TXN-2609300002', 'Withholding tax on interest, 15%', -44.76, 65150.4],
    ['2026-10-01', 'TXN-2610010007', 'Monthly ledger fee', -50, 65100.4],
    ['2026-10-03', 'TXN-2610030091', 'Standing instruction to RD-0042-003071', -5000, 60100.4],
    ['2026-10-05', 'TXN-2610050118', 'Cheque deposit, Equity Bank (in clearing)', 2500, 62600.4],
    ['2026-10-06', 'TXN-2610060233', 'Mobile money deposit', 3200, 65800.4],
    ['2026-10-07', 'TXN-2610070418', 'Cash deposit, till 1', 18450, 84250.4],
  ] as const).map(([valueDate, ref, narration, amt, balance], i) => ({ id: 's' + i, valueDate, ref, narration, debit: amt < 0 ? -amt : null, credit: amt > 0 ? amt : null, amount: amt, balance }));
  const shell = shellBase(props, {
    user: { name: 'Grace Wambui', role: 'Branch operations manager' }, notifications: 3, panelState: 'closed', density: 'dense', portal: 'accounting', nav: 'statements', crumbs: ['Accounting', 'Statements', 'Wanjiru Kamau'], title: 'Statement of account', titleId: 'SA-0042-118736', meta: ['Wanjiru Kamau', 'Jamii Savings', '8 transactions'] });
  const summary = [{ k: 'Opening balance', v: 76896.76, sign: 'auto' }, { k: 'Credits', v: 24448.4, sign: 'always' }, { k: 'Debits', v: -17094.76, sign: 'auto' }, { k: 'Closing balance', v: 84250.4, sign: 'auto' }] as const;
  const cols: LedgerColumn[] = [{ key: 'valueDate', header: 'Date', type: 'date' }, { key: 'ref', header: 'Reference', type: 'id' }, { key: 'narration', header: 'Description', list: 'title' }, { key: 'debit', header: 'Debit', type: 'money', list: 'hidden' }, { key: 'credit', header: 'Credit', type: 'money', list: 'hidden' },
    // On a phone the row leads with one signed amount in place of the two columns.
    { key: 'amount', header: 'Amount', type: 'money', signDisplay: 'always', list: 'amount', table: 'hidden' }, { key: 'balance', header: 'Balance', type: 'money' }];
  return (
    <TemplatePage {...props} url="tamarind.mifos.cloud/accounting/statements/SA-0042-118736">
      <AppShell {...shell} actions={(
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button label="27 Sept – 07 Oct 2026" icon={<Icon icon="calendar" />} />
            <Button label="PDF" icon={<Icon icon="kasturi:download" />} />
            <Button label="Print" variant="primary" icon={<Icon icon="kasturi:printer" />} />
          </div>
        )}>
        <div style={{ maxWidth: '960px', display: 'flex', flexDirection: 'column', background: 'var(--color-background-surface)', border: '1px solid var(--color-border)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '20px', padding: '24px 28px', borderBottom: '1px solid var(--color-border)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontWeight: 600, fontSize: 'var(--text-heading-3-size)' }}>Tamarind Community Bank</span>
              <span style={{ fontSize: 'var(--text-supporting-size)', color: 'var(--color-text-secondary)' }}>Kisumu Central branch · KSM-014</span>
              <span style={{ fontSize: 'var(--text-supporting-size)', color: 'var(--color-text-secondary)' }}>Oginga Odinga Street, Kisumu</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', textAlign: 'end' }}>
              <span className="kasturi-overline">Statement of account</span>
              <span style={{ fontWeight: 600 }}>Wanjiru Kamau</span>
              <span style={{ fontFamily: 'var(--font-family-code)', fontSize: '13px', direction: 'ltr', unicodeBidi: 'isolate' }}>SA-0042-118736</span>
              <span style={{ fontSize: 'var(--text-supporting-size)', color: 'var(--color-text-secondary)' }}>Jamii Savings · 27 Sept – 07 Oct 2026</span>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '1px', background: 'var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
            {summary.map((s, i) => (
              <div key={i} style={{ background: 'var(--color-background-surface)', padding: '14px 28px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <span className="kasturi-overline">{s.k}</span>
                <span style={{ fontSize: 'var(--text-large-size)', lineHeight: 'var(--text-large-leading)' }}>
                  <Money amount={s.v} signDisplay={s.sign} />
                </span>
              </div>
            ))}
          </div>
          <LedgerTable columns={cols} rows={rows} isSelectable={false} isStriped caption="Statement transactions" />
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px', padding: '14px 28px', borderTop: '1px solid var(--color-border)', fontSize: 'var(--text-supporting-size)', color: 'var(--color-text-secondary)' }}>
            <span>Opening + credits − debits = closing. The cheque of 05 Oct is in clearing and not yet available.</span>
            <span>Generated 07 Oct 2026 18:42 EAT · page 1 of 1</span>
          </div>
        </div>
      </AppShell>
    </TemplatePage>
  );
}
