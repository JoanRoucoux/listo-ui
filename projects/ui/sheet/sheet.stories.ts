import { UiButton } from '@joanroucoux/listo-ui/button';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { UiSheet, UiSheetActions } from './sheet';

type SheetArgs = {
  open: boolean;
  title: string | undefined;
  closeLabel: string;
  maxHeight: number;
  closed: () => void;
};

const meta: Meta<SheetArgs> = {
  title: 'Overlays/Sheet',
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 640 },
      description: {
        component: `The solid bottom sheet: a scrim, a grab handle, a title, a scrollable body and an optional sticky footer of actions.

#### When to use

* Adding or importing a recipe, picking a store, the week menu, finishing the course.
* Put the actions in the footer: project each button with \`uiSheetActions\` (and \`block\` on the button) and the sheet stacks them in a sticky footer.

#### When not to use

* For a page-level action row: use an action bar.
* For a message that does not need a decision: use a toast.

#### Accessibility

* The panel is a modal dialog named by its title. It takes focus when it opens, Escape and a click on the scrim close it, and so does the close button.
* \`open\` is a model: bind it with \`[(open)]\`, and listen to \`closed\` to react to a close. Closing does not return focus: the consumer moves it back to what opened the sheet.
* The sheet covers the nearest positioned parent.`,
      },
    },
  },
  decorators: [
    moduleMetadata({ imports: [UiSheet, UiSheetActions, UiButton] }),
    (story) => ({ ...story(), template: `<div class="relative h-[640px] overflow-hidden">${story().template}</div>` }),
  ],
  render: (args) => ({
    props: args,
    template: `
      <ui-sheet [open]="open" [title]="title" [closeLabel]="closeLabel" [maxHeight]="maxHeight" (closed)="closed()">
        <p class="type-body m-0 mt-(--space-3) pb-(--space-4) text-(--muted)">Ce qui reste à prendre peut passer sur la prochaine liste.</p>
        <button ui-button uiSheetActions type="button" [block]="true">Terminer</button>
        <button ui-button uiSheetActions type="button" variant="secondary" [block]="true">Garder sur la liste</button>
      </ui-sheet>
    `,
  }),
  args: {
    open: true,
    title: 'Terminer les courses',
    closeLabel: 'Fermer',
    maxHeight: 790,
    closed: fn(),
  },
  argTypes: {
    open: { control: 'boolean', description: 'Two-way model: false renders nothing.' },
    title: { control: 'text', description: 'Heading that names the dialog.' },
    closeLabel: { control: 'text', description: 'Accessible name of the close button.' },
    maxHeight: { control: 'number', description: 'Height cap of the panel in pixels, then the body scrolls.' },
    closed: { action: 'closed', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<SheetArgs>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('dialog', { name: 'Terminer les courses' })).toHaveFocus();
  },
};

export const ClosesOnEscape: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.keyboard('{Escape}');

    await expect(args.closed).toHaveBeenCalledTimes(1);
    await expect(canvas.queryByRole('dialog')).toBeNull();
  },
};

export const ClosesOnButton: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Fermer' }));

    await expect(args.closed).toHaveBeenCalledTimes(1);
  },
};

export const Short: Story = {
  args: { maxHeight: 300 },
};
