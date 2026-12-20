import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import {
  SEGMENTED_LAYOUTS,
  type SegmentedLayout,
  type SegmentedOption,
  type SegmentedValue,
  UiSegmented,
} from './segmented';

type SegmentedArgs = {
  options: SegmentedOption[];
  value: SegmentedValue | undefined;
  label: string;
  layout: SegmentedLayout;
};

const THEMES: SegmentedOption[] = [
  { value: 'clair', label: 'Clair' },
  { value: 'sombre', label: 'Sombre' },
  { value: 'auto', label: 'Auto' },
];

const MEALS: SegmentedOption[] = [
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3', disabled: true },
];

const meta: Meta<SegmentedArgs> = {
  title: 'Forms/Segmented',
  parameters: {
    docs: {
      description: {
        component: `The radio group for a short exclusive choice: appearance (Clair, Sombre, Auto) or the number of meals.

#### When to use

* Two to four exclusive options that stay visible: theme, meal count, Midi or Soir.
* \`track\` for joined equal columns, \`pills\` for separate pills.

#### When not to use

* For many options or a multiple selection: use chips with \`toggle\`.
* For a yes or no: use a toggle chip or a button.

#### Accessibility

* A \`radiogroup\` of \`radio\` buttons named by \`label\`, or by \`labelledBy\` when a visible label exists.
* Roving tabindex: only the checked option is a tab stop, the arrow keys move and select, wrapping around and skipping disabled options.
* A disabled option keeps its place at reduced opacity.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiSegmented] })],
  render: (args) => ({
    props: args,
    template: `<ui-segmented [(value)]="value" [options]="options" [label]="label" [layout]="layout" />`,
  }),
  args: {
    options: THEMES,
    value: undefined,
    label: 'Apparence',
    layout: 'track',
  },
  argTypes: {
    options: { control: 'object', description: 'Options: value (string or number), label and an optional disabled.' },
    value: { control: 'text', description: 'Two-way bound selected value; the first option when unset.' },
    label: { control: 'text', description: 'Accessible name of the group.' },
    layout: { control: 'select', options: [...SEGMENTED_LAYOUTS], description: 'Joined track or separate pills.' },
  },
};

export default meta;
type Story = StoryObj<SegmentedArgs>;

export const Default: Story = {};

export const Pills: Story = {
  args: { layout: 'pills', options: MEALS, label: 'Repas' },
};

export const WithValue: Story = {
  args: { value: 'sombre' },
};

export const ArrowKeys: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    canvas.getByRole('radio', { name: 'Clair' }).focus();
    await userEvent.keyboard('{ArrowRight}');

    await expect(canvas.getByRole('radio', { name: 'Sombre' })).toBeChecked();
    await expect(canvas.getByRole('radio', { name: 'Sombre' })).toHaveFocus();
  },
};
