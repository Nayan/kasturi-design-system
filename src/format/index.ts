/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Kasturi formatters and tenant settings. No React, no DOM needed: runs in Node, Angular, or a plain page. */
export { directionOf, numberingFor, resolveTenant, KasturiTenant, KasturiWords } from './tenant.ts';
export type { Tenant, TenantInput, Words } from './tenant.ts';
export { MINUS, minorDigits, currencySymbol, currencyName, separators, parseAmount, formatMoney, formatNumber, formatDateTime, formatDate, formatRate, KasturiFormat } from './format.ts';
export type { FormatOptions, MoneyOptions, DateOptions, MoneyParts } from './format.ts';
export { amountInWords } from './words.ts';
