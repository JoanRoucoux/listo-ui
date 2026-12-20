import { Component, ElementRef, computed, inject, input, model } from '@angular/core';

import { UiIcon } from '@joanroucoux/listo-ui/icon';

export const CHECK_TONES = ['mark', 'ink'] as const;
export type CheckTone = (typeof CHECK_TONES)[number];

const BOX_CLASSES = 'grid place-items-center shrink-0 size-(--avatar-s) rounded-(--radius-round)';

const ON_CLASSES: Record<CheckTone, string> = {
  mark: 'bg-(--mark) text-(--mark-ink)',
  ink: 'bg-(--r-ink) text-(--mark)',
};

const OFF_CLASSES = 'shadow-(--outline)';

const BUTTON_CLASSES =
  'inline-grid place-items-center shrink-0 size-(--control) border-0 p-0 bg-transparent rounded-(--radius-round) cursor-pointer select-none disabled:opacity-45 disabled:cursor-not-allowed active:opacity-70';

@Component({
  selector: 'button[ui-check], span[ui-check]',
  imports: [UiIcon],
  template: `
    @if (isDecorative) {
      @if (checked()) {
        <ui-icon name="check" [size]="18" />
      }
    } @else {
      <span aria-hidden="true" [class]="boxClasses()">
        @if (checked()) {
          <ui-icon name="check" [size]="18" />
        }
      </span>
    }
  `,
  host: {
    '[class]': 'isDecorative ? boxClasses() : BUTTON_CLASSES',
    '[attr.aria-hidden]': 'isDecorative ? "true" : null',
    '[attr.role]': 'isDecorative ? null : "checkbox"',
    '[attr.aria-checked]': 'isDecorative ? null : checked()',
    '[attr.aria-label]': 'isDecorative ? null : (label() ?? null)',
    '(click)': 'toggle()',
  },
})
export class UiCheck {
  readonly checked = model(false);
  readonly tone = input<CheckTone>('mark');
  readonly label = input<string>();

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly isDecorative = this.element.localName !== 'button';
  protected readonly BUTTON_CLASSES = BUTTON_CLASSES;
  protected readonly boxClasses = computed(
    () => `${BOX_CLASSES} ${this.checked() ? ON_CLASSES[this.tone()] : OFF_CLASSES}`,
  );

  constructor() {
    if (!this.isDecorative && !this.element.hasAttribute('type')) {
      this.element.setAttribute('type', 'button');
    }
  }

  protected toggle(): void {
    if (!this.isDecorative) {
      this.checked.update((value) => !value);
    }
  }
}
