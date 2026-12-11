/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* The Kasturi icon set, as the theme's `icons` map. Lucide (ISC), 2px stroke, round caps.
 *
 * Astryx's 30 built-in meanings (close, check, warning, search, …) come from the neutral theme's registry, which is Lucide too.
 * Everything else Kasturi uses is added under a `kasturi:` key with Lucide's own name, so components ask for it by name:
 *   <Icon icon="warning" />            a built-in meaning
 *   <Icon icon="kasturi:banknote" />   a Kasturi addition
 * Use an icon beside a text label, never as the only carrier of status.
 *
 * Glyphs with a reading direction carry data-kasturi-flip and mirror under dir="rtl" (src/kasturi.css).
 * Clocks, checks and up/down arrows never do.
 * Astryx's own chevrons and externalLink are not tagged here: Astryx components such as Collapsible, TreeList, Table and DropdownMenu
 * mirror the chevrons they use, and a tag would mirror those twice. Using one directly in Kasturi markup? Tag it there:
 *   <Icon icon="chevronRight" data-kasturi-flip="" /> */
import { createElement } from 'react';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { neutralIconRegistry } from '@astryxdesign/theme-neutral';
import {
  ArrowLeft, ArrowLeftRight, ArrowRight, Banknote, Bell, BookOpen, CalendarClock, ChevronsUpDown, CircleUser, Coins, Download, Flag,
  HandCoins, House, Inbox, Landmark, LayoutDashboard, Lock, LogOut, PanelRight, Percent, PiggyBank, Printer, Receipt, RefreshCw, Settings,
  Undo2, Users, Vault, Wallet,
} from 'lucide-react';

// createElement, not JSX: the Astryx theme build loads this file without the project's JSX settings.
const glyph = (G: LucideIcon, flip = false): ReactNode => createElement(G, { size: '1em', 'aria-hidden': true, ...(flip ? { 'data-kasturi-flip': '' } : null) });

const additions = {
  // actions and chrome
  'kasturi:download': glyph(Download),
  'kasturi:flag': glyph(Flag),
  'kasturi:printer': glyph(Printer),
  'kasturi:refresh-cw': glyph(RefreshCw),
  'kasturi:undo-2': glyph(Undo2, true),
  'kasturi:bell': glyph(Bell),
  'kasturi:inbox': glyph(Inbox),
  'kasturi:settings': glyph(Settings),
  'kasturi:lock': glyph(Lock),
  'kasturi:log-out': glyph(LogOut, true),
  'kasturi:panel-right': glyph(PanelRight),
  'kasturi:chevrons-up-down': glyph(ChevronsUpDown),
  'kasturi:arrow-right': glyph(ArrowRight, true),
  'kasturi:arrow-left': glyph(ArrowLeft, true),
  // people and places
  'kasturi:users': glyph(Users),
  'kasturi:circle-user': glyph(CircleUser),
  'kasturi:landmark': glyph(Landmark),
  'kasturi:house': glyph(House),
  'kasturi:layout-dashboard': glyph(LayoutDashboard),
  'kasturi:book-open': glyph(BookOpen),
  // money
  'kasturi:banknote': glyph(Banknote),
  'kasturi:coins': glyph(Coins),
  'kasturi:hand-coins': glyph(HandCoins),
  'kasturi:wallet': glyph(Wallet),
  'kasturi:piggy-bank': glyph(PiggyBank),
  'kasturi:vault': glyph(Vault),
  'kasturi:receipt': glyph(Receipt),
  'kasturi:percent': glyph(Percent),
  'kasturi:arrow-left-right': glyph(ArrowLeftRight, true),
  'kasturi:calendar-clock': glyph(CalendarClock),
};

export type KasturiIconName = keyof typeof additions;
export const KASTURI_ICON_NAMES = Object.keys(additions) as KasturiIconName[];
export const kasturiIcons = { ...neutralIconRegistry, ...additions };
