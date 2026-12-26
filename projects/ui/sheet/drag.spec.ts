import { render, screen } from '@testing-library/angular';

import { UiSheet } from './sheet';

type Played = { frames: Keyframe[]; options: KeyframeAnimationOptions; cancel: () => void };

let played: Played[];
let cancelled: Element[];

const HEIGHT = 500;

const stubAnimations = (reduced = false): void => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: reduced });
  Element.prototype.animate = (frames, options) => {
    const cancel = vi.fn();
    played.push({ frames: frames as Keyframe[], options: options as KeyframeAnimationOptions, cancel });
    return { finished: Promise.resolve(), cancel } as unknown as Animation;
  };
  Element.prototype.getAnimations = function (this: Element) {
    return [{ cancel: () => cancelled.push(this) } as unknown as Animation];
  };
};

const pointer = (target: Element, type: string, clientY: number, time: number, init: PointerEventInit = {}): void => {
  const event = new PointerEvent(type, { bubbles: true, pointerId: 1, isPrimary: true, buttons: 1, clientY, ...init });

  Object.defineProperty(event, 'timeStamp', { value: time });
  target.dispatchEvent(event);
};

type Setup = Awaited<ReturnType<typeof render>> & {
  closed: () => void;
  panel: HTMLElement;
  header: HTMLElement;
  scrim: HTMLElement;
  drag: (moves: readonly [number, number][], end?: string, upAt?: number) => void;
};

const setup = async (template = '<ui-sheet title="Terminer" (closed)="closed()" />'): Promise<Setup> => {
  const closed = vi.fn();
  const view = await render(template, { imports: [UiSheet], componentProperties: { closed } });
  const panel = screen.getByRole('dialog');
  const header = panel.firstElementChild as HTMLElement;
  const scrim = panel.previousElementSibling as HTMLElement;
  const drag = (moves: readonly [number, number][], end = 'pointerup', upAt = 0): void => {
    const [y, time] = moves.at(-1)!;

    pointer(header, 'pointerdown', 0, 0);
    moves.forEach(([clientY, at]) => pointer(header, 'pointermove', clientY, at));
    pointer(header, end, y, upAt || time + 10);
  };

  return { ...view, closed, panel, header, scrim, drag };
};

