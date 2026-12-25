import { TestBed } from '@angular/core/testing';

import { type RenderResult, render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiTab, UiTabBar } from '../tab-bar';

describe('UiTabBar while the page scrolls', () => {
  const PHONE = '(width < 64rem)';

  let frames: Map<number, FrameRequestCallback>;
  let frameId: number;
  let phone: boolean;
  let listeners: Set<() => void>;
  let queries: string[];

  type Scroller = { element: HTMLElement; top: number; height: number; view: number };

  const createScroller = (top = 0, height = 2000, view = 500): Scroller => {
    const scroller: Scroller = { element: document.createElement('main'), top, height, view };

    Object.defineProperties(scroller.element, {
      scrollTop: { get: () => scroller.top },
      scrollHeight: { get: () => scroller.height },
      clientHeight: { get: () => scroller.view },
    });

    return scroller;
  };

  const flush = (): void => {
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((frame) => frame(0));
  };

  const scrollTo = async (scroller: Scroller, top: number): Promise<void> => {
    scroller.top = top;
    scroller.element.dispatchEvent(new Event('scroll'));
    flush();
    await settle();
  };

  const settle = async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve));
    TestBed.tick();
  };

  const full = (): HTMLElement => document.querySelector('[data-tab-bar-full]') as HTMLElement;
  const round = (): HTMLElement => document.querySelector('[data-tab-bar-round]') as HTMLElement;

  const expectShrunk = (): void => {
    expect(full()).toHaveClass('opacity-0', 'pointer-events-none');
    expect(round()).toHaveClass('opacity-100', 'pointer-events-auto');
  };

  const expectExpanded = (): void => {
    expect(full()).toHaveClass('opacity-100', 'pointer-events-auto');
    expect(round()).toHaveClass('opacity-0', 'pointer-events-none');
  };

  const SCROLLING = `
    <nav ui-tab-bar [floating]="true" [scroller]="scroller">
      <a ui-tab href="/liste" label="Liste" icon="list" iconCurrent="list-filled" [current]="current === 'Liste'"></a>
      <a ui-tab href="/recettes" label="Recettes" icon="book" iconCurrent="book-filled" [current]="current === 'Recettes'"></a>
    </nav>
  `;

  const create = async (
    scroller: HTMLElement | undefined,
    current: string | null = 'Liste',
  ): Promise<RenderResult<unknown>> => {
    const result = await render(SCROLLING, {
      imports: [UiTabBar, UiTab],
      componentProperties: { scroller, current },
    });
    await settle();

    return result;
  };

  beforeEach(() => {
    frames = new Map();
    frameId = 0;
    phone = true;
    listeners = new Set();
    queries = [];

    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.set(++frameId, callback);
      return frameId;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
    vi.stubGlobal('matchMedia', (query: string) => {
      queries.push(query);
      return {
        get matches() {
          return phone;
        },
        addEventListener: (_: string, listener: () => void) => listeners.add(listener),
        removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
      };
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('never shrinks without a scroller', async () => {
    await create(undefined);

    expectExpanded();
    expect(queries).toEqual([PHONE]);
  });

  it('shrinks once past 48px and moving down by more than 4px', async () => {
    const scroller = createScroller();
    await create(scroller.element);

    await scrollTo(scroller, 48);
    expectExpanded();

    await scrollTo(scroller, 49);
    expectShrunk();
  });

  it('ignores a downward move of 4px or less from rest', async () => {
    const scroller = createScroller(100);
    await create(scroller.element);

    await scrollTo(scroller, 104);
    expectExpanded();

    await scrollTo(scroller, 105);
    expectShrunk();
  });

  it('expands on a scroll up of more than 4px, measured from the furthest point', async () => {
    const scroller = createScroller();
    await create(scroller.element);
    await scrollTo(scroller, 300);
    await scrollTo(scroller, 310);

    await scrollTo(scroller, 306);
    expectShrunk();

    await scrollTo(scroller, 305);
    expectExpanded();

    await scrollTo(scroller, 309);
    expectExpanded();

    await scrollTo(scroller, 310);
    expectShrunk();
  });

  it('expands at the top', async () => {
    const scroller = createScroller();
    await create(scroller.element);
    await scrollTo(scroller, 100);

    await scrollTo(scroller, 0);

    expectExpanded();
  });

  it('keeps its state through the rubber band at both ends', async () => {
    const scroller = createScroller();
    await create(scroller.element);

    await scrollTo(scroller, -80);
    await scrollTo(scroller, 0);
    expectExpanded();

    await scrollTo(scroller, 1500);
    await scrollTo(scroller, 1580);
    await scrollTo(scroller, 1500);
    expectShrunk();
  });

  it('never shrinks a page too short to scroll', async () => {
    const scroller = createScroller(0, 500, 500);
    await create(scroller.element);

    await scrollTo(scroller, 120);

    expectExpanded();
  });

  it('expands when the content becomes shorter', async () => {
    const scroller = createScroller();
    await create(scroller.element);
    await scrollTo(scroller, 300);

    scroller.height = 1200;
    scroller.element.append(document.createElement('p'));
    await settle();
    flush();
    await settle();

    expectExpanded();
  });

  it('expands when shorter content pulls the position up by 4px or less', async () => {
    const scroller = createScroller();
    await create(scroller.element);
    await scrollTo(scroller, 1500);

    scroller.height = 1998;
    await scrollTo(scroller, 1498);

    expectExpanded();
  });

  it('reads at most once per animation frame, on a passive listener', async () => {
    const scroller = createScroller();
    const add = vi.spyOn(scroller.element, 'addEventListener');
    await create(scroller.element);

    scroller.element.dispatchEvent(new Event('scroll'));
    scroller.element.dispatchEvent(new Event('scroll'));

    expect(frames.size).toBe(1);
    expect(add).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true });
  });

  it('follows a scroller that arrives, changes or leaves after the first render', async () => {
    const first = createScroller();
    const second = createScroller();
    const { rerender } = await create(undefined);

    await rerender({ componentProperties: { scroller: first.element, current: 'Liste' } });
    await settle();
    await scrollTo(first, 200);
    expectShrunk();

    await rerender({ componentProperties: { scroller: second.element, current: 'Liste' } });
    await settle();
    expectExpanded();
    await scrollTo(first, 400);
    expectExpanded();
    await scrollTo(second, 200);
    expectShrunk();

    await rerender({ componentProperties: { scroller: undefined, current: 'Liste' } });
    await settle();
    expectExpanded();
  });

  it('expands on a tap of the round button, which gives its focus back', async () => {
    const scroller = createScroller();
    await create(scroller.element);
    await scrollTo(scroller, 200);
    const blur = vi.spyOn(round(), 'blur');

    await userEvent.click(round());
    await settle();

    expectExpanded();
    expect(blur).toHaveBeenCalled();
  });

  it('expands when a tab receives focus, and stays expanded while it shows its ring', async () => {
    const scroller = createScroller();
    await create(scroller.element);
    await scrollTo(scroller, 200);

    await userEvent.tab();
    await settle();

    expect(screen.getByRole('link', { name: 'Liste' })).toHaveFocus();
    expectExpanded();

    await scrollTo(scroller, 300);
    expectExpanded();
  });

  it('keeps the tabs named and in the tab order while shrunk, the round button out of both', async () => {
    const scroller = createScroller();
    await create(scroller.element);
    await scrollTo(scroller, 200);

    expectShrunk();
    expect(screen.getByRole('link', { name: 'Recettes' }).tabIndex).toBe(0);
    expect(round()).toHaveAttribute('aria-hidden', 'true');
    expect(round()).toHaveAttribute('tabindex', '-1');
    expect(round()).toHaveAttribute('type', 'button');
  });

  it('shows the current icon as an ink disc inside the glass rim', async () => {
    const scroller = createScroller();
    const { rerender } = await create(scroller.element);

    expect(round()).toHaveClass('size-(--tabbar)', 'left-0', 'p-[6px]', 'glass', 'shadow-(--glass-rim)');
    const disc = round().firstElementChild as HTMLElement;
    expect(disc).toHaveClass('bg-(--ink)', 'text-(--paper)', 'rounded-(--radius-pill)');
    expect(disc.querySelector('svg')).toHaveAttribute('width', '22');
    const list = disc.querySelector('svg')?.innerHTML;

    await rerender({ componentProperties: { scroller: scroller.element, current: 'Recettes' } });
    await settle();

    expect(disc.querySelector('svg')?.innerHTML).not.toBe(list);
    expect(disc.querySelector('svg')).toHaveAttribute('fill', 'currentColor');
  });

  it('never shrinks without a current tab', async () => {
    const scroller = createScroller();
    await create(scroller.element, null);

    await scrollTo(scroller, 200);

    expectExpanded();
  });

  it('only shrinks below 64rem, and follows the viewport', async () => {
    phone = false;
    const scroller = createScroller();
    await create(scroller.element);
    await scrollTo(scroller, 200);
    expectExpanded();

    phone = true;
    listeners.forEach((listener) => listener());
    await settle();
    await scrollTo(scroller, 300);
    expectShrunk();

    phone = false;
    listeners.forEach((listener) => listener());
    await settle();
    expectExpanded();
  });

  it('never shrinks without matchMedia', async () => {
    vi.stubGlobal('matchMedia', undefined);
    const scroller = createScroller();
    await create(scroller.element);

    await scrollTo(scroller, 200);

    expectExpanded();
  });

  it('listens to nothing without a window', async () => {
    const scroller = createScroller();
    const add = vi.spyOn(scroller.element, 'addEventListener');
    const { rerender } = await create(undefined);

    const browser = window;
    vi.stubGlobal('window', undefined);
    await rerender({ componentProperties: { scroller: scroller.element, current: 'Liste' } });
    TestBed.tick();
    vi.stubGlobal('window', browser);

    expect(add).not.toHaveBeenCalled();
  });

  it('folds towards the current tab, opacity alone under reduced motion, and not on first render', async () => {
    const scroller = createScroller();
    const componentProperties = { scroller: scroller.element, current: 'Recettes' };
    const { fixture } = await render(SCROLLING, {
      imports: [UiTabBar, UiTab],
      componentProperties,
      detectChangesOnRender: false,
    });

    fixture.componentRef.changeDetectorRef.detectChanges();
    expect(full().className + round().className).not.toMatch(/transition|delay|duration/);
    await settle();

    const [list, recipes] = screen.getAllByRole('link');
    expect(full()).toHaveClass('transition-[clip-path,opacity]', 'motion-reduce:transition-[opacity]');
    expect(round()).toHaveClass('transition-[opacity]');
    expect(recipes!.style.translate).toBe('');

    await scrollTo(scroller, 100);

    expect(recipes!.style.translate).toContain('150%');
    expect(screen.getByText('Recettes')).toHaveClass('opacity-0');
    expect(list!.style.translate).toBe('');
  });

  it('removes every listener, pending frame and observer when destroyed', async () => {
    const scroller = createScroller();
    const remove = vi.spyOn(scroller.element, 'removeEventListener');
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
    const { fixture } = await create(scroller.element);
    scroller.element.dispatchEvent(new Event('scroll'));

    fixture.destroy();

    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(disconnect).toHaveBeenCalled();
    expect(frames.size).toBe(0);
    expect(listeners.size).toBe(0);
  });
});
