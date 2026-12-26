import { AISLES, AISLE_KEYS, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { UiAisleBand } from './aisle-band';

type AisleBandArgs = {
  aisle: Aisle;
  aisleName: string | undefined;
  count: number | undefined;
  foldable: boolean;
  open: boolean;
  openChange: (open: boolean) => void;
};

const ROWS = `<p class="m-0 border-t-2 border-dashed border-(--rule) p-(--space-4) type-item">Beurre doux</p>
  <p class="m-0 border-t-2 border-dashed border-(--rule) p-(--space-4) type-item">Emmental râpé</p>`;

const meta: Meta<AisleBandArgs> = {
  title: 'Data display/AisleBand',
  parameters: {
    docs: {
      description: {
        component: `The full-colour card of one aisle in the list: a coloured header with the aisle name and the count of items left, and the rows underneath.

#### When to use

* For each aisle section of the shopping list, wrapping item rows.
* With \`foldable\` for a long catalogue: the header folds its rows and sticks to the top. An app with its own strip at the top sets \`--band-top\` to its height, so that the header stays under it (0 by default).
* Without rows, as a section header: the card shrinks to the header.

#### When not to use

* For a plain group of content: use a card.
* For an aisle marker inside a line: use an aisle tag.

#### Accessibility

* It is a \`section\` labelled by its \`h2\`, so each aisle is a region with the aisle name.
* The count badge is named "2 articles à prendre": the number is never alone.
* A foldable header is a button with \`aria-expanded\` inside the heading. Folded rows are \`inert\`.
* The header text is \`--r-ink\` on the aisle fill, which holds 4.5:1 on every aisle.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiAisleBand] })],
  render: (args) => ({
    props: args,
    template: `<ui-aisle-band [aisle]="aisle" [aisleName]="aisleName" [count]="count" [foldable]="foldable" [open]="open" (openChange)="openChange($event)">${ROWS}</ui-aisle-band>`,
  }),
  args: {
    aisle: 'r-frais',
    aisleName: undefined,
    count: 2,
    foldable: false,
    open: true,
    openChange: fn(),
  },
  argTypes: {
    aisle: { control: 'select', options: AISLE_KEYS, description: 'Aisle token name, fills the header.' },
    aisleName: { control: 'text', description: 'Full aisle name, defaults to the name of the aisle.' },
    count: { control: 'number', description: 'Items left, shown in an ink badge. Leave empty for no badge.' },
    foldable: { control: 'boolean', description: 'The header becomes a sticky button that folds the rows.' },
    open: { control: 'boolean', description: 'Two-way model of a foldable band.' },
    openChange: { action: 'openChange', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<AisleBandArgs>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('region', { name: AISLES['r-frais'] })).toBeInTheDocument();
    await expect(canvas.getByRole('img', { name: '2 articles à prendre' })).toBeInTheDocument();
  },
};

export const SingleItem: Story = {
  args: { aisle: 'r-fl', count: 1 },
};

export const NoCount: Story = {
  args: { aisle: 'r-epi', count: undefined },
};

export const HeaderOnly: Story = {
  render: (args) => ({
    props: args,
    template: `<ui-aisle-band [aisle]="aisle" [count]="count"></ui-aisle-band>`,
  }),
  args: { aisle: 'r-surg', count: 3 },
};

export const CustomName: Story = {
  args: { aisle: 'r-frais', aisleName: 'Crèmerie' },
};

export const Foldable: Story = {
  args: { foldable: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const header = canvas.getByRole('button', { name: /Frais/ });

    await userEvent.click(header);

    await expect(header).toHaveAttribute('aria-expanded', 'false');
    await expect(args.openChange).toHaveBeenCalledWith(false);
    await waitFor(() => expect(canvas.getByText('Beurre doux')).not.toBeVisible());
  },
};

export const Folded: Story = {
  args: { foldable: true, open: false },
};

export const StaysUnderTheTopStrip: Story = {
  tags: ['!dev', '!autodocs'],
  args: { foldable: true },
  render: (args) => ({
    props: { ...args, rows: Array.from({ length: 12 }, (_, index) => index + 1) },
    template: `<div data-scroller tabindex="0" aria-label="Articles" role="region" class="h-64 overflow-y-auto" style="--band-top: 24px">
  <ui-aisle-band [aisle]="aisle" [foldable]="foldable" [open]="open">
    @for (row of rows; track row) {
      <p class="type-item m-0 p-(--space-4)">Article {{ row }}</p>
    }
  </ui-aisle-band>
</div>`,
  }),
  play: async ({ canvasElement }) => {
    const scroller = canvasElement.querySelector('[data-scroller]') as HTMLElement;
    const heading = within(canvasElement).getByRole('heading', { level: 2 });

    scroller.scrollTop = 200;

    await expect(Math.round(heading.getBoundingClientRect().top - scroller.getBoundingClientRect().top)).toBe(24);
  },
};
