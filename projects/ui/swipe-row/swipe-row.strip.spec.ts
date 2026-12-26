import { fireEvent, render, screen } from '@testing-library/angular';

import { type SwipeAction, UiSwipeRow } from './swipe-row';

const ACTIONS: SwipeAction[] = [
  { id: 'edit', label: 'Modifier', icon: 'pencil' },
  { id: 'remove', label: 'Retirer', icon: 'trash', tone: 'danger' },
];

const at = (clientX: number, more: PointerEventInit = {}): PointerEventInit => ({
  pointerId: 1,
  isPrimary: true,
  button: 0,
  buttons: 1,
  clientX,
  clientY: 20,
  ...more,
});

type Setup = {
  front: HTMLElement;
  strip: HTMLElement;
  settle: () => void;
  point: (type: 'pointerDown' | 'pointerMove' | 'pointerUp', x: number) => void;
};

const setup = async (): Promise<Setup> => {
  const { fixture } = await render(
    `<ui-swipe-row #swiped name="Bananes" [actions]="actions">
      <button type="button">Bananes</button>
    </ui-swipe-row>
    <button type="button" (click)="swiped.peek()">Montrer</button>`,
    { imports: [UiSwipeRow], componentProperties: { actions: ACTIONS } },
  );
  const row = screen.getByRole('button', { name: 'Bananes' });
  const front = row.parentElement as HTMLElement;
  const strip = front.nextElementSibling as HTMLElement;
  const settle = (): void => fixture.detectChanges();
  const point = (type: 'pointerDown' | 'pointerMove' | 'pointerUp', x: number): void => {
    fireEvent[type](row, at(x));
    settle();
  };

  return { front, strip, settle, point };
};

describe('UiSwipeRow strip and presses', () => {
  beforeEach(() => {
    HTMLElement.prototype.setPointerCapture = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('slides nothing without actions, and lets every press through', async () => {
    const checked = vi.fn();
    const { fixture } = await render(
      `<ui-swipe-row #swiped name="Bananes" [actions]="[]" [open]="true">
        <button type="button" (click)="checked()">Bananes</button>
      </ui-swipe-row>
      <button type="button" (click)="swiped.peek()">Montrer</button>`,
      { imports: [UiSwipeRow], componentProperties: { checked } },
    );
    const row = screen.getByRole('button', { name: 'Bananes' });
    const front = row.parentElement as HTMLElement;
    const animate = vi.fn();
    front.animate = animate as unknown as HTMLElement['animate'];
    screen.getByRole('button', { name: 'Montrer' }).click();
    fireEvent.pointerDown(row, at(300));
    fireEvent.pointerMove(row, at(150));
    fireEvent.pointerUp(row, at(150));
    fixture.detectChanges();
    fireEvent.click(row);

    expect(front).toHaveStyle({ translate: '0px 0' });
    expect(animate).not.toHaveBeenCalled();
    expect(checked).toHaveBeenCalledTimes(1);
  });

  it('leaves a press on a sort handle to the handle', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { fixture } = await render(
      `<ui-swipe-row name="Bananes" [actions]="actions">
        <span data-sort-handle><button type="button">Ranger</button></span>
      </ui-swipe-row>`,
      { imports: [UiSwipeRow], componentProperties: { actions: ACTIONS } },
    );
    const grip = screen.getByRole('button', { name: 'Ranger' });
    const front = fixture.nativeElement.querySelector('[data-swipe-front]') as HTMLElement;
    fireEvent.pointerDown(grip, at(300, { pointerType: 'touch' }));
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(front).toHaveStyle({ translate: '0px 0' });
    fireEvent.pointerMove(grip, at(150, { pointerType: 'touch' }));
    fixture.detectChanges();

    expect(front).toHaveStyle({ translate: '0px 0' });
    vi.useRealTimers();
  });

  it('shows its actions only when open or dragged', async () => {
    const { strip, point } = await setup();
    const swipe = (dx: number): void => {
      point('pointerDown', 300);
      point('pointerMove', 300 + dx);
      point('pointerUp', 300 + dx);
    };
    const hidden = ['opacity-0', 'transition-[opacity]', 'delay-(--dur-medium)', 'motion-reduce:delay-0'];

    expect(strip).toHaveClass(...hidden);
    point('pointerDown', 300);
    point('pointerMove', 280);
    expect(strip).toHaveClass('opacity-100');
    point('pointerUp', 280);
    expect(strip).toHaveClass(...hidden);
    swipe(-120);
    expect(strip).toHaveClass('opacity-100');
    expect(strip).not.toHaveClass('opacity-0');
  });

  it.each(['finishes', 'is cancelled'])('shows its actions while a peek plays, until it %s', async (end) => {
    const { front, strip, point, settle } = await setup();
    let finish!: () => void;
    let fail!: () => void;
    const finished = new Promise<void>((resolve, reject) => {
      finish = resolve;
      fail = reject;
    });
    const cancel = vi.fn(() => fail());
    front.animate = vi.fn(() => ({ finished, cancel })) as unknown as HTMLElement['animate'];
    vi.stubGlobal('matchMedia', () => ({ matches: false }));

    screen.getByRole('button', { name: 'Montrer' }).click();
    settle();
    expect(strip).toHaveClass('opacity-100');

    if (end === 'finishes') {
      finish();
    } else {
      point('pointerDown', 300);
      point('pointerUp', 300);
    }

    await vi.waitFor(() => {
      settle();
      expect(strip).toHaveClass('opacity-0');
    });
    vi.unstubAllGlobals();
  });

  it('keeps its actions shown when a second peek replaces the first', async () => {
    const { front, strip, settle } = await setup();
    front.animate = vi.fn(() => {
      let fail!: () => void;
      const finished = new Promise<void>((_, reject) => (fail = reject));

      return { finished, cancel: () => fail() };
    }) as unknown as HTMLElement['animate'];
    vi.stubGlobal('matchMedia', () => ({ matches: false }));

    screen.getByRole('button', { name: 'Montrer' }).click();
    screen.getByRole('button', { name: 'Montrer' }).click();
    await Promise.resolve();
    settle();

    expect(front.animate).toHaveBeenCalledTimes(2);
    expect(strip).toHaveClass('opacity-100');
  });
});
