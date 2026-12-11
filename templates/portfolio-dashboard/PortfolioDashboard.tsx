/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Portfolio dashboard. Lending › portfolio: KPI strip, ageing by outstanding, portfolio at risk by product, watch list. No right panel — shown only when there is context. */
import { Icon } from '@astryxdesign/core/Icon';
import { AgeingIndicator, AppShell, Button, KpiTile, LedgerTable, Section } from '../../src/components/index.ts';
import type { AgeingBucket, KpiTileProps, LedgerColumn, LedgerRow, LedgerTotal, SectionAction, StatusChipProps } from '../../src/components/index.ts';
import { TemplatePage, shellBase } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';

export function PortfolioDashboard(props: TemplateProps) {
  const at = '2026-10-07T15:42:00Z';
  const s = { background: 'var(--color-background-surface)' };
  const age = (tone: StatusChipProps['tone'], d: number): StatusChipProps => ({ family: 'ageing', tone, label: d + ' days' });
  const shell = shellBase(props, {
    user: { name: 'Grace Wambui', role: 'Branch operations manager' }, notifications: 3, portal: 'lending', nav: 'portfolio', crumbs: ['Lending', 'Portfolio'], title: 'Kisumu Central loan book', meta: ['26,627 active loans', '9 loan officers', '7 products'] });
  const kpis: KpiTileProps[] = [
    { variant: 'flush', style: s, label: 'Gross loan book', amount: 372741856.4, delta: 12450000, deltaBasis: 'vs 30 Sept 2026', provenance: { source: 'Loan ledger', record: 'GL-1101 + GL-1102', formula: 'Σ principal outstanding, active loans', computedAt: at } },
    { variant: 'flush', style: s, label: 'Repayment rate, month to date', amount: 96.2, unit: '%', delta: -0.8, deltaBasis: 'vs September MTD' },
    { variant: 'flush', style: s, label: 'Portfolio at risk 30+', amount: 6.4, unit: '%', delta: 0.3, deltaBasis: 'vs 30 Sept 2026', polarity: 'down-good' },
    { variant: 'flush', style: s, label: 'Disbursed, month to date', amount: 18240000, delta: 2310000, deltaBasis: 'vs September MTD' },
  ];
  const buckets: AgeingBucket[] = [{ amount: 314820400, count: 23011 }, { amount: 33963110, count: 2104 }, { amount: 10922300, count: 812 }, { amount: 5410840, count: 389 }, { amount: 7625206.4, count: 311 }];
  const parCols: LedgerColumn[] = [{ key: 'product', header: 'Product' }, { key: 'loans', header: 'Loans', type: 'number' }, { key: 'par', header: 'PAR 30+', type: 'rate' }, { key: 'atRisk', header: 'At risk', type: 'money' }];
  const parRows: LedgerRow[] = [
    { id: 'p1', product: 'Biashara business loan', loans: 6102, par: 8.1, atRisk: 11840200 },
    { id: 'p2', product: 'Kilimo agri loan', loans: 4488, par: 9.6, atRisk: 7311050 },
    { id: 'p3', product: 'Wanawake group loan', loans: 9214, par: 3.2, atRisk: 2904118 },
    { id: 'p4', product: 'School fees loan', loans: 3870, par: 4.4, atRisk: 1622440 },
    { id: 'p5', product: 'Salary advance', loans: 2953, par: 2.1, atRisk: 280538.4 },
  ];
  const watchActions: SectionAction[] = [{ label: 'Open collections queue', icon: <Icon icon="kasturi:arrow-right" /> }];
  const columns: LedgerColumn[] = [{ key: 'name', header: 'Client', secondaryKey: 'product' }, { key: 'loan', header: 'Loan account', type: 'id' }, { key: 'bucket', header: 'Days past due', type: 'status' }, { key: 'principal', header: 'Principal', type: 'money' }, { key: 'overdue', header: 'Overdue', type: 'money' }];
  const rows: LedgerRow[] = [
    { id: 'w1', name: 'Kilimo Farmers Cooperative', product: 'Kilimo agri loan', loan: 'LN-0042-076193', bucket: age(5, 132), principal: 3840000, overdue: 412600, state: 'overdue', stateReason: 'Non-performing' },
    { id: 'w2', name: 'Otieno Hardware Ltd', product: 'Biashara business loan', loan: 'LN-0042-069904', bucket: age(4, 71), principal: 1225000, overdue: 96300 },
    { id: 'w3', name: 'Mama Pima Dairy', product: 'Kilimo agri loan', loan: 'LN-0042-080362', bucket: age(5, 97), principal: 845000, overdue: 118900, state: 'overdue', stateReason: 'Non-performing' },
    { id: 'w4', name: 'Brian Ouma', product: 'School fees loan', loan: 'LN-0042-091140', bucket: age(4, 66), principal: 214800, overdue: 22140 },
    { id: 'w5', name: 'Lucy Adhiambo', product: 'Wanawake group loan', loan: 'LN-0042-095718', bucket: age(4, 63), principal: 156000, overdue: 9860 },
  ];
  const totals: LedgerTotal[] = [{ label: 'Principal', amount: 6280800 }, { label: 'Overdue', amount: 659800 }];
  return (
    <TemplatePage {...props} url="tamarind.mifos.cloud/lending/portfolio">
      <AppShell {...shell} actions={(
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Button label="As of 07 Oct 2026" icon={<Icon icon="calendar" />} />
            <Button label="Export" icon={<Icon icon="kasturi:download" />} />
          </div>
        )}>
        <Section title="Book" asOf="2026-10-07T15:42:00Z" padding={0}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', overflow: 'hidden' }}>
            {kpis.map((k, i) => (
              <KpiTile key={i} {...k} />
            ))}
          </div>
        </Section>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: '16px', alignItems: 'start' }}>
          <Section title="Ageing by outstanding" description="Days past due, tenant buckets">
            <AgeingIndicator buckets={buckets} />
          </Section>
          <Section title="Portfolio at risk by product" description="Outstanding with any instalment 30+ days late" padding={0}>
            <LedgerTable columns={parCols} rows={parRows} isSelectable={false} caption="Portfolio at risk" />
          </Section>
        </div>
        <Section title="Watch list" description="Largest loans 61+ days past due" count="5 of 1,313" padding={0} actions={watchActions}>
          <LedgerTable
            columns={columns}
            rows={rows}
            totals={totals}
            totalsNote="Top 5 by principal · excludes written-off loans"
            caption="Watch list"
            density={props.density}
          />
        </Section>
      </AppShell>
    </TemplatePage>
  );
}
