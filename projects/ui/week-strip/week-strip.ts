import { Component, input, output } from '@angular/core';

export type WeekStripDay = {
  readonly id: string;
  readonly letter: string;
  readonly date: number | string;
  readonly label: string;
  readonly meals?: number;
  readonly today?: boolean;
  readonly past?: boolean;
};

const DAY_CLASSES =
  'flex flex-col items-center justify-center gap-[2px] w-full h-[72px] box-border border-0 rounded-(--radius-tile) cursor-pointer select-none';
const TODAY_CLASSES = 'bg-(--mark) text-(--mark-ink) shadow-(--lift)';
const PAST_CLASSES = 'bg-transparent text-(--muted)';
const COMING_CLASSES = 'bg-(--card) text-(--ink) active:bg-(--paper-2)';
const MEAL_CLASSES = 'size-[6px] rounded-(--radius-round) bg-current';
const NO_MEAL_CLASSES = 'size-[6px] rounded-(--radius-round) bg-current opacity-20';

@Component({
  selector: 'ui-week-strip',
  template: `
    <ol class="m-0 grid list-none grid-cols-7 gap-(--space-1) p-0" [attr.aria-label]="label()">
      @for (day of days(); track day.id) {
        <li>
          <button
            type="button"
            [attr.aria-current]="day.today ? 'date' : null"
            [class]="classes(day)"
            (click)="picked.emit(day.id)"
          >
            <span class="sr-only">{{ day.label }}</span>
            <span aria-hidden="true" class="type-small">{{ day.letter }}</span>
            <span aria-hidden="true" class="type-section tabular-nums">{{ day.date }}</span>
            <span aria-hidden="true" class="flex h-[6px] gap-[3px]">
              @for (meal of meals; track meal) {
                <span [class]="meal < (day.meals ?? 0) ? mealClasses : noMealClasses"></span>
              }
            </span>
          </button>
        </li>
      }
    </ol>
  `,
  host: { class: 'block' },
})
export class UiWeekStrip {
  readonly days = input.required<readonly WeekStripDay[]>();
  readonly label = input('Jours de la semaine');

  readonly picked = output<string>();

  protected readonly meals = [0, 1];
  protected readonly mealClasses = MEAL_CLASSES;
  protected readonly noMealClasses = NO_MEAL_CLASSES;

  protected classes(day: WeekStripDay): string {
    const tone = day.today ? TODAY_CLASSES : day.past ? PAST_CLASSES : COMING_CLASSES;

    return `${DAY_CLASSES} ${tone}`;
  }
}
