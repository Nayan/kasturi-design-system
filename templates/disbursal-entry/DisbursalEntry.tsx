/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Disbursal entry. Lending › disburse a loan tranche: amount with limit check and read-back, value date, payment method, confirm step that restates amount, payee and date, maker-checker submit. */
import { Fragment, useState } from 'react';
import { Icon } from '@astryxdesign/core/Icon';
import { Selector } from '@astryxdesign/core/Selector';
import { AppShell, Button, Money, MoneyInput, Section, StatusChip } from '../../src/components/index.ts';
import { TemplatePage, shellBase } from '../shared.tsx';
import type { TemplateProps } from '../shared.tsx';

export function DisbursalEntry(props: TemplateProps) {
  const [amount, setAmount] = useState<number | null>(150000);
  const [step, setStep] = useState<'entry' | 'confirm' | 'done'>('entry');
  const [method, setMethod] = useState('mobile');
  const a = amount ?? NaN;
  const bad = Number.isNaN(a) || a <= 0 || a > 150000;
  const idx = ['entry', 'confirm', 'done'].indexOf(step);
  const fee = Math.round(a * 0.01 * 1.18 * 100) / 100;
  const payee = ({ mobile: 'Mobile wallet +254 7•• ••• 412', bank: 'Equity Bank ••4471', savings: 'SA-0042-118736' } as Record<string, string>)[method];
  const shell = shellBase(props, {
    user: { name: 'James Mutua', role: 'Loan officer' }, notifications: 3, panelState: 'closed', portal: 'lending', nav: 'disbursals', crumbs: ['Lending', 'Disbursals', 'Achieng Odhiambo'], title: 'Disburse tranche 2', titleId: 'LN-0042-131002', status: { tone: 'info', label: 'Approved · partly disbursed' }, meta: ['Achieng Odhiambo', 'Biashara business loan', <>Tranche 1 of <Money amount={350000} /> paid 07 Oct 2026</>] });
  const stepTitle = ['Amount and payee', 'Check and send', 'Sent for approval'][idx];
  const stepDesc = ['Disbursal posts only after a checker approves', 'Read every figure before you send', 'A checker must approve before money moves'][idx];
  const steps = ['Amount', 'Confirm', 'Approval'].map((label, i) => ({ n: i + 1, label, on: i <= idx, off: i > idx }));
  const isEntry = idx === 0;
  const isConfirm = idx === 1;
  const isDone = idx === 2;
  const valueDate = '07 Oct 2026';
  const toConfirm = () => !bad && setStep('confirm');
  const toEntry = () => setStep('entry');
  const submit = () => setStep('done');
  const confirmRows = [{ k: 'Amount to payee', v: bad ? null : Math.round((a - fee) * 100) / 100 }, { k: 'Processing fee incl. excise duty', v: bad ? null : fee }, { k: 'Principal outstanding after', v: bad ? null : 350000 + a }, { k: 'Undisbursed after', v: bad ? null : 150000 - a }];
  const limits = [{ k: 'Approved', v: 500000 }, { k: 'Disbursed', v: 350000 }, { k: 'Undisbursed', v: 150000 }, { k: 'Your approval limit', v: 200000 }];
  const checks = ['Identity verified 04 Oct 2026', 'Affordability check passed', 'Guarantor signed', 'Savings hold in place'];
  return (
    <TemplatePage {...props} url="tamarind.mifos.cloud/lending/disbursals/LN-0042-131002">
      <AppShell {...shell}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,460px),1fr))', gap: '16px', alignItems: 'start', maxWidth: '1080px' }}>
          <Section title={stepTitle} description={stepDesc}>
            <ol
              aria-label="Steps"
              style={{ margin: '0 0 4px', padding: 0, listStyle: 'none', display: 'flex', gap: '6px', fontSize: 'var(--text-supporting-size)' }}
            >
              {steps.map((s, i) => (
                <li key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {s.on ? (
                    <>
                      <span style={{ height: '3px', background: 'var(--color-accent)' }} />
                      <span style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{s.n} · {s.label}</span>
                    </>
                  ) : null}
                  {s.off ? (
                    <>
                      <span style={{ height: '3px', background: 'var(--color-border)' }} />
                      <span style={{ color: 'var(--color-text-secondary)' }}>{s.n} · {s.label}</span>
                    </>
                  ) : null}
                </li>
              ))}
            </ol>
            {isEntry ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <MoneyInput label="Amount to disburse" value={amount} onChange={setAmount} max={150000} maxLabel="undisbursed approval" isRequired />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <span style={{ fontWeight: 500 }}>Value date</span>
                    <span style={{ height: 'var(--kasturi-control-size)', display: 'flex', alignItems: 'center', fontVariantNumeric: 'tabular-nums' }}>{valueDate} <span style={{ color: 'var(--color-text-secondary)', marginInlineStart: '6px' }}>· today</span></span>
                  </div>
                  <Selector
                    label="Payment method"
                    value={method}
                    onChange={(v) => { if (v) setMethod(v); }}
                    options={[{ value: 'mobile', label: 'Mobile money wallet' }, { value: 'bank', label: 'Bank transfer' }, { value: 'savings', label: 'To savings account' }]}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <span style={{ fontWeight: 500 }}>Payee</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', border: '1px solid var(--color-border)', background: 'var(--color-background-muted)' }}>
                    <span style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                      <span style={{ fontWeight: 500 }}>Achieng Odhiambo</span>
                      <span style={{ fontSize: 'var(--text-supporting-size)', color: 'var(--color-text-secondary)' }}>{payee}</span>
                    </span>
                    <StatusChip tone="success" label="Name matches" size="sm" />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '4px', borderTop: '1px solid var(--color-border)' }}>
                  <Button label="Cancel" variant="ghost" />
                  <Button
                    label="Review"
                    variant="primary"
                    endContent={<Icon icon="kasturi:arrow-right" />}
                    isDisabled={bad}
                    disabledReason="Enter an amount within the undisbursed approval"
                    onClick={toConfirm}
                  />
                </div>
              </div>
            ) : null}
            {isConfirm ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '16px', background: 'var(--color-background-muted)' }}>
                  <span className="kasturi-overline">You are disbursing</span>
                  <Money variant="kpi" scale="none" amount={amount} />
                  <span style={{ color: 'var(--color-text-secondary)' }}>to Achieng Odhiambo · {payee} · value date {valueDate}</span>
                </div>
                <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto' }}>
                  {confirmRows.map((r, i) => (
                    <Fragment key={i}>
                      <dt style={{ padding: '8px 0', borderTop: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>{r.k}</dt>
                      <dd style={{ margin: 0, padding: '8px 0', borderTop: '1px solid var(--color-border)', textAlign: 'end' }}>
                        <Money amount={r.v} />
                      </dd>
                    </Fragment>
                  ))}
                </dl>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '4px', borderTop: '1px solid var(--color-border)' }}>
                  <Button label="Edit" variant="ghost" icon={<Icon icon="kasturi:arrow-left" />} onClick={toEntry} />
                  <Button label="Send for approval" variant="primary" onClick={submit} />
                </div>
              </div>
            ) : null}
            {isDone ? (
              <div role="status" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '4px 0' }}>
                <StatusChip tone="info" label="Waiting for checker" />
                <span>Disbursal request <span style={{ fontFamily: 'var(--font-family-code)', direction: 'ltr', unicodeBidi: 'isolate' }}>DSB-26-10-0219</span> sent to Grace Wambui for approval. Nothing has been paid yet.</span>
                <div>
                  <Button label="Start another" icon={<Icon icon="kasturi:arrow-left" />} onClick={toEntry} />
                </div>
              </div>
            ) : null}
          </Section>
          <Section title="Approval" asOf="2026-10-07T15:42:00Z" padding={0}>
            <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto' }}>
              {limits.map((d, i) => (
                <Fragment key={i}>
                  <dt style={{ padding: '10px 16px', borderTop: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>{d.k}</dt>
                  <dd style={{ margin: 0, padding: '10px 16px', borderTop: '1px solid var(--color-border)', textAlign: 'end' }}>
                    <Money amount={d.v} />
                  </dd>
                </Fragment>
              ))}
            </dl>
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {checks.map((c, i) => (
                <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Icon icon="success" size="sm" color="success" />{c}</span>
              ))}
            </div>
          </Section>
        </div>
      </AppShell>
    </TemplatePage>
  );
}
