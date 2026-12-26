import { UiButton } from '@joanroucoux/listo-ui/button';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, waitFor, within } from 'storybook/test';

import { UiSheet, UiSheetActions } from './sheet';

type SheetArgs = {
  open: boolean;
  title: string;
  maxHeight: number;
  closed: () => void;
};

const meta: Meta<SheetArgs> = {
  title: 'Overlays/SheetDrag',
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'fullscreen' },
  decorators: [
    moduleMetadata({ imports: [UiSheet, UiSheetActions, UiButton] }),
    (story) => ({ ...story(), template: `<div class="relative h-[640px] overflow-hidden">${story().template}</div>` }),
  ],
  args: { open: true, title: 'Terminer les courses', maxHeight: 640, closed: fn() },
};

export default meta;
type Story = StoryObj<SheetArgs>;

type Move = { readonly to: number; readonly steps: number; readonly every: number; readonly rest?: number };

const finish = (element: Element): void => element.getAnimations().forEach((animation) => animation.finish());

const wait = (ms: number): Promise<unknown> => new Promise((resolve) => setTimeout(resolve, ms));

const pull = async (header: Element, { to, steps, every, rest = 0 }: Move, release = true): Promise<void> => {
  const { left, top } = header.getBoundingClientRect();
  const send = (type: string, dy: number): boolean =>
    header.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerId: 1,
        pointerType: 'mouse',
        isPrimary: true,
        button: 0,
        buttons: type === 'pointerup' ? 0 : 1,
        clientX: left + 40,
        clientY: top + 10 + dy,
      }),
    );

  send('pointerdown', 0);
  await wait(every);
  send('pointermove', Math.sign(to) * 6);

  for (let step = 1; step <= steps; step++) {
    await wait(every);
    send('pointermove', Math.sign(to) * 6 + (to * step) / steps);
  }

  await wait(rest);

  if (release) {
    send('pointerup', Math.sign(to) * 6 + to);
  }
};

const parts = (canvasElement: HTMLElement): { dialog: HTMLElement; header: HTMLElement; scrim: HTMLElement } => {
  const dialog = within(canvasElement).getByRole('dialog');

  return {
    dialog,
    header: dialog.firstElementChild as HTMLElement,
    scrim: dialog.previousElementSibling as HTMLElement,
  };
};

const dragStory = (height: 'short' | 'tall', play: NonNullable<Story['play']>): Story => ({
  render: (args) => ({
    props: { ...args, lines: Array.from({ length: height === 'tall' ? 30 : 1 }, (_, index) => index + 1) },
    template: `
      <ui-sheet [(open)]="open" [title]="title" [maxHeight]="maxHeight" (closed)="closed()">
        @for (line of lines; track line) {
          <p class="type-body m-0 mt-(--space-3) text-(--muted)">Article {{ line }} à reporter.</p>
        }
        <button ui-button uiSheetActions type="button" [block]="true">Terminer</button>
      </ui-sheet>
    `,
  }),
  play,
});

export const ShortPullComesBack: Story = dragStory('tall', async ({ args, canvasElement }) => {
  const { dialog, header, scrim } = parts(canvasElement);

  finish(dialog);
  const top = dialog.getBoundingClientRect().top;

  await pull(header, { to: 80, steps: 4, every: 30, rest: 120 }, false);
  await expect(Math.round(dialog.getBoundingClientRect().top - top)).toBe(80);
  await expect(Number(scrim.style.opacity)).toBeCloseTo(1 - 80 / dialog.offsetHeight, 3);

  header.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, isPrimary: true }));
  finish(dialog);

  await expect(dialog.getBoundingClientRect().top).toBe(top);
  await expect(args.closed).not.toHaveBeenCalled();
});

export const SlowLongPullCloses: Story = dragStory('tall', async ({ args, canvasElement }) => {
  const { dialog, header } = parts(canvasElement);

  finish(dialog);
  await pull(header, { to: dialog.offsetHeight / 2, steps: 5, every: 60, rest: 120 });

  await expect(args.closed).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(within(canvasElement).queryByRole('dialog')).toBeNull());
});

const flick = (height: 'short' | 'tall'): Story =>
  dragStory(height, async ({ args, canvasElement }) => {
    const { dialog, header } = parts(canvasElement);

    finish(dialog);
    await expect(dialog.offsetHeight > 400).toBe(height === 'tall');
    await pull(header, { to: 70, steps: 2, every: 16 });

    await expect(args.closed).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(within(canvasElement).queryByRole('dialog')).toBeNull());
  });

export const QuickFlickClosesAShortSheet: Story = flick('short');

export const QuickFlickClosesATallSheet: Story = flick('tall');

export const UpwardPullResists: Story = dragStory('short', async ({ args, canvasElement }) => {
  const { dialog, header, scrim } = parts(canvasElement);

  finish(dialog);
  const top = dialog.getBoundingClientRect().top;

  await pull(header, { to: -200, steps: 4, every: 30, rest: 120 }, false);
  const risen = top - dialog.getBoundingClientRect().top;

  await expect(risen).toBeGreaterThan(20);
  await expect(risen).toBeLessThan(110);
  await expect(scrim.style.opacity).toBe('1');

  header.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1, isPrimary: true }));
  finish(dialog);

  await expect(dialog.getBoundingClientRect().top).toBe(top);
  await expect(args.closed).not.toHaveBeenCalled();
});

export const GrabbedWhileOpening: Story = dragStory('tall', async ({ canvasElement }) => {
  const { dialog, header } = parts(canvasElement);
  const frame = (canvasElement.firstElementChild as HTMLElement).getBoundingClientRect();
  const before = dialog.getBoundingClientRect().top;

  await expect(before).toBeGreaterThan(frame.bottom - dialog.offsetHeight + 40);
  header.dispatchEvent(
    new PointerEvent('pointerdown', { bubbles: true, pointerId: 1, isPrimary: true, button: 0, clientY: before }),
  );
  header.dispatchEvent(
    new PointerEvent('pointermove', { bubbles: true, pointerId: 1, isPrimary: true, buttons: 1, clientY: before + 6 }),
  );

  await expect(dialog.getAnimations()).toHaveLength(0);
  await expect(Math.abs(dialog.getBoundingClientRect().top - before)).toBeLessThan(40);
  header.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 1, isPrimary: true }));
});
