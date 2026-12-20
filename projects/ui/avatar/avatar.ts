import { Component, ElementRef, computed, inject, input } from '@angular/core';

export const AVATAR_TONES = ['self', 'other'] as const;
export type AvatarTone = (typeof AVATAR_TONES)[number];

export const AVATAR_SIZES = ['xs', 's', 'm', 'l'] as const;
export type AvatarSize = (typeof AVATAR_SIZES)[number];

const BASE_CLASSES =
  'inline-grid place-items-center shrink-0 box-border rounded-(--radius-round) font-extrabold leading-none no-underline select-none';

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'size-(--avatar-xs) text-[11px]',
  s: 'size-(--avatar-s) text-[14px]',
  m: 'size-(--control) text-[17px]',
  l: 'size-(--avatar-l) text-[25px]',
};

const TONE_CLASSES: Record<AvatarTone, string> = {
  self: 'bg-(--ink) text-(--paper)',
  other: 'bg-(--paper-2) text-(--ink) shadow-(--outline)',
};

@Component({
  selector: 'a[ui-avatar], span[ui-avatar]',
  template: '{{ letter() }}',
  host: {
    '[class]': 'classes()',
    '[attr.role]': 'link || !label() ? null : "img"',
    '[attr.aria-label]': 'link ? (label() ?? name() ?? null) : (label() ?? null)',
    '[attr.aria-hidden]': 'link || label() ? null : "true"',
  },
})
export class UiAvatar {
  readonly name = input<string>();
  readonly initial = input<string>();
  readonly tone = input<AvatarTone>('other');
  readonly size = input<AvatarSize>('s');
  readonly label = input<string>();

  protected readonly link = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.localName === 'a';

  protected readonly letter = computed(() => (this.initial() ?? this.name()?.trim()?.[0] ?? '?').toUpperCase());
  protected readonly classes = computed(
    () => `${BASE_CLASSES} ${SIZE_CLASSES[this.size()]} ${TONE_CLASSES[this.tone()]}`,
  );
}
