export type Motion = {
  readonly duration: '--dur-micro' | '--dur-short' | '--dur-medium' | '--dur-long' | '--dur-peek' | number;
  readonly easing: '--ease-out' | '--ease-drawer' | '--ease-move';
};

const REDUCED = '(prefers-reduced-motion: reduce)';

const milliseconds = (token: string): number => parseFloat(token) * (token.endsWith('ms') ? 1 : 1000);

export function playMotion(element: Element, keyframes: Keyframe[], motion: Motion): Animation | undefined {
  const view = element.ownerDocument.defaultView;

  if (typeof element.animate !== 'function' || !view || view.matchMedia(REDUCED).matches) {
    return undefined;
  }

  const tokens = view.getComputedStyle(element.ownerDocument.documentElement);

  return element.animate(keyframes, {
    duration:
      typeof motion.duration === 'number'
        ? motion.duration
        : milliseconds(tokens.getPropertyValue(motion.duration).trim()) || 0,
    easing: tokens.getPropertyValue(motion.easing).trim() || 'ease-out',
    fill: 'forwards',
  });
}

export function sendOff(
  element: HTMLElement,
  place: (element: HTMLElement) => void,
  play: () => Animation | undefined,
): void {
  element.inert = true;
  element.setAttribute('aria-hidden', 'true');
  element.dataset['leaving'] = '';
  place(element);

  const remove = (): void => element.remove();
  const animation = play();

  if (animation) {
    animation.finished.then(remove, remove);
  } else {
    remove();
  }
}
