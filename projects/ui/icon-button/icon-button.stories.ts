import { ICON_NAMES, type IconName } from '@joanroucoux/listo-ui/icon';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { ICON_BUTTON_VARIANTS, type IconButtonVariant, UiIconButton } from './icon-button';

type IconButtonArgs = {
  icon: IconName;
  label: string;
  variant: IconButtonVariant;
  pressed: boolean | undefined;
  disabled: boolean;
  onClick: () => void;
};

const meta: Meta<IconButtonArgs> = {
  title: 'Actions/IconButton',
  parameters: {
    docs: {
      description: {
        component: `The round 44px control for an action that needs no words: back, close, account and toolbar actions.

#### When to use

* Back and close on a screen or sheet: \`outline\`. A quiet header action: \`plain\`. A button lifted over content: \`lift\`. A strong round action or the current state of a toggle: \`ink\`. The main action of a header, such as adding: \`accent\`.
* On an \`<a ui-icon-button>\` when the action is navigation.

#### When not to use

* For a labelled action: use a button. For a filter: use a chip. For a person: use an avatar.
* With a label that does not name the object when two exist: "Retour aux recettes", never "Retour" alone.

#### Accessibility

* \`label\` is required and becomes the \`aria-label\`: the icon is decorative.
* \`pressed\` adds \`aria-pressed\`; leave it unset for a plain action.
* The touch target never shrinks below 44px, and a \`<button>\` is a plain button unless you set \`type\`.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiIconButton] })],
  render: (args) => ({
    props: args,
    template: `<button ui-icon-button [icon]="icon" [label]="label" [variant]="variant" [pressed]="pressed" [disabled]="disabled" (click)="onClick()"></button>`,
  }),
  args: {
    icon: 'chevron-left',
    label: 'Retour à la liste',
    variant: 'outline',
    pressed: undefined,
    disabled: false,
    onClick: fn(),
  },
  argTypes: {
    icon: { control: 'select', options: [...ICON_NAMES], description: 'Icon name, drawn at 22px.' },
    label: { control: 'text', description: 'Required accessible name, set as aria-label.' },
    variant: {
      control: 'select',
      options: [...ICON_BUTTON_VARIANTS],
      description: 'Outline, plain, lift (card with lift shadow), ink (filled) or accent (pink rounded tile).',
    },
    pressed: { control: 'boolean', description: 'Sets aria-pressed when defined; leave unset for a plain action.' },
    disabled: { control: 'boolean', description: 'Native disabled attribute: dimmed, out of the tab order.' },
    onClick: { action: 'onClick', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<IconButtonArgs>;

export const Default: Story = {};

export const Plain: Story = {
  args: { variant: 'plain', icon: 'close', label: 'Fermer' },
};

export const Lift: Story = {
  args: { variant: 'lift', label: 'Retour au compte' },
};

export const Ink: Story = {
  args: { variant: 'ink', icon: 'list', label: 'Afficher la liste', pressed: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Accent: Story = {
  args: { variant: 'accent', icon: 'plus', label: 'Ajouter un article' },
};

export const AsLink: Story = {
  render: (args) => ({
    props: args,
    template: `<a ui-icon-button [icon]="icon" [label]="label" [variant]="variant" href="#compte"></a>`,
  }),
  args: { variant: 'lift', label: 'Retour au compte' },
};

export const EmitsClicks: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: args.label }));

    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};
