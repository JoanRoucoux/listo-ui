const ROW = '[data-sort-row]';
const EDGE = 72;
const FASTEST = 9;
const SETTLE = 220;
const UNTOUCHED = 100;

const LIFT = 'scale var(--dur-micro) var(--ease-out), box-shadow var(--dur-micro) var(--ease-out)';
const DROP =
  'translate var(--dur-short) var(--ease-out), scale var(--dur-short) var(--ease-out), box-shadow var(--dur-short) var(--ease-out)';
const ASIDE = 'translate var(--dur-short) var(--ease-move)';

export type Lifted = {
  readonly move: (y: number) => void;
  readonly drop: (kept: boolean) => void;
  readonly cancel: () => void;
};

let flush: (() => void) | undefined;

export const settle = (): void => flush?.();

const scrollerOf = (row: HTMLElement): Element => {
  let box = row.parentElement;
  while (box && !(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))) {
    box = box.parentElement;
  }
  return box ?? row.ownerDocument.documentElement;
};

export const liftRow = (handle: HTMLElement, startY: number, dropped: (by: number) => void): Lifted => {
  settle();
  const row = handle.closest<HTMLElement>(ROW)!;
  const list = row.parentElement!;
  const rows = [...list.children].filter((other): other is HTMLElement => other.matches(ROW));
  const from = rows.indexOf(row);
  const scroller = scrollerOf(row);
  const startScroll = scroller.scrollTop;
  const places = rows.map(({ offsetTop, offsetHeight }) => ({ top: offsetTop, height: offsetHeight }));
  const own = places[from]!;
  const last = places.at(-1)!;
  const gap = places.length > 1 ? places[1]!.top - places[0]!.top - places[0]!.height : 0;
  const lowest = places[0]!.top - own.top;
  const highest = last.top + last.height - own.top - own.height;
  const page = row.ownerDocument.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let y = startY;
  let to = from;
  let frame = 0;
  let over = false;
  let settling: ReturnType<typeof setTimeout> | undefined;

  const glide = (transition: string): string => (still ? 'none' : transition);

  for (const other of rows) {
    other.style.transition = glide(other === row ? LIFT : ASIDE);
  }
  Object.assign(row.style, { position: 'relative', zIndex: '1', scale: '1.03', boxShadow: 'var(--lift-xl)' });

  const clear = (): void => {
    for (const { style } of rows) {
      for (const name of ['transition', 'translate', 'scale', 'position', 'z-index', 'box-shadow']) {
        style.removeProperty(name);
      }
    }
  };

  const cancel = (): void => {
    if (over) {
      return;
    }
    over = true;
    changed.disconnect();
    cancelAnimationFrame(frame);
    clearTimeout(settling);
    flush = undefined;
    clear();
  };
  const changed = new MutationObserver(cancel);
  changed.observe(list, { childList: true });

  const place = (): void => {
    const by = Math.min(highest, Math.max(lowest, y - startY + scroller.scrollTop - startScroll));
    const top = own.top + by;
    const bottom = top + own.height;
    const middles = places.map((other) => other.top + other.height / 2);
    const above = middles.findIndex((middle, index) => index < from && top < middle);
    const passed = middles.filter((middle, index) => index > from && bottom > middle).length;
    to = above >= 0 ? above : from + passed;
    row.style.translate = `0 ${by}px`;
    rows.forEach((other, index) => {
      if (other !== row) {
        const shift = index > from && index <= to ? -1 : index < from && index >= to ? 1 : 0;
        other.style.translate = `0 ${shift * (own.height + gap)}px`;
      }
    });
  };

  const scroll = (): void => {
    const box = scroller.getBoundingClientRect();
    const top = Math.max(box.top, 0);
    const bottom = scroller === page ? innerHeight : Math.min(box.bottom, innerHeight);
    const beyond = Math.min(0, y - top - EDGE) || Math.max(0, y - bottom + EDGE);
    if (beyond) {
      scroller.scrollTop += Math.sign(beyond) * Math.min(FASTEST, Math.abs(beyond) / 6);
      place();
    }
    frame = requestAnimationFrame(scroll);
  };
  frame = requestAnimationFrame(scroll);

  const hand = (): void => {
    clearTimeout(settling);
    if (to === from) {
      cancel();
      return;
    }
    flush = cancel;
    settling = setTimeout(cancel, UNTOUCHED);
    dropped(to - from);
  };

  return {
    move: (next) => {
      y = next;
      if (!over) {
        place();
      }
    },
    drop: (kept) => {
      if (over) {
        return;
      }
      cancelAnimationFrame(frame);
      to = kept ? to : from;
      const slot = places[to]!;
      const by = (to > from ? slot.top + slot.height - own.height : slot.top) - own.top;
      if (!kept) {
        rows.forEach((other) => (other.style.translate = '0 0'));
      }
      row.style.transition = glide(DROP);
      row.style.translate = `0 ${by}px`;
      row.style.removeProperty('scale');
      row.style.removeProperty('box-shadow');
      flush = hand;
      settling = setTimeout(hand, still ? 0 : SETTLE);
    },
    cancel,
  };
};
