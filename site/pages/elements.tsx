/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Elements: the smallest parts. Kasturi's own first, then the Astryx parts it uses unchanged under the Kasturi theme. */
import { Avatar, AvatarStatusDot } from '@astryxdesign/core/Avatar';
import { AvatarGroup } from '@astryxdesign/core/AvatarGroup';
import { Badge } from '@astryxdesign/core/Badge';
import { ButtonGroup } from '@astryxdesign/core/ButtonGroup';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Kbd } from '@astryxdesign/core/Kbd';
import { Link } from '@astryxdesign/core/Link';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { Spinner } from '@astryxdesign/core/Spinner';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { ToggleButton, ToggleButtonGroup } from '@astryxdesign/core/ToggleButton';
import { Token } from '@astryxdesign/core/Token';
import { AsOfChip, Button, CitedFigure, Money, StatusChip } from '../../src/components/index.ts';
import { KASTURI_ICON_NAMES } from '../../src/icons.ts';
import { AS_OF, AS_OF_STALE, BUSINESS_DATE } from '../data.ts';
import { Block, Demo, Page, State, useFormat } from '../kit.tsx';

export function Buttons() {
  const { money } = useFormat();
  return (
    <Page title="Buttons and links" summary="A button says what it does and to how much. One primary action per view; a destructive action is outlined, never a solid red.">
      <Block title="Button" from="kasturi" card="components/button/button.card.html"
        note="Astryx's Button with three Kasturi rules: the label is an outcome verb, a busy button keeps its words, and a disabled button prints its reason.">
        <Demo title="Variants">
          <Button variant="primary" icon={<Icon icon="kasturi:banknote" />} label={`Deposit ${money(18450)}`} />
          <Button icon={<Icon icon="kasturi:printer" />} label="Statement" />
          <Button variant="ghost" icon={<Icon icon="kasturi:download" />} label="Export" />
          <Button variant="destructive" icon={<Icon icon="kasturi:undo-2" />} label="Reverse entry" />
        </Demo>
        <Demo title="Sizes" note="sm 28, md 32, lg 36">
          <Button size="sm" variant="primary" label="Close till" />
          <Button size="md" variant="primary" label="Close till" />
          <Button size="lg" variant="primary" label="Close till" />
          <Button size="sm" variant="ghost" label="View all" endContent={<Icon icon="kasturi:arrow-right" size="sm" />} />
        </Demo>
        <Demo title="Busy and disabled" note="busy names the act; disabled says why">
          <Button variant="primary" isLoading busyLabel="Posting…" label="Post" />
          <Button isDisabled disabledReason="Till is closed. Open the till to take cash." label="Withdraw" />
        </Demo>
      </Block>
      <Block title="IconButton" from="astryx" note="For toolbars and table rows. The label is required: it is the accessible name and the tooltip.">
        <Demo>
          <IconButton label="Refresh" icon={<Icon icon="kasturi:refresh-cw" />} />
          <IconButton label="Print statement" icon={<Icon icon="kasturi:printer" />} variant="ghost" />
          <IconButton label="Flag entry" icon={<Icon icon="kasturi:flag" />} variant="ghost" size="sm" />
          <IconButton label="Download" icon={<Icon icon="kasturi:download" />} variant="primary" />
          <IconButton label="Locked" icon={<Icon icon="kasturi:lock" />} isDisabled />
        </Demo>
      </Block>
      <Block title="ButtonGroup" from="astryx" note="Related actions on one object, joined into one control.">
        <Demo>
          <ButtonGroup label="Statement actions">
            <Button label="Print" icon={<Icon icon="kasturi:printer" />} />
            <Button label="Download" icon={<Icon icon="kasturi:download" />} />
            <Button label="Email" />
          </ButtonGroup>
        </Demo>
      </Block>
      <Block title="ToggleButton" from="astryx" names="ToggleButton, ToggleButtonGroup" note="An on/off choice that stays set. In a group, one or several can be on.">
        <Demo>
          <State initial={true}>{(value, setValue) => <ToggleButton label="Watch account" icon={<Icon icon="kasturi:flag" />} isPressed={value} onPressedChange={setValue} />}</State>
          <State initial={'posted' as string | null}>
            {(value, setValue) => (
              <ToggleButtonGroup label="Entries shown" type="single" value={value} onChange={setValue}>
                <ToggleButton value="posted" label="Posted" />
                <ToggleButton value="pending" label="Pending" />
                <ToggleButton value="reversed" label="Reversed" />
              </ToggleButtonGroup>
            )}
          </State>
        </Demo>
      </Block>
      <Block title="Link" from="astryx" note="Navigation, in the accent. An external link says so with an icon and to a screen reader.">
        <Demo>
          <Text>Opened from <Link href="#link">LN-0042-131002</Link>.</Text>
          <Link href="#link" isStandalone>View repayment schedule</Link>
          <Link href="https://mifos.org" isExternalLink>mifos.org</Link>
          <Link href="#link" isDisabled>Awaiting approval</Link>
        </Demo>
      </Block>
    </Page>
  );
}

