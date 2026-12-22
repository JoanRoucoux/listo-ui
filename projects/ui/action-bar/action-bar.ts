import { Component, computed, input } from '@angular/core';

const BASE_CLASSES =
  'glass shadow-(--glass-top) flex items-center gap-(--space-2) box-border w-full px-(--space-5) pt-(--space-3) pb-(--safe-bottom)';
const FLOATING_CLASSES = 'absolute inset-x-0 bottom-0 z-(--z-bar)';

@Component({
  selector: 'ui-action-bar',
  template: '<ng-content />',
  host: {
    '[class]': 'classes()',
  },
})
export class UiActionBar {
  readonly floating = input(false);

  protected readonly classes = computed(() => (this.floating() ? `${BASE_CLASSES} ${FLOATING_CLASSES}` : BASE_CLASSES));
}
