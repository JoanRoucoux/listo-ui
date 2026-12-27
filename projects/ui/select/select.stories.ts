import { AISLES, AISLE_KEYS, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { type SelectOption, UiSelect } from './select';

type SelectArgs = {
  label: string;
  options: SelectOption[];
  value: string;
  tone: Aisle | undefined;
  disabled: boolean;
  valueChange: (value: string) => void;
};

const OPTIONS: SelectOption[] = AISLE_KEYS.map((value) => ({ value, label: AISLES[value] }));

const meta: Meta<SelectArgs> = {
  title: 'Forms/Select',
  parameters: {
    docs: {
      description: {
        component: `The labelled choice of one value in a long or closed list, opened with the picker of the phone.

#### When to use

* For one value among more than four, inside a form or a sheet: the aisle, or the way an article is counted.

#### When not to use

* For two to four short values: use a segmented control.
* For free text: use a field.

#### Accessibility

* A native \`<select>\` tied to its label: the keyboard and a screen reader use the picker of the platform.
* The aisle dot (\`tone\`) is decorative: the chosen label says the same in words.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiSelect] })],
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm"><ui-select [label]="label" [options]="options" [value]="value" [tone]="tone" [disabled]="disabled" (valueChange)="valueChange($event)" /></div>`,
  }),
  args: {
    label: 'Rayon',
    options: OPTIONS,
    value: 'r-frais',
    tone: undefined,
    disabled: false,
    valueChange: fn(),
  },
  argTypes: {
    label: { control: 'text', description: 'Above the field, tied to it.' },
    options: { control: 'object', description: 'Value and label of each choice, in the order shown.' },
    value: { control: 'text', description: 'Two-way model: the value of the chosen option.' },
    tone: { control: 'select', options: [undefined, ...AISLE_KEYS], description: 'Aisle dot before the value.' },
    disabled: { control: 'boolean', description: 'Native disabled attribute: dimmed, out of the tab order.' },
    valueChange: { action: 'valueChange', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<SelectArgs>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox', { name: 'Rayon' });

    await expect(select).toHaveValue('r-frais');
    await userEvent.selectOptions(select, 'r-epi');

    await expect(args.valueChange).toHaveBeenCalledWith('r-epi');
  },
};

export const WithTone: Story = {
  args: { tone: 'r-frais' },
};

export const Disabled: Story = {
  args: { disabled: true },
};
