import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  contentChild,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';

import { UI_CONTROL } from '@joanroucoux/listo-ui/control';
import { type IconName, UiIcon } from '@joanroucoux/listo-ui/icon';

const nextId = (() => {
  let count = 0;

  return (): string => ['ui-field', ++count].join('-');
})();

const WRAP_CLASSES =
  'flex items-center gap-(--space-3) box-border w-full h-(--field) px-(--space-4) rounded-(--radius-tile) bg-(--card) text-(--ink) focus-within:shadow-[inset_0_0_0_3px_var(--focus)]';

const WRAP_REST_CLASSES = 'shadow-(--outline)';
const WRAP_ERROR_CLASSES = 'shadow-(--outline-error)';
const WRAP_OFF_CLASSES = 'opacity-45';

const LABEL_HIDDEN_CLASSES = 'sr-only';
const LABEL_SHOWN_CLASSES = 'type-small text-(--muted) mb-(--space-2) block';

const CLEAR_CLASSES =
  'inline-flex items-center justify-center shrink-0 size-(--control) -mr-(--space-3) rounded-(--radius-round) bg-transparent text-(--muted) cursor-pointer';

@Component({
  selector: 'ui-field',
  imports: [UiIcon],
  template: `
    <label [attr.for]="controlId()" [class]="labelClasses()"
      >{{ label() }}
      @if (required()) {
        <span aria-hidden="true" class="text-(--muted)">{{ requiredText() }}</span>
      }
    </label>

    <div #wrap [class]="wrapClasses()">
      @if (icon(); as name) {
        <ui-icon class="text-(--muted)" [name]="name" [size]="20" />
      }
      <ng-content />
      @if (showClear()) {
        <button type="button" [attr.aria-label]="clearLabel()" [class]="clearClasses" (click)="clear()">
          <ui-icon name="close" [size]="18" />
        </button>
      }
    </div>

    @if (hint()) {
      <span class="type-small mt-(--space-2) block text-(--muted)" [id]="hintId">{{ hint() }}</span>
    }

    @if (message()) {
      <p class="type-small mt-(--space-2) text-(--error)" [id]="errorId">{{ message() }}</p>
    }

    <span aria-live="polite" class="sr-only">{{ announcement() }}</span>
  `,
  host: {
    class: 'block w-full',
    '(click)': 'focusControl($event)',
  },
})
export class UiField {
  readonly label = input.required<string>();
  readonly showLabel = input(false);
  readonly icon = input<IconName>();
  readonly clearable = input(false);
  readonly clearLabel = input('Effacer');
  readonly hint = input<string>();
  readonly error = input<string>();
  readonly requiredText = input('(requis)');

  readonly #id = nextId();
  protected readonly hintId = `${this.#id}-hint`;
  protected readonly errorId = `${this.#id}-error`;
  protected readonly clearClasses = CLEAR_CLASSES;
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly #destroyRef = inject(DestroyRef);
  protected readonly controlId = signal<string | undefined>(undefined);
  protected readonly required = signal(false);
  protected readonly disabled = signal(false);
  protected readonly filled = signal(false);
  protected readonly control = contentChild(UI_CONTROL);
  private readonly wrap = viewChild<ElementRef<HTMLElement>>('wrap');
  protected readonly announcement = signal('');
  #element: HTMLInputElement | undefined;

  protected readonly labelClasses = computed(() => (this.showLabel() ? LABEL_SHOWN_CLASSES : LABEL_HIDDEN_CLASSES));

  protected readonly message = computed(() => {
    const explicit = this.error();

    if (explicit) {
      return explicit;
    }

    const control = this.control();

    if (!control?.touched()) {
      return undefined;
    }

    return control.errors().find((error) => error.message)?.message;
  });

  protected readonly wrapClasses = computed(
    () =>
      `${WRAP_CLASSES} ${this.message() ? WRAP_ERROR_CLASSES : WRAP_REST_CLASSES}${this.disabled() ? ' ' + WRAP_OFF_CLASSES : ''}`,
  );

  protected readonly showClear = computed(() => this.clearable() && this.filled() && !this.disabled());

  constructor() {
    let wasTouched = false;
    let announcedExplicit: string | undefined;

    effect(() => {
      const message = this.message();
      const explicit = this.error() || undefined;
      const touched = this.control()?.touched() ?? false;
      const turnedTouched = touched && !wasTouched;
      const explicitChanged = explicit !== undefined && explicit !== announcedExplicit;

      wasTouched = touched;
      announcedExplicit = explicit;

      if (message && (explicitChanged || (!explicit && turnedTouched))) {
        this.announcement.set(message);
      } else if (message !== untracked(this.announcement)) {
        this.announcement.set('');
      }
    });

    let markedByField = false;
    let ownDescribedBy: string | null | undefined;
    let observed: HTMLInputElement | undefined;

    afterRenderEffect(() => {
      const control = this.#host.nativeElement.querySelector<HTMLInputElement>('input');

      if (!control) {
        return;
      }

      if (observed !== control) {
        observed = control;
        this.#element = control;
        const sync = (): void => {
          this.required.set(control.hasAttribute('required'));
          this.disabled.set(control.disabled);
        };
        const observer = new MutationObserver(sync);
        observer.observe(control, { attributes: true, attributeFilter: ['required', 'disabled'] });
        const refill = (): void => this.filled.set(control.value !== '');
        control.addEventListener('input', refill);
        control.addEventListener('change', refill);
        control.addEventListener('focus', refill);
        this.#destroyRef.onDestroy(() => {
          observer.disconnect();
          control.removeEventListener('input', refill);
          control.removeEventListener('change', refill);
          control.removeEventListener('focus', refill);
        });
        sync();
        refill();
      }

      control.id ||= this.#id;
      this.controlId.set(control.id);

      if (ownDescribedBy === undefined) {
        ownDescribedBy = control.getAttribute('aria-describedby');
      }

      const describedBy = [
        ownDescribedBy,
        this.hint() ? this.hintId : null,
        this.message() ? this.errorId : null,
      ].filter(Boolean);

      if (describedBy.length > 0) {
        control.setAttribute('aria-describedby', describedBy.join(' '));
      } else {
        control.removeAttribute('aria-describedby');
      }

      if (this.message()) {
        control.setAttribute('aria-invalid', 'true');
        markedByField = true;
      } else if (markedByField) {
        control.removeAttribute('aria-invalid');
        markedByField = false;
      }
    });
  }

  protected focusControl(event: MouseEvent): void {
    const target = event.target as Element;

    if (this.wrap()?.nativeElement.contains(target) && !target.closest('button')) {
      this.#element?.focus();
    }
  }

  protected clear(): void {
    const control = this.#element!;

    control.value = '';
    control.dispatchEvent(new Event('input', { bubbles: true }));
    control.focus();
  }
}
