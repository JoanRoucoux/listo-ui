import { playMotion, sendOff } from '@joanroucoux/listo-ui/motion';
import { UiSheet } from '@joanroucoux/listo-ui/sheet';
import { UiToast } from '@joanroucoux/listo-ui/toast';
import { render, screen } from '@testing-library/angular';

const MOTION = { duration: '--dur-short', easing: '--ease-out' } as const;
const FADE = [{ opacity: 1 }, { opacity: 0 }];

type Played = { element: Element; options: KeyframeAnimationOptions; finish: () => void; cancel: () => void };

let played: Played[];

const allow = (reduced: boolean): void => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: reduced });
  Element.prototype.animate = function (this: Element, _, options) {
    const finished = new Promise<void>((finish, cancel) =>
      played.push({ element: this, options: options as KeyframeAnimationOptions, finish, cancel }),
    );
    return { finished } as unknown as Animation;
  };
};

const settle = (): boolean => screen.getByRole('dialog').dispatchEvent(new Event('animationend'));

const element = (): HTMLElement => document.body.appendChild(document.createElement('div'));

describe('motion', () => {
  const { matchMedia } = window;

  beforeEach(() => {
    played = [];
    vi.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockImplementation(() => document.body);
  });

  afterEach(() => {
    window.matchMedia = matchMedia;
    Reflect.deleteProperty(Element.prototype, 'animate');
    document.documentElement.removeAttribute('style');
    vi.restoreAllMocks();
  });

  it.each([
    ['220ms', 220],
    ['.22s', 220],
    ['', 0],
  ])('reads a duration written %s', (token, duration) => {
    allow(false);
    document.documentElement.style.setProperty('--dur-short', token);
    document.documentElement.style.setProperty('--ease-out', 'linear');

    playMotion(element(), FADE, MOTION);

    expect(played[0]!.options).toMatchObject({ duration, easing: 'linear' });
  });

  it('takes a duration in milliseconds as it is', () => {
    allow(false);

    playMotion(element(), FADE, { duration: 180, easing: '--ease-out' });

    expect(played[0]!.options).toMatchObject({ duration: 180 });
  });

  it('plays nothing under reduced motion, nor where nothing can play', () => {
    expect(playMotion(element(), FADE, MOTION)).toBeUndefined();
    allow(true);
    expect(playMotion(element(), FADE, MOTION)).toBeUndefined();
    expect(played).toEqual([]);
  });

  it.each(['finish', 'cancel'] as const)('sends an element off, out of reach, until the end (%s)', async (end) => {
    allow(false);
    const leaving = element();
    const place = vi.fn();

    sendOff(leaving, place, () => playMotion(leaving, FADE, MOTION));

    expect(place).toHaveBeenCalledWith(leaving);
    expect(leaving).toHaveAttribute('aria-hidden', 'true');
    expect(leaving.inert).toBe(true);
    expect(leaving).toBeInTheDocument();
    played[0]![end]();
    await vi.waitFor(() => expect(leaving).not.toBeInTheDocument());
  });

  it('removes the element at once when nothing plays', () => {
    const leaving = element();

    sendOff(
      leaving,
      () => undefined,
      () => undefined,
    );

    expect(leaving).not.toBeInTheDocument();
  });

  it('lets a closed sheet slide away while the page is already usable', async () => {
    allow(false);
    const { rerender } = await render('<ui-sheet title="Terminer" [open]="open"><p>Corps</p></ui-sheet>', {
      imports: [UiSheet],
      componentProperties: { open: true },
    });

    settle();
    await rerender({ componentProperties: { open: false } });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Corps').closest('[data-leaving]')).toHaveAttribute('aria-hidden', 'true');
    played.forEach(({ finish }) => finish());
    await vi.waitFor(() => expect(screen.queryByText('Corps')).toBeNull());
  });

  it('lets a destroyed sheet slide away too', async () => {
    allow(false);
    const { fixture } = await render('<ui-sheet title="Terminer"><p>Corps</p></ui-sheet>', { imports: [UiSheet] });

    settle();
    fixture.destroy();

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Corps')).toBeInTheDocument();
    played.forEach(({ finish }) => finish());
    await vi.waitFor(() => expect(screen.queryByText('Corps')).toBeNull());
  });

  it('takes a sheet closed during its own entry away at once', async () => {
    allow(false);
    const { rerender } = await render('<ui-sheet title="Terminer" [open]="open"><p>Corps</p></ui-sheet>', {
      imports: [UiSheet],
      componentProperties: { open: true },
    });

    await rerender({ componentProperties: { open: false } });

    expect(played).toEqual([]);
    expect(screen.queryByText('Corps')).toBeNull();
  });

  it.each([
    ['a floating toast leaves', true, 1],
    ['a toast in the page just goes', false, 0],
  ])('%s', async (_, floating, count) => {
    allow(false);
    const { fixture } = await render('<ui-toast title="Fait" [floating]="floating" />', {
      imports: [UiToast],
      componentProperties: { floating },
    });
    await fixture.whenStable();

    fixture.destroy();

    expect(played).toHaveLength(count);
    expect(document.querySelectorAll('[data-leaving]')).toHaveLength(count);
    played.forEach(({ finish }) => finish());
    await vi.waitFor(() => expect(document.querySelector('[data-leaving]')).toBeNull());
  });

  it.each([
    ['top', '0 -24px'],
    ['bottom', '0 24px'],
  ])('lets a toast placed at the %s leave the way it came', async (placement, away) => {
    allow(false);
    const frames: Keyframe[][] = [];
    Element.prototype.animate = (keyframes) => {
      frames.push(keyframes as Keyframe[]);
      return { finished: Promise.resolve() } as unknown as Animation;
    };
    const { fixture } = await render('<ui-toast title="Fait" [placement]="placement" [floating]="true" />', {
      imports: [UiToast],
      componentProperties: { placement },
    });
    await fixture.whenStable();

    fixture.destroy();

    expect(frames[0]?.[1]).toMatchObject({ translate: away });
  });
});