export function Status() {
  return (
    <Page title="Status" summary="Three families that never borrow each other's colours: the outcome of a process, the direction of money, and how late a loan is. Each one still reads in grayscale.">
      <Block title="StatusChip" from="kasturi" card="components/status-chip/status-chip.card.html"
        note="Every chip is a tint, a mark and a dark label. Never a solid fill, never colour alone.">
        <Demo title="Status" note="the outcome of a process">
          <StatusChip tone="success" label="Posted" />
          <StatusChip tone="warning" label="KYC pending" />
          <StatusChip tone="error" label="Failed" />
          <StatusChip tone="info" label="In review" />
          <StatusChip tone="neutral" label="Reversed" />
        </Demo>
        <Demo title="Money direction" note="a debit is not an error, so it is never red">
          <StatusChip family="direction" tone="credit" />
          <StatusChip family="direction" tone="debit" />
        </Demo>
        <Demo title="Ageing" note="dot, half, full, ring, square: the shape carries the bucket">
          <StatusChip family="ageing" tone={1} />
          <StatusChip family="ageing" tone={2} />
          <StatusChip family="ageing" tone={3} />
          <StatusChip family="ageing" tone={4} />
          <StatusChip family="ageing" tone={5} />
        </Demo>
        <Demo title="Small and disabled">
          <StatusChip size="sm" tone="success" label="Active" />
          <StatusChip size="sm" family="direction" tone="debit" label="Debit" isDisabled disabledReason="Direction is fixed once posted" />
        </Demo>
      </Block>
      <Block title="StatusDot" from="astryx" note="The lightest status mark. Always beside a word.">
        <Demo>
          <HStack gap={2} vAlign="center"><StatusDot variant="success" label="Online" /><Text>Core banking connected</Text></HStack>
          <HStack gap={2} vAlign="center"><StatusDot variant="warning" label="Delayed" isPulsing /><Text>Mobile money delayed</Text></HStack>
          <HStack gap={2} vAlign="center"><StatusDot variant="error" label="Down" /><Text>Credit bureau unreachable</Text></HStack>
          <HStack gap={2} vAlign="center"><StatusDot variant="neutral" label="Closed" /><Text>Branch day closed</Text></HStack>
        </Demo>
      </Block>
      <Block title="Badge" from="astryx" note="A category tag or a count. For the state of a record, use StatusChip.">
        <Demo>
          <Badge label="Savings" />
          <Badge label="Group loan" variant="blue" />
          <Badge label="Agri seasonal" variant="green" />
          <Badge label="12" variant="info" />
          <Badge label="Maker-checker" variant="purple" />
        </Demo>
      </Block>
      <Block title="Token" from="astryx" note="A discrete value: an active filter, a selected branch, a removable tag.">
        <Demo>
          <Token label="Kisumu Central" icon={<Icon icon="kasturi:landmark" />} />
          <Token label="Product: Salary loan" onRemove={() => {}} />
          <Token label="31–60 days" color="orange" onRemove={() => {}} />
          <Token label="Closed accounts" isDisabled />
        </Demo>
      </Block>
    </Page>
  );
}

