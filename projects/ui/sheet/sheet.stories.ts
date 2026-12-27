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

const FRAMES = {
  desktop: { name: 'Desktop 1280x800', styles: { width: '1280px', height: '800px' } },
  landscape: { name: 'Phone sideways 844x390', styles: { width: '844px', height: '390px' } },
  phone: { name: 'Phone 390x844', styles: { width: '390px', height: '844px' } },
  tiny: { name: 'Very short 844x260', styles: { width: '844px', height: '260px' } },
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

- Adding or importing a recipe, picking a store, the week menu, finishing the course.
- Put the actions in the footer: project each button with \`uiSheetActions\` (and \`block\` on the button) and the sheet stacks them in a sticky footer.

#### When not to use

- For a page-level action row: use an action bar.
- For a message that does not need a decision: use a toast.

#### Accessibility

- The header (handle and title) pulls the sheet down: the panel follows the finger, resists upwards, and closes past about a third of its height or on a flick. It is a shortcut only, and the close button stays. A sheet that is not dismissible has no handle and does not move.
- The panel is a modal dialog named by its title. It takes focus when it opens and Tab stays inside it. Escape and a click on the scrim close it, and so does the close button.
- \`open\` is a model: bind it with \`[(open)]\`, and listen to \`closed\` to react to a close. Closing gives focus back to what had it when the sheet opened, unless \`closed\` moved it elsewhere.
- With \`closeHref\` the close control is a link, and a scrim click or Escape navigates to it instead of closing, after emitting \`closed\`: use it when the sheet is a route. In an app with a router, prefer listening to \`(closed)\` and routing over \`closeHref\`, which does a full page load.
- With \`[dismissible]="false"\` there is no close control and Escape and the scrim do nothing: the sheet closes only from its own actions.
- A disabled action is a projected \`<button ui-button uiSheetActions disabled>\`.
- The sheet covers the nearest positioned parent.`,
      },
    },
  },
  decorators: [
    moduleMetadata({ imports: [UiSheet, UiSheetActions, UiButton] }),
    (story, { parameters }) => ({
      ...story(),
      template: `<div class="relative ${parameters['frame'] ?? 'h-[640px]'} overflow-hidden">${story().template}</div>`,
    }),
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

    const dialog = canvas.getByRole('dialog', { name: 'Terminer les courses' });

    await expect(dialog).toHaveFocus();
    await expect(scrollerOf(canvas.getByText(/^Ce qui reste/))).not.toHaveAttribute('tabindex');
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

export const WithDangerAction: Story = {
  render: (args) => ({
    props: args,
    template: `
      <ui-sheet [(open)]="open" [title]="title" [closeLabel]="closeLabel" [maxHeight]="maxHeight" (closed)="closed()">
        <p class="type-body m-0 mt-(--space-3) pb-(--space-4) text-(--muted)">L'article quitte aussi les recettes.</p>
        <button ui-button uiSheetActions type="button" [block]="true">Enregistrer</button>
        <button ui-button uiSheetActions type="button" variant="danger-text" [block]="true">Supprimer l'article</button>
      </ui-sheet>
    `,
  }),
  args: { title: 'Beurre doux' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('button', { name: "Supprimer l'article" })).toBeVisible();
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

const settled = (element: Element): Promise<unknown> =>
  Promise.all(element.getAnimations().map((animation) => animation.finished));

const scrollerOf = (element: Element): HTMLElement => {
  let parent = element.parentElement as HTMLElement;

  while (getComputedStyle(parent).overflowY !== 'auto') {
    parent = parent.parentElement as HTMLElement;
  }

  return parent;
};

const hits = (element: Element): boolean => {
  const box = element.getBoundingClientRect();

  return element.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
};

const framed = (viewport: keyof typeof FRAMES, width: number, height: number): Story => ({
  tags: ['!autodocs'],
  parameters: { frame: 'h-dvh', viewport: { options: FRAMES } },
  globals: { viewport: { value: viewport } },
  render: (args) => ({
    props: { ...args, lines: Array.from({ length: 30 }, (_, index) => index + 1) },
    template: `
      <ui-sheet [(open)]="open" [title]="title" [closeLabel]="closeLabel" [maxHeight]="maxHeight" (closed)="closed()">
        @for (line of lines; track line) {
          <p class="type-body m-0 mt-(--space-3) text-(--muted)">Article {{ line }} à reporter sur la prochaine liste.</p>
        }
        <button ui-button uiSheetActions type="button" [block]="true">Terminer</button>
        <button ui-button uiSheetActions type="button" variant="secondary" [block]="true">Garder sur la liste</button>
      </ui-sheet>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvas.getByRole('dialog');
    const close = canvas.getByRole('button', { name: 'Fermer' });
    const title = canvas.getByRole('heading', { level: 2 });
    const terminer = canvas.getByRole('button', { name: 'Terminer' });
    const last = canvas.getByText(/^Article 30 /);
    const body = scrollerOf(last);

    await expect([window.innerWidth, window.innerHeight]).toEqual([width, height]);
    await settled(dialog);

    const assertInPlace = async (): Promise<void> => {
      const panel = dialog.getBoundingClientRect();
      const frame = (canvasElement.firstElementChild as HTMLElement).getBoundingClientRect();

      await expect(panel.width).toBe(Math.min(width, 488));
      await expect(Math.abs(panel.left - frame.left - (frame.right - panel.right))).toBeLessThanOrEqual(1);
      await expect(panel.bottom).toBe(frame.bottom);
      await expect(panel.top).toBeGreaterThanOrEqual(24);
      await expect(close.getBoundingClientRect().top - panel.top).toBe(8);
      await expect(panel.right - close.getBoundingClientRect().right).toBe(12);
      await expect(hits(close)).toBe(true);
      await expect(hits(terminer)).toBe(true);
      await expect(dialog.scrollTop).toBe(0);
      await expect(body.getBoundingClientRect().height).toBeGreaterThan(64);
    };

    await expect(body).toHaveAttribute('tabindex', '0');
    await assertInPlace();
    await expect(title.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);

    body.scrollTop = body.scrollHeight;

    await assertInPlace();
    await expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(body.getBoundingClientRect().bottom);

    body.scrollTop = 0;
  },
});

export const Desktop: Story = framed('desktop', 1280, 800);

export const Landscape: Story = framed('landscape', 844, 390);

export const Phone: Story = { ...framed('phone', 390, 844), tags: ['!dev', '!autodocs'] };

const withRows = (viewport: keyof typeof FRAMES, title: string | undefined): Story => ({
  tags: ['!dev', '!autodocs'],
  args: { title, maxHeight: 800 },
  parameters: { frame: 'h-dvh', viewport: { options: FRAMES } },
  globals: { viewport: { value: viewport } },
  render: (args) => ({
    props: { ...args, rows: Array.from({ length: 30 }, (_, index) => index + 1) },
    template: `
      <ui-sheet [(open)]="open" [title]="title" [closeLabel]="closeLabel" [maxHeight]="maxHeight" (closed)="closed()">
        @for (row of rows; track row) {
          <button type="button" aria-pressed="true" class="type-item flex h-(--row) w-full shrink-0 items-center justify-between bg-transparent p-0 text-(--ink)">
            <span>Article {{ row }}</span>
            <span data-tick class="size-(--badge) rounded-(--radius-round) bg-(--mark)"></span>
          </button>
        }
        <button ui-button uiSheetActions type="button" [block]="true">Terminer</button>
        <button ui-button uiSheetActions type="button" variant="secondary" [block]="true">Garder sur la liste</button>
      </ui-sheet>
    `,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvas.getByRole('dialog');
    const rows = canvas.getAllByRole('button', { name: /^Article / });
    const close = canvas.getByRole('button', { name: 'Fermer' });
    const terminer = canvas.getByRole('button', { name: 'Terminer' });
    const actions = terminer.parentElement as HTMLElement;
    const body = scrollerOf(rows[0] as HTMLElement);

    await settled(dialog);

    for (let top = 0; top <= body.scrollHeight - body.clientHeight + 16; top += 17) {
      body.scrollTop = top;

      const clip = body.getBoundingClientRect();
      const covered = rows.filter((row) => {
        const tick = row.querySelector('[data-tick]') as HTMLElement;
        const box = tick.getBoundingClientRect();
        const centre = box.top + box.height / 2;

        return centre > clip.top && centre < clip.bottom && !hits(tick);
      });

      await expect(covered).toEqual([]);
      await expect(clip.top).toBeGreaterThanOrEqual(title ? close.getBoundingClientRect().bottom : 0);
      await expect(terminer.getBoundingClientRect().top - clip.bottom).toBeGreaterThanOrEqual(12);
      if (title) {
        const heading = canvas.getByRole('heading', { name: title });
        const { left, bottom } = heading.getBoundingClientRect();
        await expect(document.elementFromPoint(left + 8, bottom - 2)).toBe(heading);
      }
      await expect(clip.right - Number.parseFloat(getComputedStyle(body).paddingRight)).toBeLessThanOrEqual(
        title ? clip.right : close.getBoundingClientRect().left,
      );
      await expect(hits(close)).toBe(true);
      await expect(hits(terminer)).toBe(true);
    }

    body.scrollTop = 0;
    dialog.focus();
    await userEvent.tab();
    await expect(close).toHaveFocus();

    for (const row of rows) {
      await userEvent.tab();
      await expect(row).toHaveFocus();

      const box = row.getBoundingClientRect();
      const clip = body.getBoundingClientRect();

      await expect(box.top).toBeGreaterThanOrEqual(clip.top - 1);
      await expect(box.bottom).toBeLessThanOrEqual(Math.min(clip.bottom, actions.getBoundingClientRect().top) + 1);
      await expect(hits(row)).toBe(true);
    }

    body.scrollTop = 0;
  },
});

export const RowsOnAPhone: Story = withRows('phone', 'Terminer les courses');

export const RowsSideways: Story = withRows('landscape', 'Terminer les courses');

const untitled = withRows('phone', undefined);

export const RowsWithoutTitle: Story = {
  ...untitled,
  parameters: { ...untitled.parameters, a11y: { config: { rules: [{ id: 'aria-dialog-name', enabled: false }] } } },
};

export const Tiny: Story = {
  ...framed('tiny', 844, 260),
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const dialog = canvas.getByRole('dialog');
    const close = canvas.getByRole('button', { name: 'Fermer' });

    await expect(window.innerHeight).toBe(260);
    await settled(dialog);
    await expect(hits(close)).toBe(true);
    await expect(hits(canvas.getByText(/^Article 1 /))).toBe(true);
    await expect(getComputedStyle(scrollerOf(canvas.getByText(/^Article 1 /))).overscrollBehaviorY).toBe('auto');

    for (const name of ['Terminer', 'Garder sur la liste']) {
      const action = canvas.getByRole('button', { name });
      action.scrollIntoView();
      await expect(hits(action)).toBe(true);
    }
  },
};
