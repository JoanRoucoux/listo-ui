import { Component, signal } from '@angular/core';

import { fireEvent, render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiSortHandle } from './sort-handle';

const HEIGHT = 64;
const PITCH = 76;

@Component({
  imports: [UiSortHandle],
  template: `
    <div data-testid="scroller" style="overflow-y: auto">
      <p>Avant</p>
      <ol>
        @for (name of names(); track name) {
          <li data-sort-row>
            <span>{{ name }}</span>
            <ui-sort-handle
              [downLabel]="'Descendre ' + name"
              [first]="$first"
              [label]="'Déplacer ' + name"
              [last]="$last"
              [upLabel]="'Monter ' + name"
              (moved)="move($index, $event)"
            />
          </li>
        }
        <li>Pied</li>
      </ol>
    </div>
  `,
})
class Host {
  readonly names = signal(['A', 'B', 'C', 'D']);
  readonly deaf = signal(false);
  readonly moves: number[] = [];

  move(from: number, by: number): void {
    this.moves.push(by);
    if (!this.deaf()) {
      const next = [...this.names()];
      next.splice(from + by, 0, next.splice(from, 1)[0]!);
      this.names.set(next);
    }
  }
}

type Board = {
  host: Host;
  destroy: () => void;
  drag: (name: string, ...ys: number[]) => void;
  drop: () => void;
};

const grip = (name: string): HTMLElement => screen.getByRole('button', { name: `Déplacer ${name}` });
const rows = (): HTMLElement[] => screen.getAllByRole('listitem').slice(0, -1);
const order = (): string =>
  rows()
    .map((row) => row.querySelector('span')!.textContent)
    .join('');
const shifts = (): string[] => rows().map((row) => row.style.translate);
const untouched = (): boolean => rows().every((row) => !row.getAttribute('style'));

