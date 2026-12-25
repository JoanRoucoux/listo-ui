import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { UiStepper } from './stepper';

type StepperArgs = {
  value: number;
  label: string;
  min: number;
  max: number | undefined;
  step: number;
  unit: string | undefined;
  decrementIcon: 'minus' | 'trash';
  decrementLabel: string;
  incrementLabel: string;
  block: boolean;
  format: ((value: number) => string) | undefined;
};

const meta: Meta<StepperArgs> = {
  title: 'Forms/Stepper',
  parameters: {
    docs: {
      description: {
        component: `The minus, value and plus control for quantities and servings.

#### When to use

* A quantity with a unit on a sheet: \`block\`, with \`step\` set by unit (1 for pièces, 50 for g, 0.25 for kg).
* A thing already on a list, in its row: \`min\` 0 and the \`trash\` icon once the next step removes it.
* Servings on a recipe: inline, with the portion labels.

#### When not to use

* For a choice among a few fixed values: use a segmented control. For free text: use a field.
* For unit logic: the component only steps, it never converts.

#### Accessibility

* The group is named by \`label\` ("Portions"), and each button by \`decrementLabel\` and \`incrementLabel\`: say what changes, not "Moins".
* The value sits in a polite live region, so each step is announced. Decimals use a comma.
* A button disables at the bounds, so a person never steps past \`min\` or \`max\`.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiStepper] })],
  render: (args) => ({
    props: args,
    template: `<ui-stepper [(value)]="value" [label]="label" [min]="min" [max]="max" [step]="step" [unit]="unit" [decrementIcon]="decrementIcon" [decrementLabel]="decrementLabel" [incrementLabel]="incrementLabel" [format]="format" [block]="block" />`,
  }),
  args: {
    value: 4,
    label: 'Portions',
    min: 1,
    max: undefined,
    step: 1,
    unit: 'portions',
    decrementIcon: 'minus',
    decrementLabel: 'Une portion de moins',
    incrementLabel: 'Une portion de plus',
    block: false,
    format: undefined,
  },
  argTypes: {
    value: { control: 'number', description: 'Two-way bound value; falls back to min when unset.' },
    label: { control: 'text', description: 'Required accessible name of the group.' },
    min: { control: 'number', description: 'Lower bound: minus disables below it.' },
    max: { control: 'number', description: 'Upper bound: plus disables above it. Unbounded when unset.' },
    step: { control: 'number', description: 'Increment, set to the grain of the unit.' },
    unit: { control: 'text', description: 'Small text under the value.' },
    format: {
      control: false,
      description:
        'Function from the value to the displayed figure, read inside the live region. Defaults to a comma decimal.',
    },
    decrementIcon: {
      control: 'inline-radio',
      options: ['minus', 'trash'],
      description: 'Icon of the minus button: trash when the next step removes the thing.',
    },
    decrementLabel: { control: 'text', description: 'Accessible name of the minus button.' },
    incrementLabel: { control: 'text', description: 'Accessible name of the plus button.' },
    block: { control: 'boolean', description: 'Full width, centered, with a wider value.' },
  },
};

export default meta;
type Story = StoryObj<StepperArgs>;

export const Default: Story = {};

export const Block: Story = {
  args: {
    block: true,
    value: 500,
    min: 0,
    step: 50,
    unit: 'g',
    label: 'Poids',
    decrementLabel: 'Moins',
    incrementLabel: 'Plus',
  },
};

export const Decimals: Story = {
  args: { value: 0.5, min: 0, step: 0.25, unit: 'kg', label: 'Poids', decrementLabel: 'Moins', incrementLabel: 'Plus' },
};

export const Formatted: Story = {
  args: { value: 4, min: 1, unit: undefined, label: 'Portions', format: (value: number) => value + ' pers.' },
};

export const RemovesNext: Story = {
  args: {
    value: 1,
    min: 0,
    unit: undefined,
    label: 'Bananes',
    decrementIcon: 'trash',
    decrementLabel: 'Retirer Bananes',
    incrementLabel: 'Plus',
  },
};

export const AtBounds: Story = {
  args: { value: 2, min: 2, max: 2 },
};

export const StepsOnClick: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: args.incrementLabel }));

    await expect(canvas.getByText(String(args.value + 1))).toBeInTheDocument();
  },
};
