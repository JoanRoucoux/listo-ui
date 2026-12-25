import { Component, ElementRef, computed, inject, input } from '@angular/core';

import { UiAvatar } from '@joanroucoux/listo-ui/avatar';
import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';

export const LIST_ROW_AVATAR_TONES = ['self', 'other'] as const;
export type ListRowAvatarTone = (typeof LIST_ROW_AVATAR_TONES)[number];

const BASE_CLASSES =
  'focus-visible:outline-offset-[-3px] flex items-center gap-(--space-3) w-full min-h-(--row) py-(--space-3) pl-(--space-4) pr-(--row-end,var(--space-4)) box-border border-0 bg-transparent text-left no-underline';
const SEPARATOR_CLASSES = 'border-t-2 border-dashed border-(--rule)';
const PRESSABLE_CLASSES =
  'cursor-pointer select-none active:bg-(--paper-2) disabled:opacity-45 disabled:cursor-not-allowed';
const TONE_CLASSES = { default: 'text-(--ink)', danger: 'text-(--error)' } as const;

@Component({
  selector: 'a[ui-list-row], button[ui-list-row], div[ui-list-row]',
  imports: [UiAvatar, UiIcon],
  template: `
    @if (icon(); as name) {
      <ui-icon [name]="name" [size]="22" />
    }
    @if (avatar(); as who) {
      <span size="m" ui-avatar [name]="who" [tone]="avatarTone()"></span>
    }
    <span class="flex min-w-0 flex-1 flex-col gap-(--space-1)">
      <span class="type-item">{{ label() }}</span>
      @if (description()) {
        <span class="type-small text-(--muted)">{{ description() }}</span>
      }
    </span>
    @if (value()) {
      <span class="type-small shrink-0 text-(--muted)">{{ value() }}</span>
    }
    @if (showChevron()) {
      <ui-icon name="chevron-right" [size]="18" />
    }
  `,
  host: {
    '[class]': 'classes()',
  },
})
export class UiListRow {
  readonly label = input.required<string>();
  readonly value = input<string>();
  readonly description = input<string>();
  readonly icon = input<IconName>();
  readonly avatar = input<string>();
  readonly avatarTone = input<ListRowAvatarTone>('other');
  readonly chevron = input<boolean>();
  readonly danger = input(false);
  readonly separator = input(true);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly link = this.element.localName === 'a';
  private readonly interactive = this.element.localName !== 'div';
  protected readonly showChevron = computed(() => this.chevron() ?? this.link);
  protected readonly classes = computed(() => {
    const tone = this.danger() ? TONE_CLASSES.danger : TONE_CLASSES.default;
    const separator = this.separator() ? ' ' + SEPARATOR_CLASSES : '';
    const pressable = this.interactive ? ' ' + PRESSABLE_CLASSES : '';
    return BASE_CLASSES + ' ' + tone + separator + pressable;
  });

  constructor() {
    if (this.element.localName === 'button' && !this.element.hasAttribute('type')) {
      this.element.setAttribute('type', 'button');
    }
  }
}
