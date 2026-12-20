import { AISLE_KEYS, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { PRESENCE_TONES, type PresenceTone, UiPresence } from './presence';

type PresenceArgs = {
  who: string;
  whoTone: PresenceTone;
  item: string | undefined;
  aisle: Aisle | undefined;
  aisleName: string | undefined;
  ago: string | undefined;
};

const meta: Meta<PresenceArgs> = {
  title: 'Feedback/Presence',
  parameters: {
    docs: {
      description: {
        component: `The line under the list title that says who is shopping and the last item they took.

#### When to use

* In the shopping state, under the title, next to the counter of items left.
* With \`item\`, \`aisle\` and \`ago\` once something has been taken.

#### When not to use

* For a transient event: use a toast.
* For the running timer: use the course banner.

#### Accessibility

* It reads as one sentence: "Sam fait les courses", then "A pris Beurre doux au rayon Frais, il y a 1 min".
* The aisle dot is decorative and only drawn next to the aisle name, never alone.
* The small avatar is hidden from assistive technology: the name is in the text.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiPresence] })],
  render: (args) => ({
    props: args,
    template: `<ui-presence [who]="who" [whoTone]="whoTone" [item]="item" [aisle]="aisle" [aisleName]="aisleName" [ago]="ago" />`,
  }),
  args: {
    who: 'Sam',
    whoTone: 'other',
    item: 'Beurre doux',
    aisle: 'r-frais',
    aisleName: undefined,
    ago: '1 min',
  },
  argTypes: {
    who: { control: 'text', description: 'Name of who is shopping.' },
    whoTone: { control: 'select', options: [...PRESENCE_TONES], description: 'Avatar tone.' },
    item: { control: 'text', description: 'Last item taken, "A pris ...".' },
    aisle: {
      control: 'select',
      options: [undefined, ...AISLE_KEYS],
      description: 'Aisle token name, draws a dot next to the aisle name.',
    },
    aisleName: { control: 'text', description: 'Full aisle name, defaults to the name of the aisle.' },
    ago: { control: 'text', description: 'Time since, "il y a ...".' },
  },
};

export default meta;
type Story = StoryObj<PresenceArgs>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText('Sam fait les courses')).toBeInTheDocument();
    await expect(canvas.getByText('Frais')).toBeInTheDocument();
  },
};

export const WhoOnly: Story = {
  args: { item: undefined, aisle: undefined, ago: undefined },
};

export const Self: Story = {
  args: { who: 'Alex', whoTone: 'self' },
};

export const ItemOnly: Story = {
  args: { aisle: undefined, ago: undefined },
};

export const CustomAisleName: Story = {
  args: { aisleName: 'Crèmerie' },
};
