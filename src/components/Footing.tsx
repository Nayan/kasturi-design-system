import type { ReactNode } from 'react';

/* A figure shown as the sum of its parts: one row per part with its operator, the total last. Used wherever a balance must
 * visibly foot (AccountBalance, TillSummary). Not exported from the package: it is a layout, not a component of its own. */

export function Footing({ label, children }: { label: string; children: ReactNode }) {
  return <div role="list" aria-label={label} className="kasturi-footing">{children}</div>;
}

export function FootingRow({ op = '', label, sub, value, isTotal = false }: { op?: string; label: ReactNode; sub?: ReactNode; value: ReactNode; isTotal?: boolean }) {
  return (
    <div role="listitem" className="kasturi-footing-row" data-total={isTotal ? '' : undefined}>
      <span className="kasturi-footing-label">
        <span aria-hidden="true" className="kasturi-footing-op">{op}</span>
        <span className="kasturi-footing-text"><span>{label}</span>{sub ? <span className="kasturi-meta">{sub}</span> : null}</span>
      </span>
      <span className="kasturi-footing-value">{value}</span>
    </div>
  );
}
