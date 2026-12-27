import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fireEvent, fn, userEvent, waitFor, within } from 'storybook/test';

import { type SwipeAction, UiSwipeRow } from './swipe-row';

type SwipeRowArgs = {
  name: string;
  actions: SwipeAction[];
  open: boolean;
  action: (id: string) => void;
  opened: () => void;
};

const meta: Meta<SwipeRowArgs> = {
  title: 'Lists/SwipeRow',
  parameters: {
    docs: {
      description: {
        component: `A wrapper around a list row that uncovers one or two secondary actions when the row is swiped to the left or held under a finger, so that a tap keeps its single meaning.

#### When to use

* Around a row that can be changed or removed: a swipe to the left uncovers "Modifier" and "Retirer", the dangerous one last.
* An action that removes something runs at once: follow it with a toast that offers "Annuler".

#### When not to use

* For the main action of a row.
* As the only sign that an action exists: say it in a line of text near the list, and call \`peek()\` on the first row until the person has opened one.

#### Accessibility

* The actions are real buttons, named by their label followed by \`name\`. The keyboard and a screen reader reach them after the row, which opens when one of them takes the keyboard focus.
* A mouse pulls the row the same way as a finger. There is no "more" button: what opens by its name reaches the same actions.
* A finger held half a second uncovers the same actions; lifting it presses nothing.
* A vertical move stays a scroll. The click that ends a swipe never presses the row, and a tap on an open row only closes it.
* A tap elsewhere closes the row, so only one is open at a time. \`open\` is a model.
* A row that is a link slides too: the browser does not drag it.
* A press on a sort handle (\`data-sort-handle\`) stays with the handle.
* The corners follow the box around it, and the actions are transparent while the row is closed, so that no colour shows in them.
* Under reduced motion the row moves without a transition, and \`peek()\` does nothing.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiSwipeRow] })],
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm">
  <ui-swipe-row [name]="name" [actions]="actions" [(open)]="open" (action)="action($event)">
    <button type="button" class="type-item flex min-h-(--row) w-full cursor-pointer select-none items-center justify-between border-0 bg-transparent px-(--space-4) text-(--ink) focus-visible:outline-offset-[-3px]" (click)="opened()">
      <span>{{ name }}</span>
      <span class="type-small text-(--muted)">×6</span>
    </button>
  </ui-swipe-row>
</div>`,
  }),
  args: {
    name: 'Bananes',
    actions: [
      { id: 'edit', label: 'Modifier', icon: 'pencil' },
      { id: 'remove', label: 'Retirer', icon: 'trash', tone: 'danger' },
    ],
    open: false,
    action: fn(),
    opened: fn(),
  },
  argTypes: {
    name: { control: 'text', description: 'What the row is about, read after each action label.' },
    actions: {
      control: 'object',
      description: 'One or two actions, 84px each: id, label, icon and tone (ink by default, or danger).',
    },
    open: { control: 'boolean', description: 'Two-way model: true uncovers the actions.' },
    action: { action: 'action', table: { disable: true } },
    opened: { action: 'opened', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<SwipeRowArgs>;

export const Default: Story = {};

export const Open: Story = {
  args: { open: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Retirer Bananes' }));

    await expect(args.action).toHaveBeenCalledWith('remove');
    await expect(args.opened).not.toHaveBeenCalled();
  },
};

export const OneAction: Story = {
  args: { open: true, actions: [{ id: 'remove', label: 'Retirer', icon: 'trash', tone: 'danger' }] },
};

export const OpensForTheKeyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const front = canvas.getByRole('button', { name: /^Bananes/ }).parentElement as HTMLElement;

    await userEvent.tab();
    await userEvent.tab();

    await expect(canvas.getByRole('button', { name: 'Modifier Bananes' })).toHaveFocus();
    await waitFor(() => expect(front.style.translate).toBe('-168px'));
    await expect(front.nextElementSibling).toHaveClass('opacity-100');
  },
};

const at = (clientX: number): PointerEventInit => ({
  pointerId: 1,
  pointerType: 'mouse',
  isPrimary: true,
  button: 0,
  buttons: 1,
  clientX,
  clientY: 20,
});

export const HiddenAtRest: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const strip = canvasElement.querySelector('[data-swipe-actions]') as HTMLElement;

    await expect(getComputedStyle(strip).opacity).toBe('0');
    await expect(within(canvasElement).getByRole('button', { name: 'Retirer Bananes' })).toBeInTheDocument();
  },
};

export const EmptyActions: Story = {
  args: { actions: [] },
};

export const InARoundedBox: Story = {
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm overflow-clip rounded-(--radius-card) bg-(--card) shadow-(--lift)">
  <ui-swipe-row [name]="name" [actions]="actions" [(open)]="open" (action)="action($event)">
    <a class="type-item flex min-h-(--row) items-center px-(--space-4) text-(--ink) focus-visible:outline-offset-[-3px]" href="#recette">{{ name }}</a>
  </ui-swipe-row>
</div>`,
  }),
};

export const IgnoresAShortSwipe: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvasElement }) => {
    const row = within(canvasElement).getByRole('button', { name: /^Bananes/ });
    const front = row.parentElement as HTMLElement;

    await fireEvent.pointerDown(row, at(300));
    await fireEvent.pointerMove(row, at(296));
    await fireEvent.pointerUp(row, at(296));

    await expect(front.style.translate).toBe('0px');
    await expect(args.action).not.toHaveBeenCalled();
  },
};
