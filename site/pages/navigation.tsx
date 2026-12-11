/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Navigation: menus, the bars along the edges, and the parts that say where you are. All Astryx, under the Kasturi theme. */
import { Badge } from '@astryxdesign/core/Badge';
import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs';
import { CommandPalette, CommandPaletteInput } from '@astryxdesign/core/CommandPalette';
import { ContextMenu } from '@astryxdesign/core/ContextMenu';
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { MoreMenu } from '@astryxdesign/core/MoreMenu';
import { Pagination } from '@astryxdesign/core/Pagination';
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { Step, Stepper } from '@astryxdesign/core/Stepper';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Text } from '@astryxdesign/core/Text';
import { TopNav, TopNavHeading, TopNavItem } from '@astryxdesign/core/TopNav';
import { createStaticSource } from '@astryxdesign/core/Typeahead';
import { Block, Demo, Page, State } from '../kit.tsx';

const commands = createStaticSource([
  { id: 'deposit', label: 'Cash deposit' }, { id: 'withdraw', label: 'Cash withdrawal' }, { id: 'client', label: 'New client' },
  { id: 'statement', label: 'Print a statement' }, { id: 'till', label: 'Close my till' }, { id: 'eod', label: 'Run end of day' },
]);

export function Menus() {
  return (
    <Page title="Menus" summary="A menu holds the actions that do not fit on the page. The one action people came for stays a button; destructive items sit last, after a divider.">
      <Block title="DropdownMenu" from="astryx" note="Actions behind a labelled button.">
        <Demo>
          <DropdownMenu
            button={{ label: 'Account actions' }}
            items={[
              { label: 'Print statement', icon: 'kasturi:printer', onClick: () => {} },
              { label: 'Place a hold', icon: 'kasturi:lock', onClick: () => {} },
              { label: 'Transfer', icon: 'kasturi:arrow-left-right', description: 'To another account of this client', onClick: () => {} },
              { type: 'divider' },
              { label: 'Close account', variant: 'destructive', onClick: () => {} },
            ]}
          />
          <DropdownMenu
            button={{ label: 'Export', variant: 'ghost', icon: <Icon icon="kasturi:download" /> }}
            items={[{ type: 'section', title: 'This view', items: [{ label: 'Spreadsheet (.xlsx)', onClick: () => {} }, { label: 'Comma-separated (.csv)', onClick: () => {} }] }, { type: 'section', title: 'For print', items: [{ label: 'PDF statement', onClick: () => {} }] }]}
          />
        </Demo>
      </Block>
      <Block title="MoreMenu" from="astryx" note="The overflow of a row or a header: three dots, and a label for screen readers.">
        <Demo>
          <MoreMenu label="More actions for TXN-2610070418" items={[{ label: 'View journal entry', onClick: () => {} }, { label: 'Copy reference', onClick: () => {} }, { type: 'divider' }, { label: 'Reverse entry', variant: 'destructive', onClick: () => {} }]} />
        </Demo>
      </Block>
      <Block title="ContextMenu" from="astryx" note="The same actions on right-click or long-press. Never the only way to reach them.">
        <Demo>
          <ContextMenu label="Entry actions" items={[{ label: 'View journal entry', onClick: () => {} }, { label: 'Copy reference', onClick: () => {} }, { type: 'divider' }, { label: 'Flag for review', onClick: () => {} }]}>
            <div className="site-target">Right-click or long-press this entry</div>
          </ContextMenu>
        </Demo>
      </Block>
      <Block title="CommandPalette" from="astryx" names="CommandPalette, CommandPaletteInput" note="Every action by name, from the keyboard. Shown inline here; in an app it opens over the page.">
        <Demo layout="fill">
          <CommandPalette isOpen isInline onOpenChange={() => {}} searchSource={commands} width="100%" maxHeight={320}
            input={<CommandPaletteInput label="Search actions" placeholder="Search actions…" />} emptySearchText="No action by that name" />
        </Demo>
      </Block>
    </Page>
  );
}