export function TextAndMedia() {
  return (
    <Page title="Text, icons and people" summary="IBM Plex Sans for words and figures, IBM Plex Mono for identifiers only. Icons are Lucide outlines and always sit beside a label.">
      <Block title="Heading" from="astryx" note="Six levels on a 14px base and a 1.2 scale. Headings are semibold; nothing is set light.">
        <Demo layout="stack">
          <Heading level={1}>Loan account</Heading>
          <Heading level={2}>Repayment schedule</Heading>
          <Heading level={3}>Instalments due</Heading>
          <Heading level={4}>Product terms</Heading>
          <Heading level={5}>Charges</Heading>
          <Heading level={6}>Notes</Heading>
        </Demo>
      </Block>
      <Block title="Text" from="astryx" note="Body, label, supporting and code roles. Colour says rank, not meaning.">
        <Demo layout="stack">
          <Text type="large">Portfolio at risk rose in two branches this week.</Text>
          <Text>Instalment 22 of 48 was received by mobile money and is pending clearing.</Text>
          <Text type="label">Value date</Text>
          <Text type="supporting" color="secondary">Posted only. Excludes 1 pending, 1 failed, 1 reversed.</Text>
          <Text type="code">TXN-2610070418</Text>
        </Demo>
      </Block>
      <Block title="Icon" from="astryx" card="components/icon/icon.card.html"
        note="Astryx's Icon with the Kasturi map: Astryx's built-in names, plus the kasturi: names below. Glyphs that point along the reading line flip in right-to-left.">
        <Demo title="Sizes">
          <Icon icon="kasturi:banknote" size="xsm" />
          <Icon icon="kasturi:banknote" size="sm" />
          <Icon icon="kasturi:banknote" size="md" />
          <Icon icon="kasturi:banknote" size="lg" />
          <Icon icon="success" color="success" />
          <Icon icon="warning" color="warning" />
          <Icon icon="error" color="error" />
        </Demo>
        <Demo title="The kasturi: glyphs" layout="fill" code={KASTURI_ICON_NAMES.map((name) => `<Icon icon="${name}" />`).join('\n')}>
          <ul className="site-icons">
            {KASTURI_ICON_NAMES.map((name) => <li key={name}><Icon icon={name} size="md" /><code>{name.slice(8)}</code></li>)}
          </ul>
        </Demo>
      </Block>
      <Block title="Kbd" from="astryx" note="A shortcut, in menus and help text.">
        <Demo>
          <Text>Next row <Kbd keys="j" /></Text>
          <Text>Select <Kbd keys="space" /></Text>
          <Text>Lending portal <Kbd keys="alt+4" /></Text>
          <Text>Search <Kbd keys="mod+k" /></Text>
        </Demo>
      </Block>
      <Block title="Avatar" from="astryx" names="Avatar, AvatarStatusDot" note="A person or a team: initials when there is no photograph.">
        <Demo>
          <Avatar name="Wanjiru Kamau" size="sm" />
          <Avatar name="Achieng Odhiambo" />
          <Avatar name="Joseph Wekesa" size="lg" status={<AvatarStatusDot variant="success" label="At the counter" />} />
          <Avatar name="Kilimo Farmers Cooperative" shape="rounded" />
        </Demo>
      </Block>
      <Block title="AvatarGroup" from="astryx" note="The people on a record: the approvers of a disbursal, the members of a group loan.">
        <Demo>
          <AvatarGroup size="sm">
            <Avatar name="Joseph Wekesa" />
            <Avatar name="Pamela Atieno" />
            <Avatar name="Samuel Kiptoo" />
          </AvatarGroup>
        </Demo>
      </Block>
      <Block title="Divider" from="astryx" note="A hairline between groups. Sections and tables bring their own.">
        <Demo layout="stack">
          <Text>Principal</Text>
          <Divider />
          <Text>Interest</Text>
          <Divider label="Charges" />
          <Text>Processing fee</Text>
        </Demo>
      </Block>
    </Page>
  );
}

export function Loading() {
  return (
    <Page title="Loading and progress" summary="A figure appears whole or as a skeleton of its own size. It never counts up, and a spinner is the only thing that moves without being asked.">
      <Block title="Skeleton" from="astryx" note="For content whose shape is known. It holds the layout, so nothing jumps when the value lands.">
        <Demo layout="stack">
          <Skeleton width={180} height={12} radius={1} />
          <Skeleton width={260} height={12} radius={1} index={1} />
          <Skeleton width={120} height={28} radius={1} index={2} />
        </Demo>
        <Demo title="A figure that is not yet computed" note="Money draws its own skeleton">
          <Money amount={undefined} skeletonChars={12} />
          <Money variant="kpi" amount={undefined} skeletonChars={9} />
        </Demo>
      </Block>
      <Block title="Spinner" from="astryx" note="For work with no known length. The label names the act.">
        <Demo>
          <Spinner size="sm" />
          <Spinner />
          <Spinner size="lg" />
          <Spinner size="xl" label="Reconciling 14 allocations" />
        </Demo>
      </Block>
      <Block title="ProgressBar" from="astryx" note="For work with a known length: a posting run, a file upload, a count.">
        <Demo layout="stack">
          <ProgressBar label="Interest posted" value={11480} max={18902} hasValueLabel formatValueLabel={(value, max) => `${value.toLocaleString('en')} of ${max.toLocaleString('en')} accounts`} />
          <ProgressBar label="Cash counted" value={100} variant="success" hasValueLabel />
          <ProgressBar label="Till limit used" value={92} variant="warning" hasValueLabel />
          <ProgressBar label="Connecting to core banking" isIndeterminate />
        </Demo>
      </Block>
    </Page>
  );
}

