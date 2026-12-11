/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Patterns: small parts composed into the pieces every banking screen repeats. Each one runs here, and its code is the file itself. */
import type { ReactNode } from 'react';
import { Demo, Page, Prose } from '../kit.tsx';
import { ApprovalStep } from '../patterns/ApprovalStep.tsx';
import approvalStepSource from '../patterns/ApprovalStep.tsx?raw';
import { ConfirmPosting } from '../patterns/ConfirmPosting.tsx';
import confirmPostingSource from '../patterns/ConfirmPosting.tsx?raw';
import { LoanDrawer } from '../patterns/LoanDrawer.tsx';
import loanDrawerSource from '../patterns/LoanDrawer.tsx?raw';
import { LoanTableView } from '../patterns/LoanTableView.tsx';
import loanTableViewSource from '../patterns/LoanTableView.tsx?raw';
import { NewClientForm } from '../patterns/NewClientForm.tsx';
import newClientFormSource from '../patterns/NewClientForm.tsx?raw';
import { PortfolioStrip } from '../patterns/PortfolioStrip.tsx';
import portfolioStripSource from '../patterns/PortfolioStrip.tsx?raw';

interface PatternProps { title: string; summary: string; rules: string[]; code: string; isFlush?: boolean; children: ReactNode }
function Pattern({ title, summary, rules, code, isFlush = false, children }: PatternProps) {
  return (
    <Page title={title} summary={summary}>
      <Demo layout="fill" isFlush={isFlush} code={code}>{children}</Demo>
      <Prose>
        <h2 id="what-it-settles">What it settles</h2>
        <ul>{rules.map((r) => <li key={r}>{r}</li>)}</ul>
      </Prose>
    </Page>
  );
}

export const TableView = () => (
  <Pattern title="Table view" isFlush code={loanTableViewSource}
    summary="A list of records to work through: search, filter, sort, select, act on the selection, page. Twelve loans, eight to a page."
    rules={[
      'The header counts the rows that match, so a filter never hides records silently.',
      'Money and rates sit end-aligned in tabular figures; identifiers use the identifier face and stay left to right in every direction.',
      'Selecting rows shows their count and their total outstanding before any bulk action runs.',
      'Days past due is an ageing mark with its number, never colour alone. The table opens sorted by it, worst first.',
      'No match is an empty state with the way out, not a blank table.',
    ]}>
    <LoanTableView />
  </Pattern>
);

export const EntryForm = () => (
  <Pattern title="Entry form" code={newClientFormSource}
    summary="A record entered by hand: grouped fields, errors after the first submit, a summary of what to fix, and a result that says what happened."
    rules={[
      'Fields are checked on submit, then live. Nobody is told off while still typing.',
      'An error sits under its field and says what to enter; the summary at the top counts what is left.',
      'The submit button says the outcome, "Create client", not "Submit".',
      'The opening deposit is a MoneyInput: it reads the amount back in words and checks it against the minimum and the decimals the currency has.',
    ]}>
    <NewClientForm />
  </Pattern>
);

export const Confirm = () => (
  <Pattern title="Confirm before posting" code={confirmPostingSource}
    summary="Money leaves on the second click, never the first. The button states the amount, the dialog restates amount, fee, payee, account and date, and the result says what happens next."
    rules={[
      'The action button carries the amount it will move.',
      'The confirmation is a required dialog: Escape and a click outside do not dismiss it.',
      'What is restated is what will be posted, formatted for the tenant. Change the tenant in the top bar and the dialog follows.',
      'While posting, the confirm button is busy and cannot be pressed twice.',
      'Afterwards the screen states the outcome, "Awaiting approval", and the action is disabled with the reason.',
    ]}>
    <ConfirmPosting />
  </Pattern>
);

export const Approval = () => (
  <Pattern title="Approval step" code={approvalStepSource}
    summary="Maker-checker in one panel: who asked, what changes and why, then the decision. Approve with the amount in the button, or return it with a reason."
    rules={[
      'The request is an audit trail row: actor, action, record, each change before and after, and the time in the tenant time zone.',
      'Approve carries the amount in its label, so the checker reads what they are approving at the moment of the click.',
      'Returning needs a reason; the button stays disabled and says why until one is written. The maker sees the reason.',
      'Kasturi ships no approval component. This is composed from AuditTrailRow, Section, StatusChip and Astryx parts.',
    ]}>
    <ApprovalStep />
  </Pattern>
);

export const RecordDrawer = () => (
  <Pattern title="Record drawer" code={loanDrawerSource}
    summary="Open a record beside the list it came from: key figures, terms and the trail, without losing the place in the list."
    rules={[
      'The drawer is titled with the client; the account identifier sits under it in the identifier face.',
      'Figures are Money, dates and rates follow the tenant, and the trail is the same AuditTrailRow used on full pages.',
      'An agent in the trail is marked as an agent, not shown as a person.',
    ]}>
    <LoanDrawer />
  </Pattern>
);

export const KpiStrip = () => (
  <Pattern title="KPI strip" isFlush code={portfolioStripSource}
    summary="The headline figures of a portfolio in one band, each with its age, then how the book is distributed by days past due."
    rules={[
      'The band states once when its figures were computed and for which business date.',
      'Large figures are scaled for the tenant (372.74M; lakh and crore in en-IN). The first tile carries its provenance: source, record and formula.',
      'A change is good or bad by polarity, not by sign: portfolio at risk going up is bad. It carries a glyph, so it reads in grayscale.',
      'The ageing bar and its legend carry the same numbers; the bar is never the only source.',
    ]}>
    <PortfolioStrip />
  </Pattern>
);
