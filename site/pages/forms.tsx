/**
 * Copyright since 2026 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

/* Form controls. Amounts go through Kasturi's MoneyInput; everything else is Astryx's own field under the Kasturi theme. */
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { CheckboxList, CheckboxListItem } from '@astryxdesign/core/CheckboxList';
import { DateInput } from '@astryxdesign/core/DateInput';
import type { ISODateString } from '@astryxdesign/core/utils';
import { DateRangeInput } from '@astryxdesign/core/DateRangeInput';
import type { DateRange } from '@astryxdesign/core/DateRangeInput';
import { FileInput } from '@astryxdesign/core/FileInput';
import { FormLayout } from '@astryxdesign/core/FormLayout';
import { InputGroup, InputGroupText } from '@astryxdesign/core/InputGroup';
import { MultiSelector } from '@astryxdesign/core/MultiSelector';
import { NumberInput } from '@astryxdesign/core/NumberInput';
import { RadioList, RadioListItem } from '@astryxdesign/core/RadioList';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Selector } from '@astryxdesign/core/Selector';
import { Slider } from '@astryxdesign/core/Slider';
import { Switch } from '@astryxdesign/core/Switch';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { TimeInput } from '@astryxdesign/core/TimeInput';
import type { ISOTimeString } from '@astryxdesign/core/TimeInput';
import { createStaticSource, Typeahead } from '@astryxdesign/core/Typeahead';
import type { SearchableItem } from '@astryxdesign/core/Typeahead';
import { MoneyInput } from '../../src/components/index.ts';
import { LOANS, PRODUCTS } from '../data.ts';
import { Block, Demo, Page, State } from '../kit.tsx';

const BRANCHES = [
  { value: 'KSM-014', label: 'Kisumu Central' }, { value: 'MSA-003', label: 'Mombasa Old Town' }, { value: 'NBO-001', label: 'Nairobi Kimathi Street' },
  { value: 'ELD-007', label: 'Eldoret' }, { value: 'NKR-005', label: 'Nakuru' },
];
const PRODUCT_OPTIONS = PRODUCTS.map((p) => ({ value: p, label: p }));
const CLIENTS: SearchableItem[] = LOANS.map((l) => ({ id: l.id, label: l.client }));
const clientSource = createStaticSource(CLIENTS);

export function TextInputs() {
  return (
    <Page title="Text and amounts" summary="A field's label is always there, at most three words. Help sits under the label, an error says what happened and what to do next.">
      <Block title="MoneyInput" from="kasturi" card="components/money-input/money-input.card.html"
        note="Amount entry. The currency sits in the field, the amount is read back in words, and a limit error states by how much. It reads digits in every script Kasturi formats in, and refuses a mark in an impossible place rather than guess.">
        <Demo layout="stack">
          <State initial={350000 as number | null}>{(value, setValue) => <MoneyInput label="Disbursal amount" value={value} onChange={setValue} max={500000} maxLabel="Approved limit" isRequired hasReadback />}</State>
          <State initial={620000 as number | null}>{(value, setValue) => <MoneyInput label="Over the limit" value={value} onChange={setValue} max={500000} maxLabel="Approved limit" hasReadback />}</State>
          <MoneyInput label="Opening float" defaultValue={50000} isDisabled disabledReason="Set by the branch manager when the till is assigned." />
        </Demo>
      </Block>
      <Block title="TextInput" from="astryx" note="One line of text. Status carries the validation message; a disabled field says why.">
        <Demo layout="stack">
          <State initial="Wanjiru Kamau">{(value, setValue) => <TextInput label="Full name" value={value} onChange={setValue} isRequired width={320} />}</State>
          <State initial="">{(value, setValue) => <TextInput label="Search clients" value={value} onChange={setValue} startIcon="search" placeholder="Name, account or phone" hasClear width={320} />}</State>
          <State initial="0712 345">{(value, setValue) => <TextInput label="Mobile number" type="tel" value={value} onChange={setValue} description="The number registered for mobile money." status={{ type: 'error', message: 'Number is too short. Enter all 10 digits.' }} width={320} />}</State>
          <TextInput label="Client number" value="CL-0042-002114" isDisabled disabledMessage="Assigned when the client is created." width={320} />
        </Demo>
      </Block>
      <Block title="TextArea" from="astryx" note="Several lines: a reason, a note on a record. Reasons are kept in the audit trail, so the label says so.">
        <Demo layout="stack">
          <State initial="">{(value, setValue) => <TextArea label="Reason for reversal" value={value} onChange={setValue} description="Kept in the audit trail." maxLength={240} isRequired rows={3} width={420} />}</State>
        </Demo>
      </Block>
      <Block title="NumberInput" from="astryx" note="Counts, terms and rates. Not for money: an amount goes through MoneyInput so that currency and read-back come with it.">
        <Demo>
          <State initial={48 as number | null}>{(value, setValue) => <NumberInput label="Term" value={value} onChange={setValue} units="months" min={3} max={84} isIntegerOnly hasNumberSteppers width={180} />}</State>
          <State initial={14.5 as number | null}>{(value, setValue) => <NumberInput label="Interest rate" value={value} onChange={setValue} units="% p.a." min={0} max={36} step={0.25} description="Reducing balance." width={180} />}</State>
        </Demo>
      </Block>
      <Block title="InputGroup" from="astryx" names="InputGroup, InputGroupText" note="A field with a fixed prefix or suffix.">
        <Demo>
          <State initial="131002">
            {(value, setValue) => (
              <InputGroup label="Loan account">
                <InputGroupText>LN-0042-</InputGroupText>
                <TextInput label="Account number" isLabelHidden value={value} onChange={setValue} />
              </InputGroup>
            )}
          </State>
        </Demo>
      </Block>
    </Page>
  );
}