describe('UiSortHandle', () => {
  it('marks its host, so that a swipe row leaves its presses alone', async () => {
    const { fixture } = await render('<ui-sort-handle label="Déplacer" upLabel="Monter" downLabel="Descendre" />', {
      imports: [UiSortHandle],
    });

    expect(fixture.nativeElement.querySelector('ui-sort-handle')).toHaveAttribute('data-sort-handle');
  });

  let frames: Map<number, FrameRequestCallback>;
  let asked: number;
  let reduced: boolean;
  let held: HTMLElement;

  const setup = async (names?: string[]): Promise<Board> => {
    const { fixture } = await render(Host);
    const host = fixture.componentInstance;
    if (names) {
      host.names.set(names);
      await fixture.whenStable();
    }
    const pointer = { pointerId: 1, isPrimary: true, button: 0 };
    return {
      host,
      destroy: () => fixture.destroy(),
      drag: (name, ...ys) => {
        held = grip(name);
        fireEvent.pointerDown(held, { ...pointer, clientY: 400 });
        ys.forEach((y) => fireEvent.pointerMove(held, { ...pointer, clientY: 400 + y }));
      },
      drop: () => {
        fireEvent.pointerUp(held, pointer);
        fireEvent.click(held, { detail: 1 });
      },
    };
  };

  const tick = (): void => {
    const due = [...frames.values()];
    frames.clear();
    due.forEach((frame) => frame(0));
  };

  const tallPage = (): HTMLElement => {
    const scroller = screen.getByTestId('scroller');
    vi.spyOn(scroller, 'scrollHeight', 'get').mockReturnValue(2000);
    vi.spyOn(scroller, 'clientHeight', 'get').mockReturnValue(600);
    scroller.getBoundingClientRect = (): DOMRect => new DOMRect(0, 100, 390, 600);
    return scroller;
  };

  beforeEach(() => {
    frames = new Map();
    asked = 0;
    reduced = false;
    HTMLElement.prototype.setPointerCapture = vi.fn();
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(HEIGHT);
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
      return [...this.parentElement!.children].indexOf(this) * PITCH;
    });
    vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
    vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => {
      frames.set(++asked, frame);
      return asked;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('moves a row up past the rows whose middle it passes, and leaves no style behind', async () => {
    const { drag, drop, host } = await setup();

    drag('D', -2, -20, -150);
    expect(shifts()).toEqual(['0px', `0px ${PITCH}px`, `0px ${PITCH}px`, '0px -150px']);
    drop();

    await vi.waitFor(() => expect(order()).toBe('ADBC'));
    expect(host.moves).toEqual([-2]);
    await vi.waitFor(() => expect(untouched()).toBe(true));
    expect(screen.queryByRole('button', { name: /^Monter/ })).not.toBeInTheDocument();
  });

  it('moves a row down, never past the ends of the list', async () => {
    const { drag, drop } = await setup();

    drag('A', 5000);
    expect(shifts()[0]).toBe(`0px ${3 * PITCH}px`);
    drop();

    await vi.waitFor(() => expect(order()).toBe('BCDA'));
  });

  it('changes nothing for a small move, a cancelled one or a single row', async () => {
    const { drag, drop, host } = await setup();

    drag('B', 20);
    drop();
    await vi.waitFor(() => expect(untouched()).toBe(true));
    drag('B', 100);
    fireEvent.pointerCancel(held, { pointerId: 1 });
    fireEvent.pointerCancel(held, { pointerId: 1 });
    await vi.waitFor(() => expect(untouched()).toBe(true));
    host.names.set(['A']);
    await vi.waitFor(() => expect(order()).toBe('A'));
    drag('A', 100);
    expect(shifts()).toEqual(['0px']);
    drop();

    expect(host.moves).toEqual([]);
  });

  it('gives the rows back even when the page refuses the move', async () => {
    const { drag, drop, host } = await setup();
    host.deaf.set(true);

    drag('A', 100);
    drop();

    await vi.waitFor(() => expect(host.moves).toEqual([1]));
    await vi.waitFor(() => expect(untouched()).toBe(true));
    expect(order()).toBe('ABCD');
  });

  it('plays no transition under reduced motion', async () => {
    reduced = true;
    const { drag, drop } = await setup();

    drag('A', 100);
    expect(rows().map((row) => row.style.transition)).toEqual(['none', 'none', 'none', 'none']);
    drop();

    await vi.waitFor(() => expect(order()).toBe('BACD'));
  });

  it('scrolls the page while the row is held near an edge', async () => {
    const { drag } = await setup();
    const scroller = tallPage();

    drag('A', 10);
    tick();
    expect(scroller.scrollTop).toBe(0);
    fireEvent.pointerMove(held, { pointerId: 1, clientY: 690 });
    tick();
    tick();
    expect(scroller.scrollTop).toBe(18);
    fireEvent.pointerMove(held, { pointerId: 1, clientY: 160 });
    tick();
    expect(scroller.scrollTop).toBe(16);
  });

  it('ignores another button or finger, and lets go when the page leaves', async () => {
    const { drag, host, destroy } = await setup();
    const second = grip('A');
    const scroller = tallPage();

    fireEvent.pointerDown(second, { button: 2, isPrimary: true, clientY: 400 });
    fireEvent.pointerDown(second, { button: 0, isPrimary: false, clientY: 400 });
    fireEvent.pointerMove(second, { clientY: 500 });
    fireEvent.pointerUp(second);
    expect(untouched()).toBe(true);
    drag('A', 100);
    drag('A', 290);
    destroy();
    tick();

    expect(scroller.scrollTop).toBe(0);
    expect(host.moves).toEqual([]);
  });

  it('scrolls a page without a scroller from the edges of the window', async () => {
    const { drag } = await setup();
    const page = document.documentElement;
    page.getBoundingClientRect = (): DOMRect => new DOMRect(0, -600, 390, 800);
    page.scrollTop = 600;

    drag('A', 10);
    tick();
    expect(page.scrollTop).toBe(600);
    fireEvent.pointerMove(held, { pointerId: 1, clientY: innerHeight });
    tick();

    expect(page.scrollTop).toBe(609);
    page.scrollTop = 0;
    Reflect.deleteProperty(page, 'getBoundingClientRect');
  });

  it('ends the drag when the list changes under the finger', async () => {
    const { drag, drop, host } = await setup();

    drag('A', 100);
    host.names.set(['Z', 'A', 'B', 'C', 'D']);
    await vi.waitFor(() => expect(untouched()).toBe(true));
    fireEvent.pointerMove(held, { pointerId: 1, clientY: 600 });
    expect(untouched()).toBe(true);
    drop();

    await new Promise((resolve) => setTimeout(resolve, 260));
    expect(order()).toBe('ZABCD');
    expect(host.moves).toEqual([]);
  });

  it('keeps a move whose row is still settling when another drag starts', async () => {
    const { drag, drop, host } = await setup();

    drag('A', 100);
    drop();
    drag('D');
    expect(host.moves).toEqual([1]);
    await vi.waitFor(() => expect(order()).toBe('BACD'));
    fireEvent.pointerMove(held, { pointerId: 1, clientY: 300 });
    drop();

    await vi.waitFor(() => expect(order()).toBe('BADC'));
    await vi.waitFor(() => expect(untouched()).toBe(true));
  });

  it('follows the finger that took the row, and no other', async () => {
    const { drag, drop } = await setup();

    drag('A', 100);
    fireEvent.pointerMove(held, { pointerId: 2, clientY: 700 });
    fireEvent.pointerUp(held, { pointerId: 2 });
    fireEvent.pointerDown(held, { pointerId: 2, isPrimary: false, button: 0, clientY: 700 });
    expect(shifts()[0]).toBe('0px 100px');
    drop();

    await vi.waitFor(() => expect(order()).toBe('BACD'));
  });

  it('opens from the keyboard right after a drag that no click followed', async () => {
    const { drag } = await setup();
    drag('B', 100);
    fireEvent.pointerCancel(held, { pointerId: 1 });

    fireEvent.click(held, { detail: 0 });

    expect(grip('B')).toHaveAttribute('aria-expanded', 'true');
  });

  it('shows two arrows on a tap, that follow the row and keep the focus', async () => {
    await setup();
    const arrow = (name: string): HTMLElement => screen.getByRole('button', { name });

    await userEvent.click(grip('B'));
    expect(grip('B')).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(arrow('Descendre B'));
    expect(order()).toBe('ACBD');
    await vi.waitFor(() => expect(arrow('Descendre B')).toHaveFocus());
    await userEvent.click(arrow('Descendre B'));
    await vi.waitFor(() => expect(arrow('Monter B')).toHaveFocus());
    expect(arrow('Descendre B')).toBeDisabled();
    for (let place = 0; place < 3; place++) {
      await userEvent.click(arrow('Monter B'));
    }
    expect(order()).toBe('BACD');
    await vi.waitFor(() => expect(arrow('Descendre B')).toHaveFocus());

    await userEvent.click(grip('B'));
    expect(screen.queryByRole('button', { name: 'Monter B' })).not.toBeInTheDocument();
  });

  it('closes the arrows on a tap elsewhere', async () => {
    await setup();

    await userEvent.click(grip('B'));
    await userEvent.click(grip('C'));

    expect(screen.getAllByRole('button', { name: /^Monter/ })).toHaveLength(1);
    await userEvent.click(screen.getByText('Avant'));
    expect(screen.queryByRole('button', { name: /^Monter/ })).not.toBeInTheDocument();
  });

  it('moves with the up and down keys, and stops at the ends', async () => {
    const { host } = await setup();

    grip('A').focus();
    await userEvent.keyboard('{ArrowUp}{ArrowDown}');
    await vi.waitFor(() => expect(grip('A')).toHaveFocus());
    expect(order()).toBe('BACD');
    grip('D').focus();
    await userEvent.keyboard('{ArrowDown}{ArrowUp}');

    expect(order()).toBe('BADC');
    expect(host.moves).toEqual([1, -1]);
  });
});
