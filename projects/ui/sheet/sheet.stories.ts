import { UiButton } from '@joanroucoux/listo-ui/button';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { UiSheet, UiSheetActions } from './sheet';

type SheetArgs = {
  open: boolean;
  title: string | undefined;
  closeLabel: string;
  maxHeight: number;
  closeHref: string | undefined;
  dismissible: boolean;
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

* The panel is a modal dialog named by its title. It takes focus when it opens and Tab stays inside it. Escape and a click on the scrim close it, and so does the close button.
* \`open\` is a model: bind it with \`[(open)]\`, and listen to \`closed\` to react to a close. Closing gives focus back to what had it when the sheet opened, unless \`closed\` moved it elsewhere.
* With \`closeHref\` the close control is a link, and a scrim click or Escape navigates to it instead of closing, after emitting \`closed\`: use it when the sheet is a route. In an app with a router, prefer listening to \`(closed)\` and routing over \`closeHref\`, which does a full page load.
* With \`[dismissible]="false"\` there is no close control and Escape and the scrim do nothing: the sheet closes only from its own actions.
* A disabled action is a projected \`<button ui-button uiSheetActions disabled>\`.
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
      <ui-sheet [(open)]="open" [title]="title" [closeLabel]="closeLabel" [closeHref]="closeHref" [dismissible]="dismissible" [maxHeight]="maxHeight" (closed)="closed()">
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
    closeHref: undefined,
    dismissible: true,
    maxHeight: 790,
    closed: fn(),
  },
  argTypes: {
    open: { control: 'boolean', description: 'Two-way model: false renders nothing.' },
    title: { control: 'text', description: 'Heading that names the dialog.' },
    closeLabel: { control: 'text', description: 'Accessible name of the close button.' },
    closeHref: {
      control: 'text',
      description:
        'When set, the close control is a link to it, and a scrim click or Escape navigates there instead of closing the sheet.',
    },
    dismissible: {
      control: 'boolean',
      description: 'False removes the close control and makes Escape and the scrim do nothing.',
    },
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

export const WithDisabledAction: Story = {
  render: (args) => ({
    props: args,
    template: `
      <ui-sheet [(open)]="open" [title]="title" [closeLabel]="closeLabel" [maxHeight]="maxHeight" (closed)="closed()">
        <p class="type-body m-0 mt-(--space-3) pb-(--space-4) text-(--muted)">Choisis au moins une recette pour continuer.</p>
        <button ui-button uiSheetActions type="button" [block]="true" disabled>Ajouter à la liste</button>
        <button ui-button uiSheetActions type="button" variant="secondary" [block]="true">Annuler</button>
      </ui-sheet>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('button', { name: 'Ajouter à la liste' })).toBeDisabled();
  },
};

export const AsRoute: Story = {
  args: { closeHref: '#liste' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('link', { name: 'Fermer' })).toHaveAttribute('href', '#liste');
  },
};

export const KeepsFocusInside: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvas.getByRole('dialog');

    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole('button', { name: 'Garder sur la liste' })).toHaveFocus();

    for (let stop = 0; stop < 4; stop++) {
      await userEvent.tab();
      await expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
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