export function Figures() {
  return (
    <Page title="Figures" summary="Every amount on a Kasturi screen is one of these. Currency, sign, precision, scale and age are decided here once, so no screen formats a number by hand.">
      <Block title="Money" from="kasturi" card="components/money/money.card.html"
        note="The figure primitive. Symbol position, grouping and decimal mark follow the tenant; the minus is U+2212; minor units always show where money posts. Switch the tenant in the top bar and every figure on this page follows.">
        <Demo title="Inline" note="in a sentence, one weight heavier than the words around it">
          <Text>Collected <Money amount={61230.5} /> today</Text>
          <Text>Fee reversed <Money amount={-590} /></Text>
          <Text>Balance <Money amount={2104.25} drcr /></Text>
        </Demo>
        <Demo title="Column" note="end-aligned, tabular digits, decimal marks in line">
          <VStack gap={1} width={180}>
            <Money variant="column" amount={-350000} />
            <Money variant="column" amount={42780.5} />
            <Money variant="column" amount={-2104.25} drcr />
            <Money variant="column" amount={12315.75} isStruck />
          </VStack>
        </Demo>
        <Demo title="Headline and change" note="scale words from the locale; the exact figure is one hover away">
          <Money variant="kpi" amount={372741856.4} />
          <Money variant="delta" amount={12450000} scale="auto" tone="positive" />
          <Money variant="delta" amount={-590} />
        </Demo>
        <Demo title="Zero, null, not yet computed" note="three different things, three different marks">
          <Money amount={0} />
          <Money amount={null} />
          <Money amount={undefined} skeletonChars={10} />
        </Demo>
        <Demo title="Another currency inside the tenant" note="pass currency only when the figure differs from the tenant">
          <Money amount={4471302.18} currency="USD" />
          <Money amount={2445108400} currency="XOF" locale="fr-SN" />
          <Money amount={1250.5} currency="KWD" />
          <Money amount={98500} currency="JPY" />
        </Demo>
      </Block>
      <Block title="AsOfChip" from="kasturi" card="components/as-of-chip/as-of-chip.card.html"
        note="How old the figures are. Business date and computed-at are shown together where they differ, and stale is a designed state with a way out.">
        <Demo layout="stack">
          <AsOfChip asOf={AS_OF} />
          <AsOfChip asOf={AS_OF} businessDate={BUSINESS_DATE} />
          <AsOfChip asOf={AS_OF_STALE} businessDate="2026-10-06" state="stale" onRefresh={() => {}} />
          <AsOfChip asOf={AS_OF} state="refreshing" />
        </Demo>
      </Block>
      <Block title="CitedFigure" from="kasturi" card="components/cited-figure/cited-figure.card.html"
        note="A figure that can say where it came from: source, record, formula and when it was computed. On hover or focus on screen; printed inline on paper.">
        <Demo>
          <CitedFigure source="Loan ledger" record="GL-1201" formula="Σ principal outstanding, all active accounts" computedAt={AS_OF}>
            <Money variant="kpi" amount={372741856.4} />
          </CitedFigure>
          <Text>Portfolio at risk is <CitedFigure source="Arrears report" record="RPT-PAR-30" formula="Outstanding on loans 30+ days past due ÷ gross loan book" computedAt={AS_OF}>6.4%</CitedFigure> of the book.</Text>
        </Demo>
        <Demo title="In print" note="isInline writes the provenance beside the figure">
          <CitedFigure isInline source="Loan ledger" record="GL-1201" computedAt={AS_OF}><Money amount={372741856.4} /></CitedFigure>
        </Demo>
      </Block>
    </Page>
  );
}
