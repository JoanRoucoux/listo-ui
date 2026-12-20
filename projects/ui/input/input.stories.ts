import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { UiInput } from './input';

type InputArgs = {
  type: string;
  placeholder: string;
  disabled: boolean;
};

const meta: Meta<InputArgs> = {
  title: 'Forms/Input',
  parameters: {
    docs: {
      description: {
        component: `The native text input styled for the Field wrapper. The host stays a plain \`<input>\`, so every forms flavor and every native attribute keeps working.

#### When to use

* Inside a \`ui-field\`, which draws the 56px card, the outline, the leading icon and the clear button around it.
* For a single line of free text: a search, a store name, a recipe link.

#### When not to use

* On its own: it has no box of its own, so it needs the field around it.
* For a choice among a few options: use a segmented control or chips.

#### Accessibility

* Every input needs an accessible name: wrap it in a \`ui-field\`, or set \`aria-label\`.
* \`autocomplete\` is \`off\` unless you set it.
* The focus ring is drawn by the field around the whole box; the input itself keeps a transparent outline so forced colors still show focus.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiInput] })],
  render: (args) => ({
    props: args,
    template: `<div class="flex h-(--field) items-center rounded-(--radius-tile) bg-(--card) px-(--space-4) shadow-(--outline)"><input ui-input [type]="type" [placeholder]="placeholder" [disabled]="disabled" aria-label="Exemple" /></div>`,
  }),
  args: {
    type: 'text',
    placeholder: 'Nouveau magasin',
    disabled: false,
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'search', 'url', 'email', 'password'],
      description: 'Native input type, which drives the mobile keyboard and browser validation.',
    },
    placeholder: { control: 'text', description: 'Hint shown while empty. It never replaces a label.' },
    disabled: { control: 'boolean', description: 'Native disabled attribute.' },
  },
};

export default meta;
type Story = StoryObj<InputArgs>;

export const Default: Story = {};

export const Disabled: Story = {
  args: { disabled: true },
};

export const AcceptsTyping: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Exemple' });

    await userEvent.type(input, 'Auchan');

    await expect(input).toHaveValue('Auchan');
  },
};
