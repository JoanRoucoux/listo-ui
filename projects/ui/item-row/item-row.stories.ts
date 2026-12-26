import { AISLE_KEYS, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { ITEM_ROW_MODES, type ItemRowMode, UiItemRow } from './item-row';

type ItemRowArgs = {
  name: string;
  match: [number, number] | undefined;
  quantity: string | undefined;
  note: string | undefined;
  addedBy: string | undefined;
  aisle: Aisle | undefined;
  aisleName: string | undefined;
  mode: ItemRowMode;
  checked: boolean;
  openable: boolean;
  expanded: boolean | undefined;
  actionLabel: string | undefined;
  disabled: boolean;
  separator: boolean;
  opened: () => void;
  checkedChange: (checked: boolean) => void;
};

const meta: Meta<ItemRowArgs> = {
  title: 'Lists/ItemRow',
  parameters: {
    docs: {
      description: {
        component: `The one row for an article, on every screen: the name, its quantity under it, and one round control at the end. The name opens, the round acts.

#### When to use

- For any article or ingredient inside an aisle band or a card without padding: the list, the articles, the cupboard check, the finish screen and a recipe.
- With \`mode\` to say what the round does: \`take\` strikes the name through, \`pick\` only ticks it, \`add\` puts it on the list, \`keep\` keeps it or crosses it out.

#### When not to use

- For a settings or navigation row: use a list row.
- With a second control or a "more" button: what is not the round lives behind the name, and a swipe row may repeat it.

#### Accessibility

- The round is a \`<button aria-pressed>\` named after what it does ("Prendre Lait", "Mettre Lait sur la liste"), 72px wide by the full height of the row. \`actionLabel\` replaces that name.
- With \`openable\`, the name and its second line are a second button, beside the round and never around it: it emits \`opened\`, and \`expanded\` sets its \`aria-expanded\` when it unfolds in place.
- The second line is the quantity, then \`note\`, or the author, or the aisle: the aisle colour is always followed by its name.
- The host is a plain block: nothing happens on a press outside the two buttons.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiItemRow] })],
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm">
  <ui-item-row [name]="name" [match]="match" [quantity]="quantity" [note]="note" [addedBy]="addedBy" [aisle]="aisle" [aisleName]="aisleName" [mode]="mode" [checked]="checked" (checkedChange)="checkedChange($event)" [openable]="openable" (opened)="opened()" [expanded]="expanded" [actionLabel]="actionLabel" [disabled]="disabled" [separator]="separator" />
</div>`,
  }),
  args: {
    name: 'Pommes de terre',
    match: undefined,
    quantity: '1,2 kg',
    note: 'Pour le gratin',
    addedBy: undefined,
    aisle: undefined,
    aisleName: undefined,
    mode: 'take',
    checked: false,
    openable: false,
    expanded: undefined,
    actionLabel: undefined,
    disabled: false,
    separator: false,
    opened: fn(),
    checkedChange: fn(),
  },
  argTypes: {
    name: { control: 'text', description: 'Item name, wraps.' },
    match: { control: 'object', description: 'Start and end of the searched text, the rest of the name is muted.' },
    quantity: {
      control: 'text',
      description: 'Start of the second line, bold, with a dashed underline when it opens.',
    },
    note: { control: 'text', description: 'After the quantity, wins over the author and the aisle.' },
    addedBy: { control: 'text', description: 'Shows a small avatar and "Ajouté par X" when there is no note.' },
    aisle: {
      control: 'select',
      options: [undefined, ...AISLE_KEYS],
      description: 'With no note and no author, the second line shows the aisle dot and name.',
    },
    aisleName: { control: 'text', description: 'Full aisle name for that line.' },
    mode: { control: 'select', options: [...ITEM_ROW_MODES], description: 'What the round does, static has none.' },
    checked: { control: 'boolean', description: 'Two-way bound value, flipped by a press on the round.' },
    openable: { control: 'boolean', description: 'Makes the text a button that emits `opened`.' },
    expanded: { control: 'boolean', description: '`aria-expanded` of that button, when it unfolds in place.' },
    actionLabel: { control: 'text', description: 'Accessible name of the round.' },
    disabled: { control: 'boolean', description: 'Disables both buttons.' },
    separator: { control: 'boolean', description: 'Dashed rule on top of the row.' },
    opened: { action: 'opened', table: { disable: true } },
    checkedChange: { action: 'checkedChange', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<ItemRowArgs>;

export const Default: Story = {};

export const Checked: Story = {
  args: { checked: true },
};

export const Openable: Story = {
  args: { openable: true },
};

export const AddedBy: Story = {
  args: { name: 'Bananes', quantity: '×6', note: undefined, addedBy: 'Sam' },
};

export const WithAisle: Story = {
  args: { name: 'Beurre doux', quantity: '250 g', note: undefined, aisle: 'r-frais' },
};

export const Searched: Story = {
  args: { name: 'Beurre doux', match: [0, 3], mode: 'add', note: undefined },
};

export const Pick: Story = {
  args: { mode: 'pick' },
};

export const Add: Story = {
  args: { mode: 'add' },
};

export const Keep: Story = {
  args: { mode: 'keep' },
};

export const Static: Story = {
  args: { mode: 'static', name: 'Pois chiches', quantity: '2 boîtes', note: undefined },
};

export const StaticOpenable: Story = {
  args: { mode: 'static', openable: true },
};

export const WithSeparator: Story = {
  args: { separator: true },
};

export const Disabled: Story = {
  args: { disabled: true, openable: true },
};

export const TakesAndOpens: Story = {
  tags: ['!dev', '!autodocs'],
  args: { openable: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const round = canvas.getByRole('button', { name: 'Prendre Pommes de terre' });

    await userEvent.click(round);
    await expect(round).toHaveAttribute('aria-pressed', 'true');
    await expect(args.checkedChange).toHaveBeenCalledTimes(1);
    await expect(args.opened).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole('button', { name: /^Pommes de terre/ }));
    await expect(args.opened).toHaveBeenCalledTimes(1);
    await expect(args.checkedChange).toHaveBeenCalledTimes(1);
  },
};

export const LongNameOnASmallPhone: Story = {
  tags: ['!dev', '!autodocs'],
  args: { name: 'Anticonstitutionnellementanticonstitutionnelle', openable: true },
  render: (args) => ({
    props: { ...args, name: args.name.padEnd(60, 'x') },
    template: `<div class="w-[320px]"><ui-item-row [name]="name" [quantity]="quantity" [openable]="openable" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const row = canvasElement.querySelector('ui-item-row') as HTMLElement;
    const round = within(canvasElement).getByRole('button', { name: /^Prendre / });
    const box = row.getBoundingClientRect();
    const target = round.getBoundingClientRect();

    await expect(box.width).toBe(320);
    await expect(row.scrollWidth).toBe(row.clientWidth);
    await expect(target.width).toBe(72);
    await expect(target.right).toBe(box.right);
    await expect(target.height).toBeGreaterThanOrEqual(box.height - 2);
  },
};
