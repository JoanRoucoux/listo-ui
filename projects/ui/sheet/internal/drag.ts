import { playMotion } from '@joanroucoux/listo-ui/motion';

const START = 6;
const GIVE = 0.55;
const GLIDE = 99;
const LET_GO = 0.35;
const FLICK = 0.5;
const QUICKEST = 160;
const SLOWEST = 320;
const STILL = 80;

const SETTLE = { duration: '--dur-medium', easing: '--ease-drawer' } as const;

export type LetGo = { readonly at: number; readonly shade: number; readonly duration: number };

type Parts = { readonly header: HTMLElement; readonly panel: HTMLElement; readonly scrim: HTMLElement };

type Hooks = {
  readonly enabled: () => boolean;
  readonly grabbed: () => void;
  readonly thrown: (letGo: LetGo) => void;
};

type Grab = {
  readonly id: number;
  y: number;
  from: number;
  at: number;
  speed: number;
  seen: number;
  when: number;
  on: boolean;
};

export function dragToDismiss({ header, panel, scrim }: Parts, { enabled, grabbed, thrown }: Hooks): void {
  let grab: Grab | null = null;

  const height = (): number => panel.offsetHeight || 1;

  const position = (): number => {
    const [, y = '0'] = getComputedStyle(panel).translate?.split(' ') ?? [];

    return parseFloat(y) * (y.endsWith('%') ? height() / 100 : 1) || 0;
  };

  const follow = (at: number): number => {
    const shown = at < 0 ? (at * height() * GIVE) / (height() - GIVE * at) : at;

    panel.style.translate = `0px ${shown}px`;
    scrim.style.opacity = String(1 - Math.max(0, shown) / height());

    return shown;
  };

  const settle = (at: number): void => {
    const from = { panel: panel.style.translate, scrim: scrim.style.opacity };

    panel.style.translate = '';
    scrim.style.opacity = '';

    if (!at) {
      return;
    }

    for (const motion of [
      playMotion(panel, [{ translate: from.panel }, { translate: '0 0' }], SETTLE),
      playMotion(scrim, [{ opacity: from.scrim }, { opacity: 1 }], SETTLE),
    ]) {
      motion?.finished.then(
        () => motion.cancel(),
        () => undefined,
      );
    }
  };

  const take = (held: Grab, event: PointerEvent): void => {
    held.on = true;
    held.y = event.clientY;
    held.from = position();
    header.setPointerCapture(event.pointerId);
    [panel, scrim].forEach((part) => part.getAnimations?.().forEach((motion) => motion.cancel()));
    grabbed();
  };

  const release = (event: PointerEvent): void => {
    const held = grab;

    if (!held || held.id !== event.pointerId) {
      return;
    }

    grab = null;

    if (!held.on) {
      return;
    }

    const speed = event.timeStamp - held.when > STILL ? 0 : held.speed;
    const far = speed > -FLICK && held.at + speed * GLIDE > height() * LET_GO;

    if (event.type === 'pointerup' && held.at > 0 && (speed > FLICK || far)) {
      const rest = height() - held.at;

      thrown({
        at: held.at,
        shade: 1 - held.at / height(),
        duration: Math.min(SLOWEST, Math.max(QUICKEST, speed > 0 ? rest / speed : SLOWEST)),
      });
      return;
    }

    settle(held.at);
  };

  header.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest('button, a') || !enabled()) {
      return;
    }

    grab = {
      id: event.pointerId,
      y: event.clientY,
      from: 0,
      at: 0,
      speed: 0,
      seen: event.clientY,
      when: event.timeStamp,
      on: false,
    };
  });

  header.addEventListener('pointermove', (event) => {
    const held = grab;

    if (!held || held.id !== event.pointerId) {
      return;
    }

    if (!held.on) {
      if (!event.buttons) {
        grab = null;
        return;
      }
      if (Math.abs(event.clientY - held.y) < START) {
        return;
      }
      take(held, event);
    }

    const lapse = Math.max(1, event.timeStamp - held.when);

    held.speed = 0.6 * ((event.clientY - held.seen) / lapse) + 0.4 * held.speed;
    held.seen = event.clientY;
    held.when = event.timeStamp;
    held.at = follow(held.from + event.clientY - held.y);
  });

  header.addEventListener('pointerup', release);
  header.addEventListener('pointercancel', release);
}