export function Choices() {
  return (
    <Page title="Choices" summary="Pick the control by the number of options and whether more than one can be true: a switch for one setting, radios for two to five, a selector beyond that.">
      <Block title="Selector" from="astryx" note="One value from a list. Search appears when the list is long.">
        <Demo>
          <State initial="KSM-014">{(value, setValue) => <Selector label="Branch" options={BRANCHES} value={value} onChange={setValue} width={240} />}</State>
          <State initial={null as string | null}>{(value, setValue) => <Selector label="Loan product" options={PRODUCT_OPTIONS} value={value} onChange={setValue} placeholder="Choose a product" hasSearch hasClear isRequired width={240} />}</State>
          <State initial="Group loan">{(value, setValue) => <Selector label="Product" options={PRODUCT_OPTIONS} value={value} onChange={setValue} status={{ type: 'warning', message: 'Group loans need a centre meeting day.' }} width={240} />}</State>
        </Demo>
      </Block>
      <Block title="MultiSelector" from="astryx" note="Several values from a list: the filter of a worklist.">
        <Demo>
          <State initial={['Salary loan', 'Group loan']}>{(value, setValue) => <MultiSelector label="Products" options={PRODUCT_OPTIONS} value={value} onChange={setValue} triggerDisplay="badges" hasSelectAll width={320} />}</State>
        </Demo>
      </Block>
      <Block title="Typeahead" from="astryx" names="Typeahead, createStaticSource" note="Find one record by typing: a client, an account, a ledger head.">
        <Demo>
          <State initial={null as SearchableItem | null}>{(value, setValue) => <Typeahead label="Client" searchSource={clientSource} value={value} onChange={setValue} placeholder="Type a name" hasEntriesOnFocus width={320} />}</State>
        </Demo>
      </Block>
      <Block title="RadioList" from="astryx" names="RadioList, RadioListItem" note="One of a few. Every option is visible, with a line of help where the difference matters.">
        <Demo>
          <State initial="mobile">
            {(value, setValue) => (
              <RadioList label="Pay out by" value={value} onChange={setValue}>
                <RadioListItem value="mobile" label="Mobile money" description="Arrives within minutes." />
                <RadioListItem value="transfer" label="Bank transfer" description="Next business day." />
                <RadioListItem value="cash" label="Cash at the counter" description="Needs an open till." />
              </RadioList>
            )}
          </State>
        </Demo>
      </Block>
      <Block title="CheckboxInput" from="astryx" note="One independent yes or no.">
        <Demo layout="stack">
          <State initial={true}>{(value, setValue) => <CheckboxInput label="Deduct processing fee from the disbursal" value={value} onChange={setValue} />}</State>
          <State initial={false}>{(value, setValue) => <CheckboxInput label="Client has signed the offer letter" value={value} onChange={setValue} status={{ type: 'error', message: 'Needed before the loan can be disbursed.' }} />}</State>
          <CheckboxInput label="Waive penalty" value={false} isDisabled disabledMessage="Needs the branch manager role." />
        </Demo>
      </Block>
      <Block title="CheckboxList" from="astryx" names="CheckboxList, CheckboxListItem" note="Several of a few.">
        <Demo>
          <State initial={['id', 'address']}>
            {(value, setValue) => (
              <CheckboxList label="Documents received" value={value} onChange={setValue}>
                <CheckboxListItem value="id" label="National identity card" />
                <CheckboxListItem value="address" label="Proof of address" />
                <CheckboxListItem value="income" label="Proof of income" description="Three months of statements or payslips." />
              </CheckboxList>
            )}
          </State>
        </Demo>
      </Block>
      <Block title="Switch" from="astryx" note="A setting that takes effect at once.">
        <Demo layout="stack">
          <State initial={true}>{(value, setValue) => <Switch label="Send an SMS receipt" value={value} onChange={setValue} />}</State>
          <State initial={false}>{(value, setValue) => <Switch label="Allow overdraft" description="Up to the limit set on the product." value={value} onChange={setValue} />}</State>
        </Demo>
      </Block>
      <Block title="SegmentedControl" from="astryx" names="SegmentedControl, SegmentedControlItem" note="Two to four views of the same data.">
        <Demo>
          <State initial="schedule">
            {(value, setValue) => (
              <SegmentedControl label="View" value={value} onChange={setValue}>
                <SegmentedControlItem value="schedule" label="Schedule" />
                <SegmentedControlItem value="transactions" label="Transactions" />
                <SegmentedControlItem value="charges" label="Charges" />
              </SegmentedControl>
            )}
          </State>
        </Demo>
      </Block>
      <Block title="Slider" from="astryx" note="A value on a range where the exact number matters less than the position. The figure is printed beside it.">
        <Demo layout="stack">
          <State initial={36}>{(value, setValue) => <Slider label="Term" value={value} onChange={setValue} min={6} max={84} step={6} valueDisplay="text" formatValue={(months) => `${months} months`} width={360} />}</State>
        </Demo>
      </Block>
    </Page>
  );
}

