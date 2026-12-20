import { AISLE_KEYS, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { BADGE_SIZES, BADGE_TONES, type BadgeSize, type BadgeTone, UiBadge } from './badge';

type BadgeArgs = {
  count: number | undefined;
  done: boolean;
  tone: BadgeTone;
  size: BadgeSize;
  aisle: Aisle | undefined;
  label: string | undefined;
};

const meta: Meta<BadgeArgs> = {
  title: 'Data display/Badge',
  parameters: {
    docs: {
      description: {
        component: `The small pill that carries a count or a check: the lime number of a recipe pill, the ink count of an aisle band.

#### When to use

* The ingredients still to take of a recipe, or a check once all are taken.
* The count of an aisle band, with the aisle colour on the figure.
* A neutral count on a card.

#### When not to use

* For a named aisle marker: use an aisle tag.
* For a big number in a header: use a counter.

#### Accessibility

* A bare number means nothing to a screen reader: give \`label\` whenever the badge stands alone, which makes it an image with that name.
* The badge is never lifted, since it sits on a surface that already is.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiBadge] })],
  render: (args) => ({
    props: args,
    template: `<ui-badge [count]="count" [done]="done" [tone]="tone" [size]="size" [aisle]="aisle" [label]="label" />`,
  }),
  args: {
    count: 4,
    done: false,
    tone: 'mark',
    size: 's',
    aisle: undefined,
    label: '4 ingrédients à prendre',
  },
  argTypes: {
    count: { control: 'number', description: 'The figure, in tabular numbers.' },
    done: { control: 'boolean', description: 'Shows a check instead of the figure.' },
    tone: {
      control: 'select',
      options: [...BADGE_TONES],
      description: 'Mark (lime), ink (aisle ink) or card (outlined).',
    },
    size: { control: 'select', options: [...BADGE_SIZES], description: 'Height: 28px (s) or 32px (m).' },
    aisle: {
      control: 'select',
      options: [undefined, ...AISLE_KEYS],
      description: 'Aisle token name: on the ink tone the figure takes the aisle colour.',
    },
    label: { control: 'text', description: 'Accessible name: the badge becomes an image with that name.' },
  },
};

export default meta;
type Story = StoryObj<BadgeArgs>;

export const Default: Story = {};

export const Done: Story = {
  args: { done: true, label: 'Tous les ingrédients sont pris' },
};

export const InkOnAisle: Story = {
  args: { count: 5, tone: 'ink', size: 'm', aisle: 'r-frais', label: '5 articles à prendre' },
};

export const Card: Story = {
  args: { tone: 'card', label: '12 articles', count: 12 },
};

export const ExposesItsLabel: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('img', { name: args.label })).toHaveTextContent('4');
  },
};
