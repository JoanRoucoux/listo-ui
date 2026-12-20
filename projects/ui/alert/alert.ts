import { Component, afterNextRender, computed, input, signal } from '@angular/core';

import { UiIcon } from '@joanroucoux/listo-ui/icon';

export const ALERT_TONES = ['error'] as const;
export type AlertTone = (typeof ALERT_TONES)[number];

const BASE_CLASSES =
  'type-body flex items-start gap-(--space-3) box-border m-0 p-(--space-4) rounded-(--radius-tile) bg-(--card) text-(--ink)';
const CLOAKED_CLASSES = 'sr-only';

const TONE_CLASSES: Record<AlertTone, { box: string; icon: string }> = {
  error: { box: 'shadow-(--outline-error)', icon: 'shrink-0 mt-[1px] text-(--error)' },
};

@Component({
  selector: 'ui-alert',
  imports: [UiIcon],
  template: `
    @if (ready()) {
      <ui-icon name="alert-circle" [class]="toneClasses().icon" [size]="22" />
      <span>
        @if (title()) {
          <b class="font-extrabold">{{ title() }}</b>
        }
        @if (title() && text()) {
          &ngsp;
        }
        {{ text() }}<ng-content />
      </span>
    }
  `,
  host: {
    role: 'alert',
    '[class]': 'classes()',
    '[attr.title]': 'null',
  },
})
export class UiAlert {
  readonly title = input<string>();
  readonly text = input<string>();
  readonly tone = input<AlertTone>('error');

  protected readonly ready = signal(false);
  protected readonly toneClasses = computed(() => TONE_CLASSES[this.tone()]);
  protected readonly classes = computed(() =>
    this.ready() ? `${BASE_CLASSES} ${this.toneClasses().box}` : CLOAKED_CLASSES,
  );

  constructor() {
    afterNextRender(() => this.ready.set(true));
  }
}
