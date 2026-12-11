/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from 'react';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from '@astryxdesign/core/Table';
import { Tooltip } from '@astryxdesign/core/Tooltip';
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden';
import { formatDate, formatNumber, formatRate } from '../format/index.ts';
import type { MoneyOptions } from '../format/index.ts';
import { AsOfChip } from './AsOfChip.tsx';
import type { AsOfChipProps } from './AsOfChip.tsx';
import { Button } from './Button.tsx';
import { Money } from './Money.tsx';
import { StatusChip } from './StatusChip.tsx';
import type { StatusChipProps } from './StatusChip.tsx';
import { useTenant } from './TenantProvider.tsx';
import { PHONE_WIDTH, useWidth } from './useWidth.ts';

/* The ledger: Astryx Table (composed from its row and cell parts) with Astryx CheckboxInput, EmptyState, Skeleton and IconButton.
 * Kasturi's part, all from the canon: money, number and rate columns end-aligned in the tenant's grammar; totals in a band above
 * the table, never a footer row; a sticky opaque header; a row-state column; j / k / space / enter; Comfortable and Dense; print mode.
 * The list layout is the same ledger for a phone-width column: one stacked row per entry, nothing to scroll sideways, and a row's
 * state said in words, because a finger cannot hover. The ledger measures itself and stacks by itself when it is narrower than 640px. */

export interface LedgerColumn {
  key: string;
  header: ReactNode;
  /** text (default) · money · number · rate · date · id (copyable identifier) · status (the cell value is StatusChip props). */
  type?: 'text' | 'money' | 'number' | 'rate' | 'date' | 'id' | 'status';
  width?: number | string;
  /** Longer text is cut with an ellipsis. */
  maxWidth?: number | string;
  /** money: accounting style, Dr / Cr instead of a sign. */
  drcr?: boolean;
  signDisplay?: MoneyOptions['signDisplay'];
  precision?: number;
  /** rate: the basis word, "p.a.". */
  basis?: string | null;
  /** text: a second, smaller line read from this key. */
  secondaryKey?: string;
  render?: (value: unknown, row: LedgerRow) => ReactNode;
  /** layout="list": which part of the stacked row this column is. Left out: the first text column is the title, the first money
   * column the amount, and the others are details under the title. */
  list?: 'title' | 'amount' | 'hidden';
  /** hidden: the column exists only in the stacked row. A statement has Debit and Credit columns on a desk and one signed amount on a phone. */
  table?: 'hidden';
}

export interface LedgerRow {
  id: string;
  /** flagged · reversed (money struck through) · overdue. Shown as an icon in the row-state column. */
  state?: 'flagged' | 'reversed' | 'overdue';
  stateReason?: string;
  /** Why this row cannot be selected. Its checkbox is disabled and says so. */
  selectionDisabledReason?: string;
  /** A row in another currency than the tenant's. */
  currency?: string;
  /** What the row's checkbox is called: "Select …". */
  ariaLabel?: string;
  [key: string]: unknown;
}

export interface LedgerTotal { label: string; amount: number | null | undefined; currency?: string; drcr?: boolean }
export interface LedgerMessage { title?: string; body?: string; actionLabel?: string; onAction?: () => void }

export interface LedgerTableProps {
  columns: LedgerColumn[];
  rows: LedgerRow[];
  currency?: string;
  locale?: string;
  timeZone?: string;
  /** Leave out to follow the page's density. */
  density?: 'comfortable' | 'dense';
  /** auto (default): a table, and a list when the ledger itself is narrower than 640px · table · list: one stacked row per entry.
   * Print mode is always a table. */
  layout?: 'auto' | 'table' | 'list';
  /** The band above the table. Totals must foot; if rounding breaks the sum, say so in roundingLine. */
  totals?: LedgerTotal[];
  totalsNote?: ReactNode;
  roundingLine?: ReactNode;
  asOf?: AsOfChipProps;
  isSelectable?: boolean;
  /** Controlled selection: row ids. */
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Enter on the active row, or a click on any row. */
  onOpenRow?: (row: LedgerRow) => void;
  isLoading?: boolean;
  loadingRows?: number;
  error?: LedgerMessage;
  empty?: LedgerMessage;
  /** Print mode: no selection column, no sticky header, no height limit, striped. */
  isPrint?: boolean;
  /** Defaults to on in print mode, off on screen. */
  isStriped?: boolean;
  /** The table's accessible name. */
  caption?: string;
  /** The body scrolls under the header past this height. */
  maxHeight?: number | string;
  initialActiveIndex?: number;
  className?: string;
  style?: CSSProperties;
}