export function Bars() {
  return (
    <Page title="Bars, tabs and steps" summary="Kasturi's own screens use AppShell: a portal rail and a sidebar, and no top bar. These are the Astryx parts it is built from, and the menu bar for apps that want one.">
      <Block title="TopNav" from="astryx" names="TopNav, TopNavHeading, TopNavItem" note="A menu bar across the top: name, sections, and the few tools that belong to the whole app.">
        <Demo layout="fill" isFlush>
          <TopNav label="Main"
            heading={<TopNavHeading heading="Tamarind Community Bank" subheading="Kisumu Central" headingHref="#topnav" />}
            startContent={<>
              <TopNavItem label="Clients" href="#topnav" />
              <TopNavItem label="Deposits" href="#topnav" />
              <TopNavItem label="Lending" href="#topnav" isSelected />
              <TopNavItem label="Accounting" href="#topnav" />
            </>}
            endContent={<>
              <IconButton variant="ghost" label="Search" icon={<Icon icon="search" />} />
              <IconButton variant="ghost" label="Notifications" icon={<Icon icon="kasturi:bell" />} />
            </>}
          />
        </Demo>
      </Block>
      <Block title="SideNav" from="astryx" names="SideNav, SideNavHeading, SideNavSection, SideNavItem" note="Grouped destinations with counts. In AppShell this is the portal's sidebar.">
        <Demo layout="fill" isFlush>
          <div className="site-sidenav">
            <SideNav header={<SideNavHeading heading="Lending" subheading="Portfolio, loans, collections" icon={<Icon icon="kasturi:hand-coins" />} />}>
              <SideNavSection title="Book">
                <SideNavItem label="Portfolio" icon="kasturi:layout-dashboard" href="#sidenav" />
                <SideNavItem label="Loan accounts" icon="kasturi:wallet" href="#sidenav" isSelected endContent={<Badge label="26,627" />} />
                <SideNavItem label="Disbursals" icon="kasturi:banknote" href="#sidenav" endContent={<Badge label="42" />} />
              </SideNavSection>
              <SideNavSection title="Recovery">
                <SideNavItem label="Collections queue" icon="kasturi:inbox" href="#sidenav" endContent={<Badge label="1,313" />} />
                <SideNavItem label="Promises to pay" icon="kasturi:calendar-clock" href="#sidenav" />
              </SideNavSection>
            </SideNav>
          </div>
        </Demo>
      </Block>
      <Block title="Breadcrumbs" from="astryx" names="Breadcrumbs, BreadcrumbItem" note="Where this record sits. The last item is the page itself and is not a link.">
        <Demo>
          <Breadcrumbs separator={<Icon icon="chevronRight" size="xsm" data-kasturi-flip="" />}>
            <BreadcrumbItem href="#breadcrumbs">Lending</BreadcrumbItem>
            <BreadcrumbItem href="#breadcrumbs">Loan accounts</BreadcrumbItem>
            <BreadcrumbItem isCurrent>LN-0042-131002</BreadcrumbItem>
          </Breadcrumbs>
        </Demo>
      </Block>
      <Block title="TabList" from="astryx" names="TabList, Tab" note="Views of one record. A tab only when it holds content the first view does not.">
        <Demo layout="stack">
          <State initial="schedule">
            {(value, setValue) => (
              <TabList value={value} onChange={setValue} hasDivider>
                <Tab value="schedule" label="Repayment schedule" />
                <Tab value="transactions" label="Transactions" endContent={<Badge label="22" />} />
                <Tab value="charges" label="Charges" />
                <Tab value="documents" label="Documents" endContent={<Badge label="4" />} />
              </TabList>
            )}
          </State>
        </Demo>
      </Block>
      <Block title="Pagination" from="astryx" note="Pages of a long list, with the total in sight.">
        <Demo layout="stack">
          <State initial={3}>{(value, setValue) => <Pagination page={value} onChange={setValue} totalItems={26627} pageSize={25} />}</State>
          <State initial={1}>{(value, setValue) => <Pagination page={value} onChange={setValue} totalItems={316} pageSize={25} variant="count" size="sm" />}</State>
        </Demo>
      </Block>
      <Block title="Stepper" from="astryx" names="Stepper, Step" note="A fixed sequence: a posting run, a disbursal, an account opening. The status of a step is a word as well as a colour.">
        <Demo layout="stack">
          <Stepper activeStep={2} label="Interest posting">
            <Step step={0} label="Calculate" description="18,902 accounts" />
            <Step step={1} label="Withhold tax" description="15% of interest" />
            <Step step={2} label="Review" description="3 exceptions" status="warning" />
            <Step step={3} label="Post" />
          </Stepper>
          <Text type="supporting" color="secondary">Kasturi's PostingRun wraps this with the run's counts and amounts.</Text>
        </Demo>
      </Block>
    </Page>
  );
}
