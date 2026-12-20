import { Component, computed, input } from '@angular/core';

export const AISLES = {
  'r-fl': 'Fruits et légumes',
  'r-frais': 'Frais',
  'r-epi': 'Épicerie',
  'r-surg': 'Surgelés',
  'r-hyg': 'Hygiène',
  'r-boul': 'Boulangerie',
  'r-bois': 'Boissons',
  'r-entr': 'Entretien',
} as const;
export type Aisle = keyof typeof AISLES;
export const AISLE_KEYS = Object.keys(AISLES) as Aisle[];

export const AISLE_TAG_VARIANTS = ['dot', 'disc', 'plate'] as const;
export type AisleTagVariant = (typeof AISLE_TAG_VARIANTS)[number];

const BASE_CLASSES = 'inline-flex items-center box-border min-w-0';

const VARIANT_CLASSES: Record<AisleTagVariant, string> = {
  dot: 'gap-(--space-2) text-(--ink)',
  disc: 'gap-(--space-2) text-(--ink)',
  plate: 'gap-(--space-2) px-(--space-3) py-(--space-1) rounded-(--radius-pill) text-(--r-ink)',
};

const MARKER_CLASSES = {
  dot: 'shrink-0 size-(--dot) rounded-(--radius-round)',
  disc: 'grid place-items-center shrink-0 size-(--disc) rounded-(--radius-round)',
  numbered: 'grid place-items-center shrink-0 size-(--avatar-s) rounded-(--radius-round) bg-(--r-ink) type-aisle-s',
} as const;

@Component({
  selector: 'ui-aisle-tag',
  template: `
    @if (variant() !== 'plate') {
      <span
        aria-hidden="true"
        [class]="markerClasses()"
        [style.background]="numbered() ? null : fill()"
        [style.color]="numbered() ? fill() : null"
        >{{ markerText() }}</span
      >
    }
    <span class="type-meta">
      @if (numbered()) {
        <span class="sr-only">Position {{ position() }}, </span>
      }
      {{ name() }}
    </span>
  `,
  host: {
    '[class]': 'classes()',
    '[style.background]': 'variant() === "plate" ? fill() : null',
  },
})
export class UiAisleTag {
  readonly aisle = input.required<Aisle>();
  readonly aisleName = input<string>();
  readonly variant = input<AisleTagVariant>('dot');
  readonly position = input<number>();

  protected readonly classes = computed(() => `${BASE_CLASSES} ${VARIANT_CLASSES[this.variant()]}`);
  protected readonly fill = computed(() => 'var(--' + this.aisle() + ')');
  protected readonly name = computed(() => this.aisleName() ?? AISLES[this.aisle()]);
  protected readonly numbered = computed(() => this.variant() === 'disc' && this.position() !== undefined);
  protected readonly markerText = computed(() => (this.variant() === 'disc' ? (this.position() ?? '') : ''));
  protected readonly markerClasses = computed(() =>
    this.numbered() ? MARKER_CLASSES.numbered : MARKER_CLASSES[this.variant() === 'disc' ? 'disc' : 'dot'],
  );
}