const numeric = (c: LedgerColumn) => c.type === 'money' || c.type === 'number' || c.type === 'rate';
const STATE = {
  flagged: { icon: 'kasturi:flag', color: 'error', label: 'Flagged' },
  reversed: { icon: 'kasturi:undo-2', color: 'secondary', label: 'Reversed' },
  overdue: { icon: 'clock', color: 'warning', label: 'Overdue' },
} as const;
const dash = <span className="kasturi-meta">—</span>;

/** How the columns fall into a stacked row: the title and the lead amount on the first line; under them, the full width of the row,
 * the status chips and then the rest as details. */
function listRoles(columns: LedgerColumn[]) {
  const shown = columns.filter((c) => c.list !== 'hidden');
  const title = shown.find((c) => c.list === 'title') ?? shown.find((c) => (c.type ?? 'text') === 'text') ?? shown[0];
  const amount = shown.find((c) => c.list === 'amount') ?? shown.find((c) => c.type === 'money' && c !== title);
  const status = shown.filter((c) => c.type === 'status' && c !== title);
  return { title, amount, status, details: shown.filter((c) => c !== title && c !== amount && !status.includes(c)) };
}

function Identifier({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = (e: MouseEvent) => {
    e.stopPropagation();
    // "Copied" only once the clipboard has it: there is no clipboard on plain http, and a write can be refused.
    navigator.clipboard?.writeText(value).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1200); }, () => {});
  };
  return (
    <span className="kasturi-ledger-id">
      <span data-kasturi-id="">{value}</span>
      <IconButton variant="ghost" size="sm" label={copied ? `Copied ${value}` : `Copy ${value}`} tooltip={copied ? 'Copied' : 'Copy'} icon={<Icon icon={copied ? 'check' : 'copy'} size="xsm" />} onClick={copy} />
    </span>
  );
}

