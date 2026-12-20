import { AISLES, AISLE_KEYS, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { UiAisleBand } from './aisle-band';

type AisleBandArgs = {
  aisle: Aisle;
  aisleName: string | undefined;
  count: number | undefined;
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
* Without rows, as a section header: the card shrinks to the header.

#### When not to use

* For a plain group of content: use a card.
* For an aisle marker inside a line: use an aisle tag.

#### Accessibility

* It is a \`section\` labelled by its \`h2\`, so each aisle is a region with the aisle name.
* The count badge is named "2 articles à prendre": the number is never alone.
* The header text is \`--r-ink\` on the aisle fill, which holds 4.5:1 on every aisle.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiAisleBand] })],
  render: (args) => ({
    props: args,
    template: `<ui-aisle-band [aisle]="aisle" [aisleName]="aisleName" [count]="count">${ROWS}</ui-aisle-band>`,
  }),
  args: {
    aisle: 'r-frais',
    aisleName: undefined,
    count: 2,
  },
  argTypes: {
    aisle: { control: 'select', options: AISLE_KEYS, description: 'Aisle token name, fills the header.' },
    aisleName: { control: 'text', description: 'Full aisle name, defaults to the name of the aisle.' },
    count: { control: 'number', description: 'Items left, shown in an ink badge. Leave empty for no badge.' },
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
