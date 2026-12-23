import { type Signal, effect, signal } from '@angular/core';

const SHRINK_AFTER = 48;
const DIRECTION_THRESHOLD = 4;
const PHONE_QUERY = '(width < 64rem)';

type Direction = 'up' | 'down' | null;

export type ShrinkOnScroll = {
  readonly shrunk: Signal<boolean>;
  readonly expand: () => void;
};

export function injectShrinkOnScroll(
  scroller: Signal<HTMLElement | null | undefined>,
  holds: () => boolean,
): ShrinkOnScroll {
  const shrunk = signal(false);
  const phone = signal(false);

  effect((onCleanup) => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const query = window.matchMedia(PHONE_QUERY);
    const update = (): void => phone.set(query.matches);

    update();
    query.addEventListener('change', update);
    onCleanup(() => query.removeEventListener('change', update));
  });

  effect((onCleanup) => {
    const element = scroller();

    shrunk.set(false);

    if (!element || !phone() || typeof window === 'undefined') {
      return;
    }

    const limit = (): number => Math.max(0, element.scrollHeight - element.clientHeight);
    const position = (max: number): number => Math.min(Math.max(element.scrollTop, 0), max);

    let max = limit();
    let anchor = position(max);
    let direction: Direction = null;
    let frame: number | null = null;

    const read = (): void => {
      frame = null;

      const previous = max;
      max = limit();
      const next = position(max);

      if (max < previous || next === 0) {
        anchor = next;
        direction = null;
        shrunk.set(false);
        return;
      }

      if (next === anchor) {
        return;
      }

      const heading: Direction = next > anchor ? 'down' : 'up';

      if (heading !== direction && Math.abs(next - anchor) <= DIRECTION_THRESHOLD) {
        return;
      }

      direction = heading;
      anchor = next;

      if (heading === 'up') {
        shrunk.set(false);
      } else if (next > SHRINK_AFTER && !holds()) {
        shrunk.set(true);
      }
    };

    const schedule = (): void => {
      frame ??= requestAnimationFrame(read);
    };

    element.addEventListener('scroll', schedule, { passive: true });

    const content = new MutationObserver(schedule);
    content.observe(element, { childList: true, subtree: true });

    onCleanup(() => {
      element.removeEventListener('scroll', schedule);
      content.disconnect();

      if (frame !== null) {
        cancelAnimationFrame(frame);
      }
    });
  });

  return { shrunk: shrunk.asReadonly(), expand: () => shrunk.set(false) };
}
