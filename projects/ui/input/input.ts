import { Component, ElementRef, forwardRef, inject, input } from '@angular/core';

import { UI_CONTROL, type UiControl, type UiControlError } from '@joanroucoux/listo-ui/control';

const INPUT_CLASSES =
  'type-item flex-1 min-w-0 h-full bg-transparent border-0 p-0 text-(--ink) placeholder:text-(--muted) placeholder:font-semibold outline-transparent appearance-none';

@Component({
  selector: 'input[ui-input]',
  template: '',
  host: {
    class: INPUT_CLASSES,
  },
  providers: [{ provide: UI_CONTROL, useExisting: forwardRef(() => UiInput) }],
})
export class UiInput implements UiControl {
  readonly errors = input<readonly UiControlError[]>([]);
  readonly touched = input(false);

  constructor() {
    const element = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;

    if (!element.hasAttribute('autocomplete')) {
      element.setAttribute('autocomplete', 'off');
    }
  }
}
