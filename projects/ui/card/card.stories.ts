import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { CARD_PADDINGS, CARD_SIZES, type CardPadding, type CardSize, UiCard } from './card';

type CardArgs = {
  size: CardSize;
  padding: CardPadding;
  label: string;
  onClick: () => void;
};

const meta: Meta<CardArgs> = {
  title: 'Lists/Card',
  parameters: {
    docs: {
      description: {
        component: `The solid die-cut surface: card fill, a ring in the die colour and a hard offset shadow, optionally pressable as a link or a button.

#### When to use

* To group content or rows, with \`padding="none"\` for rows that clip to the radius.
* As \`<a ui-card href>\` or \`<button ui-card>\` for a pressable summary such as a recipe card.

#### When not to use

* For a coloured aisle section: use an aisle band.
* For floating chrome such as a tab bar: that is glass, not a card.

#### Accessibility

* The host element decides the semantics: a \`div\` or \`section\` is static and never moves, an \`a\` or \`button\` presses 3px 4px and is focusable.
* Give a \`section\` card an accessible name with \`aria-label\` or \`aria-labelledby\`.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiCard] })],
  render: (args) => ({
    props: args,
    template: `<div ui-card [size]="size" [padding]="padding">{{ label }}</div>`,
  }),
  args: {
    size: 'm',
    padding: 'm',
    label: 'Curry de pois chiches',
    onClick: fn(),
  },
  argTypes: {
    size: { control: 'select', options: [...CARD_SIZES], description: 'Relief: lift (m) or lift-l (l).' },
    padding: {
      control: 'select',
      options: [...CARD_PADDINGS],
      description: 'Inner padding (m) or none, which also clips rows to the radius.',
    },
    label: { control: 'text', description: 'Story-only text projected inside the card.' },
    onClick: { action: 'onClick', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<CardArgs>;

export const Default: Story = {};

export const Large: Story = {
  args: { size: 'l' },
};

export const OnSection: Story = {
  render: (args) => ({
    props: args,
    template: `<section ui-card aria-label="Suggestions" [size]="size" [padding]="padding">{{ label }}</section>`,
  }),
};

export const AsLink: Story = {
  render: (args) => ({
    props: args,
    template: `<a ui-card href="#recette" [size]="size" [padding]="padding">{{ label }}</a>`,
  }),
};

export const AsButton: Story = {
  render: (args) => ({
    props: args,
    template: `<button ui-card [size]="size" [padding]="padding" (click)="onClick()">{{ label }}</button>`,
  }),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: args.label }));

    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};