export function LedgerTable({
  columns, rows, currency, locale, timeZone, density, totals, totalsNote, roundingLine, asOf,
  layout = 'auto', isSelectable = true, selectedIds, defaultSelectedIds = [], onSelectionChange, onOpenRow, isLoading = false, loadingRows = 5, error, empty,
  isPrint = false, isStriped, caption, maxHeight, initialActiveIndex = -1, className, style,
}: LedgerTableProps) {
  const tenant = useTenant({ currency, locale, timeZone });
  const rootRef = useRef<HTMLDivElement>(null);
  const width = useWidth(rootRef, 1024);
  const isList = !isPrint && (layout === 'list' || (layout === 'auto' && width < PHONE_WIDTH));
  const [innerSel, setInnerSel] = useState(defaultSelectedIds);
  const sel = selectedIds ?? innerSel;
  const setSel = (next: string[]) => { if (!selectedIds) setInnerSel(next); onSelectionChange?.(next); };
  const [active, setActive] = useState(initialActiveIndex);
  const [focused, setFocused] = useState(initialActiveIndex >= 0);
  const selectableRows = rows.filter((r) => !r.selectionDisabledReason);
  const allOn = selectableRows.length > 0 && selectableRows.every((r) => sel.includes(r.id));
  const someOn = !allOn && selectableRows.some((r) => sel.includes(r.id));
  const showSelect = isSelectable && !isPrint;
  const tableCols = columns.filter((c) => c.table !== 'hidden');
  const colCount = tableCols.length + (showSelect ? 1 : 0) + 1;
  const toggle = (r: LedgerRow) => { if (!r.selectionDisabledReason) setSel(sel.includes(r.id) ? sel.filter((x) => x !== r.id) : [...sel, r.id]); };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    // Only when the body itself has focus: a key pressed on a checkbox or a copy button inside a row is that control's.
    if (e.target !== e.currentTarget || !rows.length) return;
    // The cursor is a mark on the row, not focus, so the browser will not scroll to it by itself.
    const move = (to: number) => { e.preventDefault(); setActive(to); (e.currentTarget as HTMLTableSectionElement).rows[to]?.scrollIntoView({ block: 'nearest' }); };
    if (e.key === 'j' || e.key === 'ArrowDown') move(Math.min(rows.length - 1, active + 1));
    else if (e.key === 'k' || e.key === 'ArrowUp') move(Math.max(0, active - 1));
    else if (e.key === ' ' && showSelect && active >= 0) { e.preventDefault(); toggle(rows[active]); }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); onOpenRow?.(rows[active]); }
  };

  // isDetail: the cell sits in a line of details under a list row's title, so it is inline and carries no control of its own.
  const renderCell = (c: LedgerColumn, r: LedgerRow, isDetail = false) => {
    const v = r[c.key];
    const reversed = r.state === 'reversed';
    if (c.type === 'money') return <Money variant={isDetail ? 'inline' : 'column'} amount={(v ?? null) as number | null} currency={r.currency || tenant.currency} locale={tenant.locale} drcr={c.drcr} signDisplay={c.signDisplay} isStruck={reversed} isMuted={reversed} />;
    if (c.type === 'id') return !v ? dash : isDetail ? <span data-kasturi-id="">{String(v)}</span> : <Identifier value={String(v)} />;
    if (c.type === 'number') return v == null ? '—' : formatNumber(v as number, { tenant, precision: c.precision ?? 0 });
    if (c.type === 'rate') return v == null ? '—' : formatRate(v as number, c.basis, { tenant, precision: c.precision ?? 1 });
    if (c.type === 'date') return v ? formatDate(v as string, { tenant }) : '—';
    if (c.type === 'status') return v ? <StatusChip {...(v as StatusChipProps)} /> : dash;
    if (c.render) return c.render(v, r);
    if (isDetail) return (v as ReactNode) ?? '—';
    return (
      <span className="kasturi-ledger-text" data-muted={reversed ? '' : undefined}>
        <span>{(v as ReactNode) ?? '—'}</span>
        {c.secondaryKey && r[c.secondaryKey] ? <span className="kasturi-meta">{r[c.secondaryKey] as ReactNode}</span> : null}
      </span>
    );
  };
  const cellProps = (c: LedgerColumn) => ({ 'data-type': c.type ?? 'text', 'data-numeric': numeric(c) ? '' : undefined });
  const message = (m: LedgerMessage | undefined, icon?: ReactNode) => (m?.actionLabel ? <Button label={m.actionLabel} variant="secondary" icon={icon} onClick={m.onAction} /> : undefined);

  const totalsBand = totals?.length ? (
        <div className="kasturi-ledger-totals">
          {totals.map((t) => (
            <div key={t.label} className="kasturi-ledger-total">
              <span className="kasturi-overline">{t.label}</span>
              <Money amount={isLoading ? undefined : t.amount} currency={t.currency || tenant.currency} locale={tenant.locale} drcr={t.drcr} skeletonChars={13} />
            </div>
          ))}
          <div className="kasturi-ledger-totals-end">
            {asOf ? <AsOfChip {...asOf} timeZone={tenant.timeZone} locale={tenant.locale} /> : null}
            {totalsNote ? <span className="kasturi-meta">{totalsNote}</span> : null}
            {roundingLine ? <span className="kasturi-meta">{roundingLine}</span> : null}
          </div>
        </div>
      ) : null;
  const errorBlock = error ? (
    <div role="alert" className="kasturi-ledger-error">
      <Icon icon="error" color="error" size="sm" />
      <div><strong>{error.title}</strong><span className="kasturi-meta">{error.body}</span>{message(error, <Icon icon="kasturi:refresh-cw" />)}</div>
    </div>
  ) : null;
  const emptyBlock = (
    <EmptyState isCompact icon={<Icon icon="search" size="md" color="secondary" />} title={empty?.title ?? 'No entries match these filters'}
      description={empty?.body ?? 'Widen the value-date range or clear the status filter.'} actions={message(empty)} />
  );
  const rootProps = {
    ref: rootRef, className: className ? `kasturi-ledger ${className}` : 'kasturi-ledger', 'data-density': density, 'data-print': isPrint ? '' : undefined,
    style: { ...(maxHeight && !isPrint ? { '--kasturi-ledger-max-height': typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight } as CSSProperties : null), ...style },
  };

  if (isList) {
    const roles = listRoles(columns);
    return (
      <div {...rootProps} data-layout="list">
        {totalsBand}
        {error ? <div className="kasturi-ledger-message">{errorBlock}</div>
          : !isLoading && rows.length === 0 ? <div className="kasturi-ledger-message">{emptyBlock}</div>
          : (
            <ul className="kasturi-ledger-list" aria-label={caption} aria-busy={isLoading || undefined}>
              {isLoading ? Array.from({ length: loadingRows }, (_, i) => (
                <li key={i} className="kasturi-ledger-item" aria-hidden="true">
                  <div className="kasturi-ledger-item-main"><Skeleton width={`${[18, 14, 20, 12][i % 4]}ch`} height={14} radius={1} index={i} /><Skeleton width="12ch" height={12} radius={1} index={i} /></div>
                  <div className="kasturi-ledger-item-end"><Skeleton width="10ch" height={14} radius={1} index={i} /></div>
                </li>
              )) : rows.map((r) => {
                const isSel = sel.includes(r.id);
                const state = r.state ? STATE[r.state] : null;
                return (
                  <li key={r.id} className="kasturi-ledger-item" data-selected={showSelect && isSel ? '' : undefined} data-open={onOpenRow ? '' : undefined}>
                    {showSelect ? (
                      <span className="kasturi-ledger-item-check">
                        <CheckboxInput label={`Select ${r.ariaLabel || r.id}`} isLabelHidden value={isSel} isDisabled={!!r.selectionDisabledReason} disabledMessage={r.selectionDisabledReason} onChange={() => toggle(r)} />
                      </span>
                    ) : null}
                    <div className="kasturi-ledger-item-main">
                      {/* The title opens the row, and its hit area is the whole row. */}
                      {onOpenRow ? <button type="button" className="kasturi-ledger-item-open" onClick={() => onOpenRow(r)}>{renderCell(roles.title, r)}</button> : renderCell(roles.title, r)}
                      {state || roles.details.length || roles.status.some((c) => r[c.key]) ? (
                        <div className="kasturi-ledger-item-details kasturi-meta">
                          {roles.status.some((c) => r[c.key]) ? <span className="kasturi-ledger-item-chips">{roles.status.map((c) => (r[c.key] ? <StatusChip key={c.key} {...(r[c.key] as StatusChipProps)} /> : null))}</span> : null}
                          {state ? <span className="kasturi-ledger-item-state"><Icon icon={state.icon} color={state.color} size="xsm" />{r.stateReason ? `${state.label}: ${r.stateReason}` : state.label}</span> : null}
                          {roles.details.map((c) => (r[c.key] == null || r[c.key] === '' ? null : (
                            <span key={c.key}>{numeric(c) ? <>{c.header} </> : <VisuallyHidden>{c.header}: </VisuallyHidden>}{renderCell(c, r, true)}</span>
                          )))}
                        </div>
                      ) : null}
                    </div>
                    {roles.amount ? <div className="kasturi-ledger-item-end">{renderCell(roles.amount, r)}</div> : null}
                  </li>
                );
              })}
            </ul>
          )}
      </div>
    );
  }

  return (
    <div {...rootProps}>
      {totalsBand}
      <Table aria-label={caption} density={density === 'dense' ? 'compact' : 'balanced'} isStriped={isStriped ?? isPrint} hasHover={!isPrint && !isLoading && !error && rows.length > 0}>
        <TableHeader>
          <TableRow>
            {showSelect ? (
              <TableHeaderCell data-type="check">
                <CheckboxInput label="Select all rows" isLabelHidden size="sm" value={allOn ? true : someOn ? 'indeterminate' : false}
                  isDisabled={!selectableRows.length || isLoading} disabledMessage="Nothing to select" onChange={() => setSel(allOn ? [] : selectableRows.map((r) => r.id))} />
              </TableHeaderCell>
            ) : null}
            <TableHeaderCell data-type="state"><VisuallyHidden>Row state</VisuallyHidden></TableHeaderCell>
            {tableCols.map((c) => <TableHeaderCell key={c.key} scope="col" {...cellProps(c)} style={{ width: c.width }}>{c.header}</TableHeaderCell>)}
          </TableRow>
        </TableHeader>
        <TableBody tabIndex={rows.length ? 0 : -1} onKeyDown={onKeyDown} onFocus={() => { setFocused(true); if (active < 0) setActive(0); }} onBlur={() => setFocused(false)}
          aria-label={caption ? `${caption}. Use j and k to move, space to select, enter to open.` : undefined}>
          {error ? (
            <TableRow><TableCell colSpan={colCount} data-type="message">{errorBlock}</TableCell></TableRow>
          ) : isLoading ? (
            Array.from({ length: loadingRows }, (_, i) => (
              <TableRow key={i} aria-hidden="true">
                {showSelect ? <TableCell data-type="check"><Skeleton width={16} height={16} radius={1} /></TableCell> : null}
                <TableCell data-type="state" />
                {tableCols.map((c, j) => <TableCell key={c.key} {...cellProps(c)}><Skeleton width={c.type === 'money' ? '10ch' : c.type === 'status' ? 64 : `${[11, 18, 14, 9][(i + j) % 4]}ch`} height={12} radius={1} index={i} /></TableCell>)}
              </TableRow>
            ))
          ) : rows.length === 0 ? (
            <TableRow><TableCell colSpan={colCount} data-type="message">{emptyBlock}</TableCell></TableRow>
          ) : rows.map((r, i) => {
            const isSel = sel.includes(r.id);
            const state = r.state ? STATE[r.state] : null;
            const stateText = state ? (r.stateReason ? `${state.label}: ${r.stateReason}` : state.label) : '';
            return (
              <TableRow key={r.id} data-selected={showSelect && isSel ? '' : undefined} data-active={focused && active === i ? '' : undefined} data-open={onOpenRow ? '' : undefined}
                onClick={() => { setActive(i); onOpenRow?.(r); }}>
                {showSelect ? (
                  <TableCell data-type="check" onClick={(e) => e.stopPropagation()}>
                    <CheckboxInput label={`Select ${r.ariaLabel || r.id}`} isLabelHidden size="sm" value={isSel} isDisabled={!!r.selectionDisabledReason} disabledMessage={r.selectionDisabledReason} onChange={() => toggle(r)} />
                  </TableCell>
                ) : null}
                <TableCell data-type="state">
                  {state ? <Tooltip content={stateText} hasHoverIndication={false}><span tabIndex={0} className="kasturi-ledger-state"><Icon icon={state.icon} color={state.color} size="sm" label={stateText} /></span></Tooltip> : null}
                </TableCell>
                {tableCols.map((c) => <TableCell key={c.key} {...cellProps(c)} style={c.maxWidth ? { maxWidth: c.maxWidth, overflow: 'hidden', textOverflow: 'ellipsis' } : undefined}>{renderCell(c, r)}</TableCell>)}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
