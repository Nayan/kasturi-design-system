/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* The 22 template screens as three click-through prototypes: 11 for staff at a desk, 7 for a client on a phone, 4 for a field officer on a phone. Each has its own page (templates/<name>/index.html) that calls
 * Kasturi.mountTemplate('<name>'); the sidebar links, and on a phone the tab bar and buttons, lead from one to the next. Preview only, not part of the package. */
import { createRoot } from 'react-dom/client';
import { CollectionsWorklist, defaults as collectionsDefaults } from './collections-worklist/CollectionsWorklist.tsx';
import { Customer360 } from './customer-360/Customer360.tsx';
import { DisbursalEntry } from './disbursal-entry/DisbursalEntry.tsx';
import { FieldClientVisit } from './field-client-visit/FieldClientVisit.tsx';
import { FieldCollectionSheet } from './field-collection-sheet/FieldCollectionSheet.tsx';
import { FieldRepayment } from './field-repayment/FieldRepayment.tsx';
import { FieldToday } from './field-today/FieldToday.tsx';
import { InterestPosting } from './interest-posting/InterestPosting.tsx';
import { LoanAccount } from './loan-account/LoanAccount.tsx';
import { PortalWorkspace } from './portal-workspace/PortalWorkspace.tsx';
import { PortfolioDashboard } from './portfolio-dashboard/PortfolioDashboard.tsx';
import { SavingsAccount } from './savings-account/SavingsAccount.tsx';
import { SelfServiceAccount } from './self-service-account/SelfServiceAccount.tsx';
import { SelfServiceForeclosure } from './self-service-foreclosure/SelfServiceForeclosure.tsx';
import { SelfServiceHome } from './self-service-home/SelfServiceHome.tsx';
import { SelfServiceLoan } from './self-service-loan/SelfServiceLoan.tsx';
import { SelfServiceLoanApply } from './self-service-loan-apply/SelfServiceLoanApply.tsx';
import { SelfServiceLoanRepay } from './self-service-loan-repay/SelfServiceLoanRepay.tsx';
import { SelfServiceTransfer } from './self-service-transfer/SelfServiceTransfer.tsx';
import { StatementOfAccount } from './statement-of-account/StatementOfAccount.tsx';
import { TellerTill } from './teller-till/TellerTill.tsx';
import { TermDeposit } from './term-deposit/TermDeposit.tsx';
import { TemplateRoot } from './shared.tsx';
import type { Template } from './shared.tsx';

export const TEMPLATES: Record<string, Template> = {
  'collections-worklist': { Page: CollectionsWorklist, defaults: collectionsDefaults },
  'customer-360': { Page: Customer360 },
  'disbursal-entry': { Page: DisbursalEntry },
  'field-client-visit': { Page: FieldClientVisit, device: 'phone' },
  'field-collection-sheet': { Page: FieldCollectionSheet, device: 'phone', tweaks: ['step'] },
  'field-repayment': { Page: FieldRepayment, device: 'phone', tweaks: ['step'] },
  'field-today': { Page: FieldToday, device: 'phone' },
  'interest-posting': { Page: InterestPosting, tweaks: ['state'] },
  'loan-account': { Page: LoanAccount },
  'portal-workspace': { Page: PortalWorkspace, tweaks: ['sidebar'] },
  'portfolio-dashboard': { Page: PortfolioDashboard },
  'savings-account': { Page: SavingsAccount },
  'self-service-account': { Page: SelfServiceAccount, device: 'phone' },
  'self-service-foreclosure': { Page: SelfServiceForeclosure, device: 'phone', tweaks: ['step'] },
  'self-service-home': { Page: SelfServiceHome, device: 'phone' },
  'self-service-loan': { Page: SelfServiceLoan, device: 'phone' },
  'self-service-loan-apply': { Page: SelfServiceLoanApply, device: 'phone', tweaks: ['step'] },
  'self-service-loan-repay': { Page: SelfServiceLoanRepay, device: 'phone', tweaks: ['step'] },
  'self-service-transfer': { Page: SelfServiceTransfer, device: 'phone', tweaks: ['step'] },
  'statement-of-account': { Page: StatementOfAccount },
  'teller-till': { Page: TellerTill, tweaks: ['count'] },
  'term-deposit': { Page: TermDeposit, tweaks: ['kind'] },
};

export function mountTemplate(name: string, el: Element | null = document.getElementById('root')) {
  const template = TEMPLATES[name];
  if (!template) throw new Error(`No template named "${name}". There are: ${Object.keys(TEMPLATES).join(', ')}`);
  createRoot(el!).render(<TemplateRoot {...template} />);
}
