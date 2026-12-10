/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* The 11 template screens as one click-through prototype. Each has its own page (templates/<name>/index.html) that calls
 * Kasturi.mountTemplate('<name>'); the sidebar links lead from one to the next. Preview only, not part of the package. */
import { createRoot } from 'react-dom/client';
import { CollectionsWorklist, defaults as collectionsDefaults } from './collections-worklist/CollectionsWorklist.tsx';
import { Customer360 } from './customer-360/Customer360.tsx';
import { DisbursalEntry } from './disbursal-entry/DisbursalEntry.tsx';
import { InterestPosting } from './interest-posting/InterestPosting.tsx';
import { LoanAccount } from './loan-account/LoanAccount.tsx';
import { PortalWorkspace } from './portal-workspace/PortalWorkspace.tsx';
import { PortfolioDashboard } from './portfolio-dashboard/PortfolioDashboard.tsx';
import { SavingsAccount } from './savings-account/SavingsAccount.tsx';
import { StatementOfAccount } from './statement-of-account/StatementOfAccount.tsx';
import { TellerTill } from './teller-till/TellerTill.tsx';
import { TermDeposit } from './term-deposit/TermDeposit.tsx';
import { TemplateRoot } from './shared.tsx';
import type { Template } from './shared.tsx';

export const TEMPLATES: Record<string, Template> = {
  'collections-worklist': { Page: CollectionsWorklist, defaults: collectionsDefaults },
  'customer-360': { Page: Customer360 },
  'disbursal-entry': { Page: DisbursalEntry },
  'interest-posting': { Page: InterestPosting, tweaks: ['state'] },
  'loan-account': { Page: LoanAccount },
  'portal-workspace': { Page: PortalWorkspace, tweaks: ['sidebar'] },
  'portfolio-dashboard': { Page: PortfolioDashboard },
  'savings-account': { Page: SavingsAccount },
  'statement-of-account': { Page: StatementOfAccount },
  'teller-till': { Page: TellerTill, tweaks: ['count'] },
  'term-deposit': { Page: TermDeposit, tweaks: ['kind'] },
};

export function mountTemplate(name: string, el: Element | null = document.getElementById('root')) {
  const template = TEMPLATES[name];
  if (!template) throw new Error(`No template named "${name}". There are: ${Object.keys(TEMPLATES).join(', ')}`);
  createRoot(el!).render(<TemplateRoot {...template} />);
}