describe('UiSheet header drag', () => {
  const { matchMedia } = window;

  beforeEach(() => {
    played = [];
    cancelled = [];
    stubAnimations();
    HTMLElement.prototype.setPointerCapture = vi.fn();
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(HEIGHT);
    vi.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockImplementation(() => document.body);
  });

  afterEach(() => {
    window.matchMedia = matchMedia;
    Reflect.deleteProperty(Element.prototype, 'animate');
    Reflect.deleteProperty(Element.prototype, 'getAnimations');
    Reflect.deleteProperty(HTMLElement.prototype, 'setPointerCapture');
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows a grab handle and header only when it can be closed', async () => {
    await render('<ui-sheet title="Un" /><ui-sheet title="Deux" [dismissible]="false" />', { imports: [UiSheet] });
    const [first, second] = screen.getAllByRole('dialog').map((panel) => panel.firstElementChild as HTMLElement);

    expect(first).toHaveClass('touch-none', 'cursor-grab');
    expect(first!.querySelector('span[aria-hidden="true"]')).toHaveClass('bg-(--muted)', 'opacity-50');
    expect(second).not.toHaveClass('touch-none');
    expect(second!.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it('opens scrim and panel together', async () => {
    const { scrim, panel } = await setup();

    expect(scrim).toHaveClass('sheet-shade');
    expect(panel).toHaveClass('sheet-in');
  });

  it('follows the finger past its first pixels and fades the scrim', async () => {
    const { header, panel, scrim } = await setup();

    pointer(header, 'pointerdown', 100, 0);
    pointer(header, 'pointermove', 104, 10);
    expect(panel.style.translate).toBe('');
    pointer(header, 'pointermove', 110, 20);
    pointer(header, 'pointermove', 210, 120);

    expect(panel.style.translate).toBe('0px 100px');
    expect(scrim.style.opacity).toBe('0.8');
    expect(header.setPointerCapture).toHaveBeenCalledWith(1);
    expect(cancelled).toEqual([panel, scrim]);
  });

  it('resists upwards', async () => {
    const { header, panel, scrim } = await setup();

    pointer(header, 'pointerdown', 300, 0);
    pointer(header, 'pointermove', 290, 10);
    pointer(header, 'pointermove', 190, 100);

    const shown = Number.parseFloat(panel.style.translate.split(' ')[1]!);
    expect(shown).toBeCloseTo((-100 * HEIGHT * 0.55) / (HEIGHT + 0.55 * 100), 3);
    expect(scrim.style.opacity).toBe('1');
  });

  it('comes back from a short pull', async () => {
    const { closed, panel, scrim, drag } = await setup();

    drag(
      [
        [10, 100],
        [50, 500],
      ],
      'pointerup',
      900,
    );

    expect(closed).not.toHaveBeenCalled();
    expect(panel.style.translate).toBe('');
    expect(scrim.style.opacity).toBe('');
    expect(played.map(({ frames }) => frames)).toEqual([
      [{ translate: '0px 40px' }, { translate: '0 0' }],
      [{ opacity: '0.92' }, { opacity: 1 }],
    ]);
    await vi.waitFor(() => expect(played[0]!.cancel).toHaveBeenCalled());
  });

  it('closes past a third of its height, from where it was let go', async () => {
    const { closed, drag, fixture } = await setup();

    drag(
      [
        [10, 100],
        [260, 2000],
      ],
      'pointerup',
      2500,
    );
    await fixture.whenStable();

    expect(closed).toHaveBeenCalledTimes(1);
    expect(played.map(({ frames, options }) => [frames, options.duration])).toEqual([
      [[{ opacity: 0.5 }, { opacity: 0 }], 320],
      [[{ translate: '0 250px' }, { translate: '0 100%' }], 320],
    ]);
  });

  it('closes on a flick, at the speed of the finger', async () => {
    const { closed, drag, fixture } = await setup();

    drag([
      [10, 10],
      [30, 20],
      [70, 40],
    ]);
    await fixture.whenStable();

    expect(closed).toHaveBeenCalledTimes(1);
    const [scrim, panel] = played;
    expect(scrim!.options.duration).toBe(panel!.options.duration);
    expect(panel!.options.duration as number).toBeGreaterThanOrEqual(160);
    expect(panel!.options.duration as number).toBeLessThan(320);
  });

  it('never leaves faster than the quickest', async () => {
    const { drag, fixture } = await setup();

    drag([
      [10, 1],
      [200, 2],
    ]);
    await fixture.whenStable();

    expect(played[0]!.options.duration).toBe(160);
  });

  it('comes back when thrown upwards', async () => {
    const { closed, drag } = await setup();

    drag([
      [10, 100],
      [260, 1000],
      [230, 1010],
    ]);

    expect(closed).not.toHaveBeenCalled();
  });

  it('settles back on a cancelled pointer', async () => {
    const { closed, panel, drag } = await setup();

    drag(
      [
        [10, 100],
        [400, 120],
      ],
      'pointercancel',
    );

    expect(closed).not.toHaveBeenCalled();
    expect(panel.style.translate).toBe('');
  });

  it('plays nothing back when let go where it started', async () => {
    const { closed, drag } = await setup();

    drag([
      [10, 100],
      [10, 400],
    ]);

    expect(closed).not.toHaveBeenCalled();
    expect(played).toEqual([]);
  });

  it('ignores a second finger', async () => {
    const { header, panel, closed } = await setup();

    pointer(header, 'pointerdown', 0, 0);
    pointer(header, 'pointermove', 10, 10);
    pointer(header, 'pointerdown', 0, 20, { pointerId: 2, isPrimary: false });
    pointer(header, 'pointermove', 400, 30, { pointerId: 2, isPrimary: false });
    pointer(header, 'pointerup', 400, 40, { pointerId: 2, isPrimary: false });
    pointer(header, 'pointermove', 60, 400);

    expect(panel.style.translate).toBe('0px 50px');
    expect(closed).not.toHaveBeenCalled();
  });

  it('never starts on the close control, nor with another button than the first', async () => {
    const { header, panel } = await setup();

    pointer(screen.getByRole('button', { name: 'Fermer' }), 'pointerdown', 0, 0);
    pointer(header, 'pointermove', 200, 10);
    pointer(header, 'pointerdown', 0, 20, { button: 2 });
    pointer(header, 'pointermove', 200, 30);

    expect(panel.style.translate).toBe('');
  });

  it('forgets a press whose release it never saw', async () => {
    const { header, panel } = await setup();

    pointer(header, 'pointerdown', 0, 0);
    pointer(header, 'pointermove', 200, 10, { buttons: 0 });
    pointer(header, 'pointermove', 300, 20);

    expect(panel.style.translate).toBe('');
  });

  it('does not drag a sheet that cannot be closed', async () => {
    const { panel, drag, closed } = await setup('<ui-sheet [dismissible]="false" (closed)="closed()" />');

    drag([
      [10, 10],
      [400, 20],
    ]);

    expect(panel.style.translate).toBe('');
    expect(closed).not.toHaveBeenCalled();
  });

  it('still drags and closes under reduced motion, without animating', async () => {
    stubAnimations(true);
    const { panel, drag, closed, fixture } = await setup();

    drag([
      [10, 10],
      [400, 20],
    ]);
    await fixture.whenStable();

    expect(closed).toHaveBeenCalledTimes(1);
    expect(played).toEqual([]);
    expect(panel).not.toBeInTheDocument();
  });

  it('navigates through closeHref when pulled down', async () => {
    const assign = vi.fn();
    vi.stubGlobal('location', { assign });
    const { drag } = await setup('<ui-sheet closeHref="/liste" (closed)="closed()" />');

    drag([
      [10, 10],
      [400, 20],
    ]);

    expect(assign).toHaveBeenCalledWith('/liste');
  });
});
