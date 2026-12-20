import { AISLE_KEYS, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import {
  STICKER_BADGE_SHAPES,
  STICKER_BADGE_SIZES,
  STICKER_BADGE_TONES,
  type StickerBadgeShape,
  type StickerBadgeSize,
  type StickerBadgeTone,
  UiStickerBadge,
} from './sticker-badge';

type StickerBadgeArgs = {
  title: string;
  caption: string | undefined;
  earned: boolean;
  aisle: Aisle | undefined;
  tone: StickerBadgeTone;
  shape: StickerBadgeShape;
  size: StickerBadgeSize;
  fresh: boolean;
  label: string | undefined;
  onClick: () => void;
};

const meta: Meta<StickerBadgeArgs> = {
  title: 'Data display/StickerBadge',
  parameters: {
    docs: {
      description: {
        component: `A sticker of the household album: earned in colour with a die-cut ring, or locked as a dashed outline.

#### When to use

* For the album grid (\`size="m"\`, the caption is the date or the progress) and the detail of a sticker (\`size="l"\`).
* For a new sticker in the end-of-shopping recap (\`size="s"\`, \`fresh\`).
* On \`<button ui-sticker-badge>\` to open it, \`<div ui-sticker-badge>\` otherwise.

#### When not to use

* For an item taken in the cart: use a sticker.
* For a count or a status: use a badge.

#### Accessibility

* A button is named by its content and a hidden state ("Première liste 15 nov. obtenu", "10 semaines 3 sur 10 à débloquer"), with \`label\` replacing the state word; a static badge with \`label\` is an image of that name; the face presses, not the caption.
* A locked sticker is told by its dashed outline and muted text, and by its name, never by colour alone.
* \`fresh\` plays a short slap only when earned, which reduced motion turns off.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiStickerBadge] })],
  render: (args) => ({
    props: args,
    template: `<button ui-sticker-badge [title]="title" [caption]="caption" [earned]="earned" [aisle]="aisle" [tone]="tone" [shape]="shape" [size]="size" [fresh]="fresh" [label]="label" (click)="onClick()"></button>`,
  }),
  args: {
    title: 'Première liste',
    caption: '15 nov.',
    earned: true,
    aisle: undefined,
    tone: 'mark',
    shape: 'round',
    size: 'm',
    fresh: false,
    label: undefined,
    onClick: fn(),
  },
  argTypes: {
    title: { control: 'text', description: 'Title inside the sticker, in the display face.' },
    caption: { control: 'text', description: 'Under the sticker: date earned, or what is left to do.' },
    earned: { control: 'boolean', description: 'False draws a dashed, muted outline.' },
    aisle: {
      control: 'select',
      options: [undefined, ...AISLE_KEYS],
      description: 'Fill colour, which wins over the tone.',
    },
    tone: { control: 'select', options: [...STICKER_BADGE_TONES], description: 'Fill when there is no aisle.' },
    shape: { control: 'select', options: [...STICKER_BADGE_SHAPES], description: 'Round disc or pill.' },
    size: { control: 'select', options: [...STICKER_BADGE_SIZES], description: 'Recap (s), album (m), detail (l).' },
    fresh: { control: 'boolean', description: 'Plays slap when earned.' },
    label: {
      control: 'text',
      description:
        'On a button, replaces the hidden state word (obtenu, à débloquer) read after its content. On a static div, becomes its image name.',
    },
    onClick: { action: 'onClick', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<StickerBadgeArgs>;

export const Default: Story = {};

export const OnAisle: Story = {
  args: { aisle: 'r-fl', fresh: true },
};

export const Accent: Story = {
  args: { tone: 'accent', title: 'Série de 4' },
};

export const Locked: Story = {
  render: (args) => ({
    props: args,
    template: `<button ui-sticker-badge [title]="title" [caption]="caption" [earned]="earned" [shape]="shape" [size]="size"></button>`,
  }),
  args: { title: '10 semaines', caption: '3 sur 10', earned: false, shape: 'pill' },
};

export const Large: Story = {
  args: { size: 'l', shape: 'pill', title: 'Chef de rayon' },
};

export const Static: Story = {
  render: (args) => ({
    props: args,
    template: `<div ui-sticker-badge [title]="title" [caption]="caption" [size]="size"></div>`,
  }),
  args: { size: 's', caption: undefined },
};

export const StaticLabelled: Story = {
  render: (args) => ({
    props: args,
    template: `<div ui-sticker-badge [title]="title" [caption]="caption" [size]="size" [label]="label"></div>`,
  }),
  args: { size: 's', caption: '15 nov.', label: 'Première liste, obtenue le 15 novembre' },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('img', { name: args.label })).toBeInTheDocument();
  },
};

export const EmitsClicks: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: /^Première liste\s+15 nov\.\s+obtenu$/ }));

    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};
