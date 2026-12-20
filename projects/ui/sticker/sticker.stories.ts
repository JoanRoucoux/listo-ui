import { AISLE_KEYS, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { STICKER_TAKEN_BY_TONES, type StickerTakenByTone, UiSticker } from './sticker';

type StickerArgs = {
  aisle: Aisle;
  name: string;
  quantity: string | undefined;
  takenBy: string | undefined;
  takenByTone: StickerTakenByTone;
  fresh: boolean;
  onToggled: () => void;
};

const meta: Meta<StickerArgs> = {
  title: 'Data display/Sticker',
  parameters: {
    docs: {
      description: {
        component: `A taken item in the "Dans le caddie" section: an aisle-coloured die-cut pill you tap to put the item back on the list.

#### When to use

* For items already in the cart, grouped under "Dans le caddie".
* With \`takenBy\` when another member took it.

#### When not to use

* For an item still to take: use an item row.
* For a badge earned in the album: use a sticker badge.

#### Accessibility

* It is a real \`<button>\` read as "Remettre Beurre doux sur la liste" (visible name plus hidden words): an action, so no pressed state.
* The check disc is decorative, and the avatar is named "Pris par Sam".
* \`fresh\` plays a short slap on appearance, which reduced motion turns off.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiSticker] })],
  render: (args) => ({
    props: args,
    template: `<button ui-sticker [aisle]="aisle" [name]="name" [quantity]="quantity" [takenBy]="takenBy" [takenByTone]="takenByTone" [fresh]="fresh" (toggled)="onToggled()"></button>`,
  }),
  args: {
    aisle: 'r-frais',
    name: 'Beurre doux',
    quantity: undefined,
    takenBy: undefined,
    takenByTone: 'other',
    fresh: false,
    onToggled: fn(),
  },
  argTypes: {
    aisle: { control: 'select', options: AISLE_KEYS, description: 'Aisle token name, fills the pill.' },
    name: { control: 'text', description: 'Item name.' },
    quantity: { control: 'text', description: 'Quantity, after the name.' },
    takenBy: { control: 'text', description: 'Name of who took it, shown as a small avatar.' },
    takenByTone: { control: 'select', options: [...STICKER_TAKEN_BY_TONES], description: 'Avatar tone.' },
    fresh: { control: 'boolean', description: 'Plays the slap animation on appearance.' },
    onToggled: { action: 'toggled', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<StickerArgs>;

export const Default: Story = {};

export const WithQuantity: Story = {
  args: { aisle: 'r-fl', name: 'Pommes de terre', quantity: '1,2 kg', fresh: true },
};

export const TakenBy: Story = {
  args: { takenBy: 'Sam' },
};

export const TakenBySelf: Story = {
  args: { aisle: 'r-epi', name: 'Pâtes', takenBy: 'Alex', takenByTone: 'self' },
};

export const EmitsToggled: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: /^Remettre\s+Beurre doux\s+sur la liste$/ }));

    await expect(args.onToggled).toHaveBeenCalledTimes(1);
  },
};
