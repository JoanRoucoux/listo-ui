import { AISLE_KEYS, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { CHECK_PLACEMENTS, type CheckPlacement, ITEM_ROW_MODES, type ItemRowMode, UiItemRow } from './item-row';

type ItemRowArgs = {
  name: string;
  quantity: string | undefined;
  note: string | undefined;
  addedBy: string | undefined;
  aisle: Aisle | undefined;
  aisleName: string | undefined;
  mode: ItemRowMode;
  checkPlacement: CheckPlacement;
  checked: boolean;
  check: boolean;
  separator: boolean;
  disabled: boolean;
};

const meta: Meta<ItemRowArgs> = {
  title: 'Lists/ItemRow',
  parameters: {
    docs: {
      description: {
        component: `The checkable item row of the list: one pressable row with a round box, the name, an optional sub-line and the quantity.

#### When to use

* For rows inside an aisle band or a card without padding: the list, the finish screen and the add-recipe sheet.
* With \`checkPlacement="end"\` to put the box after the quantity.
* With \`mode="pick"\` to choose rows without crossing them out (the add-recipe sheet), and \`mode="static"\` on a \`<div ui-item-row>\` for a read-only row.

#### When not to use

* For a settings or navigation row: use a list row.
* For an item already in the cart: use a sticker.

#### Accessibility

* The whole row is a \`<button aria-pressed>\`: Enter and Space toggle it, and the box inside is decorative. A static row is a \`<div ui-item-row>\` with no role and no pressed state: a div host is always static, and \`mode="static"\` is meant for it.
* The sub-line comes from \`note\`, then \`addedBy\`, then the aisle: the aisle colour is always followed by its name.
* A checked row in take mode mutes and strikes the name through, so the state never rests on colour alone.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiItemRow] })],
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm">
  <button ui-item-row [name]="name" [quantity]="quantity" [note]="note" [addedBy]="addedBy" [aisle]="aisle" [aisleName]="aisleName" [mode]="mode" [checkPlacement]="checkPlacement" [(checked)]="checked" [check]="check" [separator]="separator" [disabled]="disabled"></button>
</div>`,
  }),
  args: {
    name: 'Pommes de terre',
    quantity: '1,2 kg',
    note: 'Pour le gratin',
    addedBy: undefined,
    aisle: undefined,
    aisleName: undefined,
    mode: 'take',
    checkPlacement: 'start',
    checked: false,
    check: true,
    separator: false,
    disabled: false,
  },
  argTypes: {
    name: { control: 'text', description: 'Item name.' },
    quantity: { control: 'text', description: 'Quantity, tabular, after the name.' },
    note: { control: 'text', description: 'Sub-line, wins over the author and the aisle.' },
    addedBy: { control: 'text', description: 'Shows a small avatar and "Ajouté par X" when there is no note.' },
    aisle: {
      control: 'select',
      options: [undefined, ...AISLE_KEYS],
      description: 'With no note and no author, the sub-line shows the aisle dot and name.',
    },
    aisleName: { control: 'text', description: 'Full aisle name for that sub-line.' },
    mode: {
      control: 'select',
      options: [...ITEM_ROW_MODES],
      description:
        'Take strikes a checked row through, pick only marks it, static is a plain row with no box and no press (use a div host).',
    },
    checkPlacement: {
      control: 'select',
      options: [...CHECK_PLACEMENTS],
      description: 'Box before the name (start) or after the quantity (end).',
    },
    checked: { control: 'boolean', description: 'Two-way bound value, toggled by a press on the row.' },
    check: { control: 'boolean', description: 'Shows the decorative box.' },
    separator: { control: 'boolean', description: 'Dashed rule on top of the row.' },
    disabled: { control: 'boolean', description: 'Native disabled attribute.' },
  },
};

export default meta;
type Story = StoryObj<ItemRowArgs>;

export const Default: Story = {};

export const Checked: Story = {
  args: { checked: true },
};

export const AddedBy: Story = {
  args: { name: 'Bananes', quantity: '×6', note: undefined, addedBy: 'Sam' },
};

export const WithAisle: Story = {
  args: { name: 'Beurre doux', quantity: '250 g', note: undefined, aisle: 'r-frais' },
};

export const BoxAtEnd: Story = {
  args: { checkPlacement: 'end', note: undefined, checked: true },
};

export const Pick: Story = {
  args: { mode: 'pick', checked: true },
};

export const Static: Story = {
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm">
  <div ui-item-row [name]="name" [quantity]="quantity" [note]="note" [mode]="mode" [separator]="separator"></div>
</div>`,
  }),
  args: { mode: 'static', name: 'Beurre doux', quantity: '250 g', note: undefined },
};

export const NoBox: Story = {
  args: { check: false },
};

export const WithSeparator: Story = {
  args: { separator: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const TogglesOnPress: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole('button', { name: /Pommes de terre/ });

    await userEvent.click(row);
    await expect(row).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(row);
    await expect(row).toHaveAttribute('aria-pressed', 'false');
  },
};
