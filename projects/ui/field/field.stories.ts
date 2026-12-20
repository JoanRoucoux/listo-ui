import { ICON_NAMES, type IconName } from '@joanroucoux/listo-ui/icon';
import { UiInput } from '@joanroucoux/listo-ui/input';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { UiField } from './field';

type FieldArgs = {
  label: string;
  showLabel: boolean;
  icon: IconName | undefined;
  clearable: boolean;
  hint: string;
  error: string;
  placeholder: string;
};

const meta: Meta<FieldArgs> = {
  title: 'Forms/Field',
  parameters: {
    docs: {
      description: {
        component: `The 56px text or search input: a card with an ink outline, an optional leading icon and a clear button, around a projected \`input[ui-input]\`.

#### When to use

* Search (recipes, items): \`icon="search"\` and \`clearable\`.
* A single text entry: a new store name, the household name, a recipe link.
* To show a hint under a control or a validation message.

#### When not to use

* For a choice among a few values: use a segmented control or chips. For a quantity: use a stepper.
* To lay out several controls side by side: a field wraps exactly one input.

#### Accessibility

* The label is always there: visually hidden unless \`showLabel\`, bound to the input through \`for\` and \`id\`. A placeholder is not a label.
* The hint and the error are bound through \`aria-describedby\`. An error sets \`aria-invalid\`, turns the outline to the error token and is announced once, through a polite live region, when the control is touched or when \`error\` changes.
* Focus swaps the outline for a 3px focus ring around the whole box. The clear button is 44px, named "Effacer", and gives focus back to the input.
* A control with the native \`required\` attribute gets a visible marker after the label, hidden from assistive technologies.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiField, UiInput] })],
  render: (args) => ({
    props: args,
    template: `<ui-field [label]="label" [showLabel]="showLabel" [icon]="icon" [clearable]="clearable" [hint]="hint" [error]="error"><input ui-input [placeholder]="placeholder" /></ui-field>`,
  }),
  args: {
    label: 'Nom du magasin',
    showLabel: true,
    icon: undefined,
    clearable: false,
    hint: '',
    error: '',
    placeholder: 'Nouveau magasin',
  },
  argTypes: {
    label: { control: 'text', description: 'Required label, bound to the projected input.' },
    showLabel: { control: 'boolean', description: 'Shows the label above the field; hidden visually otherwise.' },
    icon: { control: 'select', options: [undefined, ...ICON_NAMES], description: 'Leading icon name, drawn at 20px.' },
    clearable: { control: 'boolean', description: 'Trailing "Effacer" button while the input is not empty.' },
    hint: { control: 'text', description: 'Help text shown under the field and read as its description.' },
    error: {
      control: 'text',
      description:
        'Error message. It wins over the control errors, marks the input invalid and draws the error outline.',
    },
    placeholder: { control: 'text', description: 'Story-only placeholder of the projected input.' },
  },
};

export default meta;
type Story = StoryObj<FieldArgs>;

export const Default: Story = {};

export const Search: Story = {
  args: {
    label: 'Chercher une recette',
    showLabel: false,
    icon: 'search',
    clearable: true,
    placeholder: 'Chercher une recette ou un ingrédient',
  },
};

export const WithHint: Story = {
  args: { hint: 'Visible de toute la maison' },
};

export const WithError: Story = {
  args: { error: 'Donne un nom au magasin' },
};

export const Required: Story = {
  render: (args) => ({
    props: args,
    template: `<ui-field [label]="label" [showLabel]="showLabel"><input ui-input [placeholder]="placeholder" required /></ui-field>`,
  }),
};

export const Disabled: Story = {
  render: (args) => ({
    props: args,
    template: `<ui-field [label]="label" [showLabel]="showLabel"><input ui-input [placeholder]="placeholder" disabled /></ui-field>`,
  }),
};

export const ClearsAndRefocuses: Story = {
  args: { label: 'Chercher', showLabel: false, icon: 'search', clearable: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Chercher' });

    await userEvent.type(input, 'curry');
    await userEvent.click(await canvas.findByRole('button', { name: 'Effacer' }));

    await expect(input).toHaveValue('');
    await expect(input).toHaveFocus();
  },
};