export function DatesAndFiles() {
  return (
    <Page title="Dates, times and files" summary="A date always shows its month as a word, so 07 Oct is never read as 10 July. A time is 24-hour and carries its zone on the page around it.">
      <Block title="DateInput" from="astryx" note="Type a date or pick it. Value dates are bounded by the open business day.">
        <Demo>
          <State initial={'2026-10-07' as ISODateString | undefined}>{(value, setValue) => <DateInput label="Value date" value={value} onChange={setValue} max="2026-10-07" format="date" weekStartsOn="mon" isRequired width={220} />}</State>
          <State initial={undefined as ISODateString | undefined}>{(value, setValue) => <DateInput label="First instalment" value={value} onChange={setValue} min="2026-10-08" format="date" weekStartsOn="mon" description="At least one day after disbursal." hasClear width={220} />}</State>
        </Demo>
      </Block>
      <Block title="DateRangeInput" from="astryx" note="A period: the span of a statement, the window of a report.">
        <Demo>
          <State initial={{ start: '2026-09-01', end: '2026-09-30' } as DateRange | null}>{(value, setValue) => <DateRangeInput label="Statement period" value={value} onChange={setValue} max="2026-10-07" weekStartsOn="mon" width={320} />}</State>
        </Demo>
      </Block>
      <Block title="TimeInput" from="astryx" note="A time of day, 24-hour.">
        <Demo>
          <State initial={'16:30' as ISOTimeString | undefined}>{(value, setValue) => <TimeInput label="Branch cut-off" value={value} onChange={setValue} hourFormat="24h" increment={15} description="East Africa Time." width={180} />}</State>
        </Demo>
      </Block>
      <Block title="FileInput" from="astryx" note="An upload: an identity document, a signed offer letter.">
        <Demo layout="stack">
          <State initial={null as File | File[] | null}>{(value, setValue) => <FileInput label="Identity document" value={value} onChange={setValue} accept="image/*,.pdf" maxSize={5_000_000} description="A photograph or PDF, up to 5 MB." width={360} />}</State>
          <State initial={null as File | File[] | null}>{(value, setValue) => <FileInput label="Supporting documents" mode="dropzone" isMultiple value={value} onChange={setValue} isOptional width={360} />}</State>
        </Demo>
      </Block>
      <Block title="FormLayout" from="astryx" note="Lays fields out with the right gaps and aligns their labels. Use horizontal-labels for dense settings pages.">
        <Demo layout="fill">
          <FormLayout direction="horizontal-labels">
            <State initial="Kisumu Central">{(value, setValue) => <TextInput label="Branch name" value={value} onChange={setValue} />}</State>
            <State initial="KSM-014">{(value, setValue) => <Selector label="Branch code" options={BRANCHES.map((b) => ({ value: b.value, label: b.value }))} value={value} onChange={setValue} />}</State>
            <State initial={true}>{(value, setValue) => <Switch label="Open on Saturdays" value={value} onChange={setValue} />}</State>
          </FormLayout>
        </Demo>
      </Block>
    </Page>
  );
}
