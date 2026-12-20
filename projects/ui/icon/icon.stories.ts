import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { ICON_NAMES, type IconName, UiIcon } from './icon';

type IconArgs = {
  name: IconName;
  size: number;
  strokeWidth: number | undefined;
};

const meta: Meta<IconArgs> = {
  title: 'Brand/Icon',
  parameters: {
    docs: {
      description: {
        component: `One of the stroke glyphs drawn for Listo, by name, on a 24 grid with round caps and joins, painted in \`currentColor\`.

#### When to use

* Inside a control that already carries a text label or an \`aria-label\`: a button, a chip, a field, a row, a tab.
* To reinforce a word, never to replace it.

#### When not to use

* Alone, as the only way to say something: icons are decorative.
* For a glyph that is not in \`ICON_NAMES\`. Draw it on the same grid instead of taking it from an emoji or an icon font.

#### Accessibility

* The svg is \`aria-hidden\` and not focusable: an icon-only control must carry its own \`aria-label\`.
* The colour comes from the parent text colour, so contrast is the parent's to keep.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiIcon] })],
  render: (args) => ({
    props: args,
    template: `<ui-icon [name]="name" [size]="size" [strokeWidth]="strokeWidth" />`,
  }),
  args: {
    name: 'search',
    size: 24,
    strokeWidth: undefined,
  },
  argTypes: {
    name: {
      control: 'select',
      options: [...ICON_NAMES],
      description: 'Glyph to draw. An unknown name renders nothing.',
    },
    size: { control: { type: 'number', min: 12, max: 64 }, description: 'Pixel size on the 24 grid.' },
    strokeWidth: {
      control: { type: 'number', min: 1, max: 6, step: 0.1 },
      description:
        'Stroke width. Leave empty for the width of the glyph: 3 for arrows and signs, 2.2 to 2.8 for pictograms.',
    },
  },
};

export default meta;
type Story = StoryObj<IconArgs>;

export const Default: Story = {};

export const Filled: Story = {
  args: { name: 'list-filled' },
};

export const Heavy: Story = {
  args: { name: 'check', size: 48, strokeWidth: 5 },
};

export const AllGlyphs: Story = {
  render: () => ({
    props: { names: ICON_NAMES },
    template: `<ul class="m-0 flex list-none flex-wrap gap-(--space-4) p-0">
  @for (name of names; track name) {
    <li class="flex w-28 flex-col items-center gap-(--space-2) type-small"><ui-icon [name]="name" [size]="32" />{{ name }}</li>
  }
</ul>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText('alert-circle')).toBeVisible();
    await expect(canvas.getAllByRole('listitem')).toHaveLength(ICON_NAMES.length);
  },
};
