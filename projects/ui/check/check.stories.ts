import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CHECK_TONES, type CheckTone, UiCheck } from './check';

type CheckArgs = {
  checked: boolean;
  tone: CheckTone;
  label: string;
  disabled: boolean;
};

const meta: Meta<CheckArgs> = {
  title: 'Forms/Check',
  parameters: {
    docs: {
      description: {
        component: `The round tick box of a choice: a standalone checkbox, or the decorative box inside an already pressable row.

#### When to use

* For aisle choices in the store setup and for rows that choose what stays on the list.
* As \`<span ui-check [decorative]="true">\` inside a row that is itself the control.

#### When not to use

* For an exclusive choice: use a segmented control.
* With the \`ink\` tone outside an aisle fill: \`--r-ink\` stays dark in both schemes, so on paper or card use \`mark\`.

#### Accessibility

* Standalone it is a \`<button role="checkbox" aria-checked>\` with a 44px touch target around a 32px box, toggled by click, Enter and Space.
* It needs \`label\` ("Cocher Frais"): the box itself is \`aria-hidden\`.
* Decorative, it renders only the hidden box and never toggles.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiCheck] })],
  render: (args) => ({
    props: args,
    template: `<button ui-check [(checked)]="checked" [tone]="tone" [label]="label" [disabled]="disabled"></button>`,
  }),
  args: {
    checked: false,
    tone: 'mark',
    label: 'Cocher Fruits et légumes',
    disabled: false,
  },
  argTypes: {
    checked: { control: 'boolean', description: 'Two-way bound value, toggled by the person.' },
    tone: {
      control: 'select',
      options: [...CHECK_TONES],
      description: 'Checked fill: mark (lime), or ink with a lime tick for use on an aisle fill.',
    },
    label: { control: 'text', description: 'Accessible name of the checkbox.' },
    disabled: { control: 'boolean', description: 'Native disabled attribute.' },
  },
};

export default meta;
type Story = StoryObj<CheckArgs>;

export const Default: Story = {};

export const Checked: Story = {
  args: { checked: true },
};

export const InkOnAisle: Story = {
  render: (args) => ({
    props: args,
    template: `<div class="inline-flex rounded-(--radius-pill) bg-(--r-fl) p-(--space-2)">
  <button ui-check [(checked)]="checked" tone="ink" [label]="label"></button>
</div>`,
  }),
  args: { checked: true, tone: 'ink' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Decorative: Story = {
  render: () => ({
    template: `<div class="flex items-center gap-(--space-3) type-item">
  <span ui-check [decorative]="true" [checked]="true"></span>Beurre doux
</div>`,
  }),
};

export const TogglesOnClick: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const check = canvas.getByRole('checkbox', { name: 'Cocher Fruits et légumes' });

    await userEvent.click(check);
    await expect(check).toBeChecked();

    await userEvent.click(check);
    await expect(check).not.toBeChecked();
  },
};
