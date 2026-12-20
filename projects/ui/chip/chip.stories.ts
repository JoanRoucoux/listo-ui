import { ICON_NAMES, type IconName } from '@joanroucoux/listo-ui/icon';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, within } from 'storybook/test';

import { UiChip } from './chip';

type ChipArgs = {
  label: string;
  icon: IconName | undefined;
  chevron: boolean;
  count: number | undefined;
  toggle: boolean;
  pressed: boolean;
  disabled: boolean;
};

const meta: Meta<ChipArgs> = {
  title: 'Actions/Chip',
  parameters: {
    docs: {
      description: {
        component: `The 44px pill for filters, toggles and compact links: recipe tags, the store switcher, "Listes passées".

#### When to use

* A filter or a toggle (recipe tags, day picker): set \`toggle\` and bind \`pressed\`.
* An action chip ("Recette" with a plus): a plain \`<button ui-chip>\`, without \`toggle\`.
* A compact link: \`<a ui-chip href>\`, with \`chevron\` for a switcher.
* A filter that shows how many items match: \`count\`.

#### When not to use

* For a real action: use a button. For an icon alone: use an icon button. For an exclusive choice: use a segmented control.
* With a long label: the pill never wraps.

#### Accessibility

* A toggle chip is a \`<button aria-pressed>\`; without \`toggle\` it has no \`aria-pressed\`, and an \`<a>\` never has one.
* The pressed state is a fill change, not only a color: ink background and paper text against an outlined pill.
* A disabled chip keeps its label legible with the muted token and a flat outline.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiChip] })],
  render: (args) => ({
    props: args,
    template: `<button ui-chip [icon]="icon" [chevron]="chevron" [count]="count" [toggle]="toggle" [(pressed)]="pressed" [disabled]="disabled">{{ label }}</button>`,
  }),
  args: {
    label: 'Végétarien',
    icon: undefined,
    chevron: false,
    count: undefined,
    toggle: true,
    pressed: false,
    disabled: false,
  },
  argTypes: {
    label: { control: 'text', description: 'Story-only text projected inside the chip.' },
    icon: { control: 'select', options: [undefined, ...ICON_NAMES], description: 'Leading icon name, drawn at 18px.' },
    chevron: { control: 'boolean', description: 'Trailing down chevron, drawn at 14px.' },
    count: { control: 'number', description: 'Count shown in a badge after the label; zero is shown.' },
    toggle: { control: 'boolean', description: 'Makes the chip a toggle that flips pressed on click.' },
    pressed: { control: 'boolean', description: 'Two-way bound pressed state, only meaningful with toggle.' },
    disabled: { control: 'boolean', description: 'Native disabled attribute: flat outline, muted text, no pointer.' },
  },
};

export default meta;
type Story = StoryObj<ChipArgs>;

export const Default: Story = {};

export const Pressed: Story = {
  args: { pressed: true },
};

export const WithCount: Story = {
  args: { label: 'Rapide', count: 12 },
};

export const Action: Story = {
  args: { label: 'Recette', icon: 'plus', toggle: false },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const AsLink: Story = {
  render: (args) => ({
    props: args,
    template: `<a ui-chip href="#magasins" [icon]="icon" [chevron]="chevron">{{ label }}</a>`,
  }),
  args: { label: 'Auchan', chevron: true },
};

export const TogglesOnClick: Story = {
  play: async ({ args, canvasElement }) => {
    const chip = within(canvasElement).getByRole('button', { name: args.label });

    await expect(chip).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(chip);

    await expect(chip).toHaveAttribute('aria-pressed', 'true');
  },
};
