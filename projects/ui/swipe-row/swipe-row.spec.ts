import { fireEvent, render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { type Mock } from 'vitest';

import { type SwipeAction, UiSwipeRow } from './swipe-row';

const ACTIONS: SwipeAction[] = [
  { id: 'edit', label: 'Modifier', icon: 'pencil' },
  { id: 'remove', label: 'Retirer', icon: 'trash', tone: 'danger' },
];

type Point = 'pointerDown' | 'pointerMove' | 'pointerUp' | 'pointerCancel';

type Setup = {
  action: Mock;
  checked: Mock;
  row: HTMLElement;
  front: HTMLElement;
  point: (type: Point, x: number, y?: number, more?: PointerEventInit) => void;
  swipe: (dx: number) => void;
  settle: () => void;
};

const setup = async (open = false): Promise<Setup> => {
  const action = vi.fn();
  const checked = vi.fn();
  const view = await render(
    `<ui-swipe-row #swiped data-testid="host" name="Bananes" [actions]="actions" [(open)]="open" (action)="action($event)">
      <button type="button" (click)="checked(true)">Bananes</button>
    </ui-swipe-row>
    <button type="button">Ailleurs</button>
    <button type="button" (click)="swiped.peek()">Montrer</button>`,
    { imports: [UiSwipeRow], componentProperties: { actions: ACTIONS, action, checked, open } },
  );
  const host = screen.getByTestId('host');
  const row = screen.getByRole('button', { name: 'Bananes' });
  const front = host.firstElementChild as HTMLElement;
  const settle = (): void => view.fixture.detectChanges();
  const point = (type: Point, x: number, y = 20, more: PointerEventInit = {}): void => {
    fireEvent[type](row, { pointerId: 1, isPrimary: true, button: 0, buttons: 1, clientX: x, clientY: y, ...more });
    settle();
  };
  const swipe = (dx: number): void => {
    point('pointerDown', 300);
    point('pointerMove', 300 + dx);
    point('pointerUp', 300 + dx);
  };

  return { action, checked, row, front, point, swipe, settle };
};

describe('UiSwipeRow', () => {
  beforeEach(() => {
    HTMLElement.prototype.setPointerCapture = vi.fn();
  });

  it('names each action after the row and paints its tone', async () => {
    await setup();

    expect(screen.getByRole('button', { name: 'Modifier Bananes' })).toHaveClass('bg-(--ink)', 'text-(--paper)');
    expect(screen.getByRole('button', { name: 'Retirer Bananes' })).toHaveClass('bg-(--error)', 'text-(--card)');
  });

  it('has no other button than the row and its actions', async () => {
    await setup();

    expect(screen.getAllByRole('button').map((button) => button.textContent?.trim())).toEqual([
      'Bananes',
      'Modifier Bananes',
      'Retirer Bananes',
      'Ailleurs',
      'Montrer',
    ]);
  });

  it('takes the corners of the box around it and keeps the callout away', async () => {
    const { front } = await setup();

    expect(front.parentElement).toHaveClass('rounded-[inherit]', 'touch-pan-y', '[-webkit-touch-callout:none]');
    expect(front).toHaveAttribute('data-swipe-front');
    expect(front.nextElementSibling).toHaveAttribute('data-swipe-actions');
  });

  it('is pulled by a mouse as by a finger', async () => {
    const { front, checked, row, point, settle } = await setup();

    point('pointerDown', 300, 20, { pointerType: 'mouse' });
    point('pointerMove', 180, 20, { pointerType: 'mouse' });
    point('pointerUp', 180, 20, { pointerType: 'mouse' });
    fireEvent.click(row);
    settle();

    expect(front).toHaveStyle({ translate: '-168px 0' });
    expect(checked).not.toHaveBeenCalled();
  });

  it('forgets a mouse press released outside before the pull started', async () => {
    const { front, point } = await setup();

    point('pointerDown', 300, 20, { pointerType: 'mouse' });
    point('pointerMove', 150, 20, { pointerType: 'mouse', buttons: 0 });

    expect(front).toHaveStyle({ translate: '0px 0' });
  });

  it('keeps the browser from dragging the row', async () => {
    const { row } = await setup();

    expect(fireEvent.dragStart(row)).toBe(false);
  });

  it('follows the finger, then stays open past a quarter of the actions', async () => {
    const { front, point } = await setup();

    point('pointerDown', 300);
    point('pointerMove', 200);
    expect(front).toHaveStyle({ translate: '-100px 0' });
    expect(front).not.toHaveClass('transition-[translate]');
    point('pointerMove', 0);
    expect(front).toHaveStyle({ translate: '-168px 0' });
    point('pointerUp', 200);

    expect(front).toHaveStyle({ translate: '-168px 0' });
    expect(front).toHaveClass('transition-[translate]');
  });

  it('opens under a held finger, and lifting it presses nothing', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { row, front, checked, point, settle } = await setup();

    point('pointerDown', 300, 20, { pointerType: 'touch' });
    vi.advanceTimersByTime(499);
    settle();
    expect(front).toHaveStyle({ translate: '0px 0' });
    vi.advanceTimersByTime(1);
    settle();
    expect(front).toHaveStyle({ translate: '-168px 0' });
    expect(fireEvent.contextMenu(row)).toBe(false);
    point('pointerMove', 290);
    point('pointerUp', 290);
    fireEvent.click(row);
    settle();

    expect(front).toHaveStyle({ translate: '-168px 0' });
    expect(checked).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('forgets the hold once the finger moves or leaves, and with a mouse', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { row, front, point, settle } = await setup();
    const wait = (): void => {
      vi.advanceTimersByTime(1000);
      settle();
      expect(front).toHaveStyle({ translate: '0px 0' });
    };

    point('pointerDown', 300, 20, { pointerType: 'touch' });
    expect(fireEvent.contextMenu(row)).toBe(false);
    point('pointerMove', 300, 40);
    wait();
    point('pointerDown', 300, 20, { pointerType: 'touch' });
    point('pointerUp', 300);
    wait();
    point('pointerDown', 300, 20, { pointerType: 'mouse' });
    expect(fireEvent.contextMenu(row)).toBe(true);
    wait();
    vi.useRealTimers();
  });

  it('follows a finger that starts to swipe then rests, instead of opening', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { front, point, settle } = await setup();

    point('pointerDown', 300, 20, { pointerType: 'touch' });
    point('pointerMove', 292);
    vi.advanceTimersByTime(1000);
    settle();
    expect(front).toHaveStyle({ translate: '-8px 0' });
    point('pointerUp', 292);

    expect(front).toHaveStyle({ translate: '0px 0' });
    vi.useRealTimers();
  });

  it('does not peek under a finger or while open', async () => {
    const { front, point } = await setup();
    const animate = vi.fn();
    front.animate = animate as unknown as HTMLElement['animate'];
    vi.stubGlobal('matchMedia', () => ({ matches: false }));

    point('pointerDown', 300);
    screen.getByRole('button', { name: 'Montrer' }).click();

    expect(animate).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('draws the icons of its actions once the row is touched', async () => {
    const { point } = await setup();
    const edit = screen.getByRole('button', { name: 'Modifier Bananes' });
    expect(edit.querySelector('svg')).toBeNull();

    point('pointerDown', 300);

    expect(edit.querySelector('svg')).toBeInTheDocument();
  });

  it('peeks at its actions, then comes back', async () => {
    const { front, row: button } = await setup();
    const cancel = vi.fn();
    const animate = vi.fn(() => ({ finished: Promise.resolve(), cancel }));
    front.animate = animate as unknown as HTMLElement['animate'];
    vi.stubGlobal('matchMedia', () => ({ matches: false }));

    screen.getByRole('button', { name: 'Montrer' }).click();

    expect(animate).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ translate: '-72px 0' })]),
      expect.anything(),
    );
    await vi.waitFor(() => expect(cancel).toHaveBeenCalled());
    expect(button).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it('springs back from a short swipe', async () => {
    const { front, swipe } = await setup();

    swipe(-30);

    expect(front).toHaveStyle({ translate: '0px 0' });
  });

  it('closes when swiped back to the right', async () => {
    const { front, swipe } = await setup(true);

    swipe(-20);
    expect(front).toHaveStyle({ translate: '-168px 0' });
    swipe(80);

    expect(front).toHaveStyle({ translate: '0px 0' });
  });

  it('ignores a swipe to the right, a tremor and a vertical scroll', async () => {
    const { front, point, swipe } = await setup();

    swipe(80);
    swipe(-4);
    point('pointerDown', 300);
    point('pointerMove', 296, 60);
    point('pointerMove', 150, 60);

    expect(front).toHaveStyle({ translate: '0px 0' });
  });

  it('ignores a second finger, a secondary button and a stray pointer', async () => {
    const { front, point } = await setup();

    point('pointerDown', 300, 20, { isPrimary: false });
    point('pointerMove', 150);
    point('pointerDown', 300, 20, { button: 2 });
    point('pointerMove', 150);
    point('pointerDown', 300);
    point('pointerMove', 150, 20, { pointerId: 2 });
    point('pointerUp', 150, 20, { pointerId: 2 });

    expect(front).toHaveStyle({ translate: '0px 0' });
  });

  it('goes back where it was when the gesture is cancelled', async () => {
    const { front, point } = await setup();

    point('pointerDown', 300);
    point('pointerMove', 150);
    point('pointerCancel', 150);

    expect(front).toHaveStyle({ translate: '0px 0' });
  });

  it('does not press the row with the click that ends a swipe', async () => {
    const { checked, front, row, swipe, settle } = await setup();

    swipe(-120);
    fireEvent.click(row);
    settle();

    expect(checked).not.toHaveBeenCalled();
    expect(front).toHaveStyle({ translate: '-168px 0' });
  });

  it('only closes on a tap on the open row, then lets the next one through', async () => {
    const { checked, front, row, settle } = await setup(true);

    fireEvent.click(row);
    settle();
    expect(front).toHaveStyle({ translate: '0px 0' });
    expect(checked).not.toHaveBeenCalled();

    fireEvent.click(row);
    expect(checked).toHaveBeenCalledWith(true);
  });

  it('closes, then runs the action', async () => {
    const { action, front, checked } = await setup(true);

    await userEvent.click(screen.getByRole('button', { name: 'Retirer Bananes' }));

    expect(action).toHaveBeenCalledExactlyOnceWith('remove');
    expect(checked).not.toHaveBeenCalled();
    expect(front).toHaveStyle({ translate: '0px 0' });
  });

  it('closes on a press elsewhere, not on a press inside', async () => {
    const { front, row, settle } = await setup(true);

    fireEvent.pointerDown(row, { pointerId: 1, isPrimary: true, button: 0 });
    settle();
    expect(front).toHaveStyle({ translate: '-168px 0' });

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Ailleurs' }));
    settle();
    expect(front).toHaveStyle({ translate: '0px 0' });
  });

  it('opens while the keyboard is on its actions', async () => {
    const { action, front } = await setup();

    await userEvent.tab();
    expect(front).toHaveStyle({ translate: '0px 0' });
    await userEvent.tab();
    expect(front).toHaveStyle({ translate: '-168px 0' });
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Retirer Bananes' })).toHaveFocus();
    expect(front).toHaveStyle({ translate: '-168px 0' });
    await userEvent.tab();
    expect(front).toHaveStyle({ translate: '0px 0' });
    await userEvent.tab({ shift: true });
    await userEvent.keyboard('{Enter}');

    expect(action).toHaveBeenCalledWith('remove');
  });

  it('stays closed when an action takes focus without the keyboard', async () => {
    const { front, settle } = await setup();
    const edit = screen.getByRole('button', { name: 'Modifier Bananes' });
    vi.spyOn(edit, 'matches').mockReturnValue(false);

    edit.focus();
    settle();

    expect(front).toHaveStyle({ translate: '0px 0' });
  });
});
