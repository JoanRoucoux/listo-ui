import { ICON_NAMES, type IconName } from '@joanroucoux/listo-ui/icon';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { BUTTON_SIZES, BUTTON_VARIANTS, type ButtonSize, type ButtonVariant, UiButton } from './button';

type ButtonArgs = {
  variant: ButtonVariant;
  size: ButtonSize;
  block: boolean;
  icon: IconName | undefined;
  detail: string | undefined;
  disabled: boolean;
  label: string;
  onClick: () => void;
};

const meta: Meta<ButtonArgs> = {
  title: 'Actions/Button',
  parameters: {
    docs: {
      description: {
        component: `The pill for every action a person triggers, from the pink primary at the bottom of a screen to a compact outline action in a row.

#### When to use

- \`primary\` for the main action of a screen or sheet, \`secondary\` for the alternative next to it, \`ink\` for a strong action that is not "act", \`mark\` for a "done" action, \`danger\` for the one button that confirms a loss without undo, \`danger-text\` to sign out, remove or delete without making it the heaviest button.
- With \`detail\` to say what the action covers ("9 articles", "pas à pas"), on a large button.
- On an \`<a ui-button>\` for navigation that looks like a button.

#### When not to use

- More than one \`primary\` per screen or sheet: pink means act, nothing else.
- For an icon alone: use an icon button. For a filter or a toggle: use a chip.
- With a label such as "OK": repeat the action with its object, "Ajouter 6 articles".

#### Accessibility

- A \`<button>\` gets focus, activation with Enter and Space and the disabled state from the platform, and is a plain button unless you set \`type\`.
- An \`<a ui-button>\` has no disabled state: remove its \`href\` and set \`aria-disabled="true"\`.
- The icon is decorative: the label stays visible, so the width does not jump.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiButton] })],
  render: (args) => ({
    props: args,
    template: `<button ui-button [variant]="variant" [size]="size" [block]="block" [icon]="icon" [detail]="detail" [disabled]="disabled" (click)="onClick()">{{ label }}</button>`,
  }),
  args: {
    variant: 'primary',
    size: 'l',
    block: false,
    icon: undefined,
    detail: undefined,
    disabled: false,
    label: 'Terminer les courses',
    onClick: fn(),
  },
  argTypes: {
    variant: {
      control: 'select',
      options: [...BUTTON_VARIANTS],
      description:
        'Primary (pink) acts, secondary is outlined, ink is a strong neutral, mark (lime) means done, danger (red) confirms a loss without undo, text is a bare low-emphasis action and danger-text its red twin: both ignore the size.',
    },
    size: { control: 'select', options: [...BUTTON_SIZES], description: 'Large is 58px, medium is 44px.' },
    block: { control: 'boolean', description: 'Full width.' },
    icon: { control: 'select', options: [undefined, ...ICON_NAMES], description: 'Leading icon name.' },
    detail: {
      control: 'text',
      description: 'A second, smaller line under the label: what the action covers. Large size only.',
    },
    disabled: { control: 'boolean', description: 'Native disabled attribute: dimmed, out of the tab order.' },
    label: { control: 'text', description: 'Story-only text projected inside the button.' },
    onClick: { action: 'onClick', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<ButtonArgs>;

export const Default: Story = {};

export const Secondary: Story = {
  args: { variant: 'secondary', label: 'Garder sur la liste' },
};

export const Ink: Story = {
  args: { variant: 'ink', label: 'Cuisiner' },
};

export const Mark: Story = {
  args: { variant: 'mark', label: "J'ai cuisiné" },
};

export const Danger: Story = {
  args: { variant: 'danger', label: 'Se déconnecter' },
};

export const Text: Story = {
  args: { variant: 'text', label: 'Plus tard' },
};

export const DangerText: Story = {
  args: { variant: 'danger-text', label: "Supprimer l'article" },
};

export const WithIcon: Story = {
  args: { size: 'm', variant: 'secondary', icon: 'plus', label: 'Ajouter' },
};

export const WithDetail: Story = {
  args: { label: 'Terminer', detail: '9 articles' },
};

export const Block: Story = {
  args: { block: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const AsLink: Story = {
  render: (args) => ({
    props: args,
    template: `<a ui-button [variant]="variant" [size]="size" href="#recette">{{ label }}</a>`,
  }),
  args: { variant: 'ink', label: 'Cuisiner' },
};

export const EmitsClicks: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: args.label }));

    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};
