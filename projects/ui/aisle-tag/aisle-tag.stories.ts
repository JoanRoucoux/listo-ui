import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { AISLES, AISLE_KEYS, AISLE_TAG_VARIANTS, type Aisle, type AisleTagVariant, UiAisleTag } from './aisle-tag';

type AisleTagArgs = {
  aisle: Aisle;
  aisleName: string | undefined;
  variant: AisleTagVariant;
  position: number | undefined;
};

const meta: Meta<AisleTagArgs> = {
  title: 'Data display/AisleTag',
  parameters: {
    docs: {
      description: {
        component: `Marks a store aisle with its colour and always with its full name, as a dot, a disc or a filled plate.

#### When to use

* \`dot\` for an inline aisle mention or a search hit, \`disc\` in an aisle picker, \`plate\` for a filled chip carrying the name.
* \`disc\` with \`position\` on the aisle order screen only, the one place where a number stands for an aisle.

#### When not to use

* To head a section of items: use an aisle band.
* To show an aisle by colour or number alone.

#### Accessibility

* The marker is \`aria-hidden\` and the name is always in the text, so the colour never carries the meaning alone.
* A numbered disc announces "Position N," before the name, in visually hidden text.
* The name defaults from \`AISLES\`: pass \`aisleName\` only to translate or shorten it.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiAisleTag] })],
  render: (args) => ({
    props: args,
    template: `<ui-aisle-tag [aisle]="aisle" [aisleName]="aisleName" [variant]="variant" [position]="position" />`,
  }),
  args: {
    aisle: 'r-frais',
    aisleName: undefined,
    variant: 'dot',
    position: undefined,
  },
  argTypes: {
    aisle: { control: 'select', options: [...AISLE_KEYS], description: 'Aisle token name, which sets the colour.' },
    aisleName: { control: 'text', description: 'Full aisle name. Leave empty to take it from AISLES.' },
    variant: { control: 'select', options: [...AISLE_TAG_VARIANTS], description: 'Dot, disc or filled plate.' },
    position: {
      control: { type: 'number', min: 1, max: 12 },
      description: 'Number inside a disc, for the aisle order screen only.',
    },
  },
};

export default meta;
type Story = StoryObj<AisleTagArgs>;

export const Default: Story = {};

export const Disc: Story = {
  args: { variant: 'disc', aisle: 'r-fl' },
};

export const NumberedDisc: Story = {
  args: { variant: 'disc', aisle: 'r-epi', position: 3 },
};

export const Plate: Story = {
  args: { variant: 'plate', aisle: 'r-surg' },
};

export const EveryAisle: Story = {
  render: () => ({
    props: { aisles: AISLE_KEYS },
    template: `<ul class="m-0 flex list-none flex-col gap-(--space-3) p-0">
  @for (aisle of aisles; track aisle) {
    <li><ui-aisle-tag variant="plate" [aisle]="aisle" /></li>
  }
</ul>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    for (const name of Object.values(AISLES)) {
      await expect(canvas.getByText(name)).toBeVisible();
    }
  },
};
