import { AISLE_KEYS, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { TOAST_PLACEMENTS, TOAST_WHO_TONES, type ToastPlacement, type ToastWhoTone, UiToast } from './toast';

type ToastArgs = {
  who: string | undefined;
  whoTone: ToastWhoTone;
  title: string;
  detail: string | undefined;
  aisle: Aisle | undefined;
  aisleName: string | undefined;
  floating: boolean;
  placement: ToastPlacement;
  actionLabel: string | undefined;
  closable: boolean;
  closeLabel: string;
  action: () => void;
  closed: () => void;
};

const FRAMES = {
  desktop: { name: 'Desktop 1280x800', styles: { width: '1280px', height: '800px' } },
  landscape: { name: 'Phone sideways 844x390', styles: { width: '844px', height: '390px' } },
  phone: { name: 'Phone 390x844', styles: { width: '390px', height: '844px' } },
};

const meta: Meta<ToastArgs> = {
  title: 'Feedback/Toast',
  parameters: {
    docs: {
      description: {
        component: `The die-cut notification card that says who did what on the shared list, for example "Sam a pris Beurre doux".

#### When to use

- A household member took or added an item while you are on the list.
- Undoing what the person just did: set \`actionLabel\` to "Annuler", \`placement\` to "bottom", listen to \`action\` and leave out the close button.
- A passing message with an optional aisle: the aisle name comes from the aisle list and always shows next to its colour.

#### When not to use

- For a persistent state of the whole list: use the course banner.
- For a form or sign-in problem: use an alert.

#### Accessibility

- The element is a live region (\`role="status"\`) that exists before its content is rendered, so a screen reader announces the message politely when it appears.
- The close button (\`closable\`) is a 44px target named by \`closeLabel\`. Remove the toast yourself on \`closed\`, and after a delay that leaves time to read it.`,
      },
    },
  },
  decorators: [
    moduleMetadata({ imports: [UiToast] }),
    (story, { parameters }) => ({
      ...story(),
      template: `<div class="relative ${parameters['frame'] ?? 'h-40'}">${story().template}</div>`,
    }),
  ],
  render: (args) => ({
    props: args,
    template: `<ui-toast [who]="who" [whoTone]="whoTone" [title]="title" [detail]="detail" [aisle]="aisle" [aisleName]="aisleName" [floating]="floating" [placement]="placement" [actionLabel]="actionLabel" [closable]="closable" [closeLabel]="closeLabel" (action)="action()" (closed)="closed()" />`,
  }),
  args: {
    who: 'Sam',
    whoTone: 'other',
    title: 'Sam a pris Beurre doux',
    detail: "à l'instant",
    aisle: 'r-frais',
    aisleName: undefined,
    floating: false,
    placement: 'top',
    actionLabel: undefined,
    closable: true,
    closeLabel: 'Fermer',
    action: fn(),
    closed: fn(),
  },
  argTypes: {
    who: { control: 'text', description: 'Name of the person: its initial fills the avatar.' },
    whoTone: { control: 'select', options: [...TOAST_WHO_TONES], description: 'Self is the signed-in person.' },
    title: { control: 'text', description: 'First line.' },
    detail: { control: 'text', description: 'Second line, muted, after the aisle name.' },
    aisle: {
      control: 'select',
      options: [undefined, ...AISLE_KEYS],
      description: 'Aisle token: draws its dot and name.',
    },
    aisleName: { control: 'text', description: 'Overrides the aisle name.' },
    floating: { control: 'boolean', description: 'Absolute in the nearest positioned parent.' },
    placement: {
      control: 'select',
      options: [...TOAST_PLACEMENTS],
      description:
        "News from the others come at the top, the answer to one's own gesture at the bottom, above the tab bar. It leaves the way it came.",
    },
    actionLabel: { control: 'text', description: 'Shows a 44px ink button before the close button.' },
    closable: { control: 'boolean', description: 'Shows the close button.' },
    closeLabel: { control: 'text', description: 'Accessible name of the close button.' },
    action: { action: 'action', table: { disable: true } },
    closed: { action: 'closed', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<ToastArgs>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(await canvas.findByRole('status')).toHaveTextContent('Sam a pris Beurre doux');
  },
};

export const FromYou: Story = {
  args: { who: 'Alex', whoTone: 'self', title: 'Vous avez ajouté Pâtes complètes', aisle: 'r-epi', detail: undefined },
};

export const Plain: Story = {
  args: { who: undefined, aisle: undefined, detail: 'Liste mise à jour', closable: false },
};

export const Floating: Story = {
  args: { floating: true },
};

export const AtTheBottom: Story = {
  parameters: { frame: 'h-64' },
  play: async ({ canvasElement }) => {
    const toast = await within(canvasElement).findByRole('status');

    await Promise.all(toast.getAnimations().map((animation) => animation.finished));

    const frame = (toast.parentElement?.closest('.relative') as HTMLElement).getBoundingClientRect();

    await expect(Math.round(frame.bottom - toast.getBoundingClientRect().bottom)).toBe(104);
  },
  args: {
    who: undefined,
    aisle: undefined,
    title: 'Beurre doux',
    detail: 'Retiré de la liste',
    actionLabel: 'Annuler',
    closable: false,
    floating: true,
    placement: 'bottom',
  },
};

export const WithAction: Story = {
  args: {
    who: undefined,
    aisle: undefined,
    detail: undefined,
    title: 'Vous avez retiré Beurre doux',
    actionLabel: 'Annuler',
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(await canvas.findByRole('button', { name: 'Annuler' }));

    await expect(args.action).toHaveBeenCalledTimes(1);
    await expect(args.closed).not.toHaveBeenCalled();
  },
};

export const EmitsClosed: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(await canvas.findByRole('button', { name: 'Fermer' }));

    await expect(args.closed).toHaveBeenCalledTimes(1);
  },
};

const framed = (viewport: keyof typeof FRAMES, width: number, height: number): Story => ({
  tags: ['!autodocs'],
  args: { floating: true },
  parameters: { viewport: { options: FRAMES } },
  globals: { viewport: { value: viewport } },
  play: async ({ canvasElement }) => {
    const toast = await within(canvasElement).findByRole('status');

    await expect([window.innerWidth, window.innerHeight]).toEqual([width, height]);
    await Promise.all(toast.getAnimations().map((animation) => animation.finished));

    const box = toast.getBoundingClientRect();
    const frame = (toast.closest('.relative') as HTMLElement).getBoundingClientRect();

    await expect(box.width).toBe(Math.min(frame.width - 24, 448));
    await expect(Math.abs(box.left - frame.left - (frame.right - box.right))).toBeLessThanOrEqual(1);
  },
});

export const Desktop: Story = framed('desktop', 1280, 800);

export const Landscape: Story = framed('landscape', 844, 390);

export const Phone: Story = { ...framed('phone', 390, 844), tags: ['!dev', '!autodocs'] };
