import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test';

import { UiSortHandle } from './sort-handle';

type SortHandleArgs = {
  names: string[];
  label: string;
  upLabel: string;
  downLabel: string;
  first: boolean;
  last: boolean;
};

const meta: Meta<SortHandleArgs> = {
  title: 'Lists/SortHandle',
  parameters: {
    docs: {
      description: {
        component: `A grip at the end of a row that the person drags to put the rows of a list in order.

#### When to use

* On each row of a short list whose order matters. Give every row the \`data-sort-row\` attribute, keep the rows in one parent, and move the item by the number \`moved\` gives.

#### When not to use

* On a list that sorts itself, or with a single row.

#### Accessibility

* Dragging is never the only way: a tap on the grip shows two arrows on that row, and the up and down keys move the row while the grip has the focus.
* \`label\` says what moves and its place in the list. Announce the new place in a live region of the page.
* The focus stays on the control that was used once the row has moved.
* Only the grip takes the touch, so a finger anywhere else still scrolls the page.
* Under reduced motion the row follows the finger and the others change place at once.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiSortHandle] })],
  render: (args) => ({
    props: {
      ...args,
      move(this: { names: string[] }, from: number, by: number): void {
        const next = [...this.names];
        next.splice(from + by, 0, next.splice(from, 1)[0]!);
        this.names = next;
      },
    },
    template: `<ol class="m-0 flex max-w-sm list-none flex-col gap-3 p-0">
  @for (name of names; track name) {
    <li data-sort-row class="type-item flex min-h-(--row) items-center justify-between rounded-(--radius-tile) bg-(--card) pr-2 pl-4 shadow-(--lift)">
      {{ name }}
      <ui-sort-handle [label]="label + ' ' + name + ', position ' + ($index + 1) + ' sur ' + $count" [upLabel]="upLabel + ' ' + name" [downLabel]="downLabel + ' ' + name" [first]="$first" [last]="$last" (moved)="move($index, $event)" />
    </li>
  }
</ol>`,
  }),
  args: {
    names: ['Fruits et légumes', 'Frais', 'Épicerie', 'Surgelés'],
    label: 'Déplacer',
    upLabel: 'Monter',
    downLabel: 'Descendre',
  },
  argTypes: {
    names: { control: 'object', description: 'The rows of this example.' },
    label: { control: 'text', description: 'Accessible name of the grip: what moves, and its place.' },
    upLabel: { control: 'text', description: 'Accessible name of the arrow that moves the row up.' },
    downLabel: { control: 'text', description: 'Accessible name of the arrow that moves the row down.' },
    first: { control: false, description: 'The row is the first one: it cannot go up.' },
    last: { control: false, description: 'The row is the last one: it cannot go down.' },
  },
};

export default meta;
type Story = StoryObj<SortHandleArgs>;

export const Default: Story = {};

export const WithArrows: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: /^Déplacer Frais/ }));
    await userEvent.click(canvas.getByRole('button', { name: 'Monter Frais' }));

    await waitFor(() => expect(canvas.getAllByRole('listitem')[0]).toHaveTextContent('Frais'));
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Descendre Frais' })).toHaveFocus());
  },
};

export const Dragged: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grip = canvas.getByRole('button', { name: /^Déplacer Surgelés/ });
    grip.setPointerCapture = (): void => undefined;
    const { left, top } = grip.getBoundingClientRect();
    const at = (y: number): object => ({ pointerId: 1, isPrimary: true, button: 0, clientX: left, clientY: top + y });

    await fireEvent.pointerDown(grip, at(0));
    for (const y of [-10, -80, -160]) {
      await fireEvent.pointerMove(grip, at(y));
    }
    await waitFor(() => expect(canvas.getAllByRole('listitem')[1]).toHaveStyle({ translate: '0px 76px' }));
    await fireEvent.pointerUp(grip, at(-160));

    await waitFor(() =>
      expect(canvas.getAllByRole('listitem').map((row) => row.textContent!.trim())).toEqual([
        'Fruits et légumes',
        'Surgelés',
        'Frais',
        'Épicerie',
      ]),
    );
    await waitFor(() => expect(canvas.getAllByRole('listitem').every((row) => !row.getAttribute('style'))).toBe(true));
  },
};
