import { Component, input, output } from '@angular/core';

import { UiButton } from '@joanroucoux/listo-ui/button';

@Component({
  selector: 'ui-empty',
  imports: [UiButton],
  template: `
    <h2 class="type-title-s m-0 text-(--ink)">{{ title() }}</h2>
    @if (text()) {
      <p class="type-body m-0 text-(--muted)">{{ text() }}</p>
    }
    @if (actionLabel() && (actionHref() || actionable())) {
      @if (actionHref()) {
        <a size="m" ui-button [attr.href]="actionHref()" (click)="action.emit($event)">{{ actionLabel() }}</a>
      } @else {
        <button size="m" type="button" ui-button (click)="action.emit($event)">{{ actionLabel() }}</button>
      }
    }
    <ng-content />
  `,
  host: {
    class: 'flex flex-col items-start gap-(--space-4) box-border',
    '[attr.title]': 'null',
  },
})
export class UiEmpty {
  readonly title = input.required<string>();
  readonly text = input<string>();
  readonly actionLabel = input<string>();
  readonly actionHref = input<string>();
  readonly actionable = input(false);

  readonly action = output<MouseEvent>();
}
