/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Preview bundle for the cards and templates. Not part of the package.
 * Puts React, the Kasturi theme, the Astryx parts the previews use and the Kasturi components on window.Kasturi,
 * so a card stays one HTML file. Build: npm run build:preview → dist/preview/kasturi.js (not committed). */
import * as React from 'react';
import { createRoot } from 'react-dom/client';
import { Theme } from '@astryxdesign/core/theme';
import { Icon } from '@astryxdesign/core/Icon';
import { Button as AstryxButton } from '@astryxdesign/core/Button';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Section as AstryxSection } from '@astryxdesign/core/Section';
import { AppShell as AstryxAppShell } from '@astryxdesign/core/AppShell';
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { Layout, LayoutContent, LayoutFooter, LayoutHeader, LayoutPanel } from '@astryxdesign/core/Layout';
import { Breadcrumbs, BreadcrumbItem } from '@astryxdesign/core/Breadcrumbs';
import { TabList, Tab } from '@astryxdesign/core/TabList';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Badge } from '@astryxdesign/core/Badge';
import { Kbd } from '@astryxdesign/core/Kbd';
import { Avatar } from '@astryxdesign/core/Avatar';
import { DropdownMenuItem } from '@astryxdesign/core/DropdownMenu';
import { kasturiTheme } from '../dist/kasturi.js';
import * as components from './components/index.ts';
import * as format from './format/index.ts';
import { BrowserFrame } from './preview/BrowserFrame.tsx';
import { PhoneFrame } from './preview/PhoneFrame.tsx';
import { KASTURI_ICON_NAMES } from './icons.ts';
import { mountTemplate } from '../templates/index.tsx';

/** Render a preview under the Kasturi theme. Light or dark follows data-theme on <html>, as the cards already set it. */
function mount(node: React.ReactNode, el: Element | null = document.getElementById('root')) {
  const mode = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  createRoot(el!).render(<Theme theme={kasturiTheme} mode={mode}>{node}</Theme>);
}

// One global for the cards: Kasturi's components and formatters, then the Astryx parts a card may show beside them.
const Kasturi = {
  React, mount, mountTemplate, Theme, kasturiTheme, KASTURI_ICON_NAMES, BrowserFrame, PhoneFrame,
  Icon, AstryxButton, IconButton, AstryxSection, AstryxAppShell, SideNav, SideNavHeading, SideNavItem, SideNavSection,
  Layout, LayoutContent, LayoutFooter, LayoutHeader, LayoutPanel, Breadcrumbs, BreadcrumbItem, TabList, Tab, Heading, Text, Badge, Kbd, Avatar, DropdownMenuItem,
  ...format, ...components,
};
Object.assign(window, { Kasturi });
