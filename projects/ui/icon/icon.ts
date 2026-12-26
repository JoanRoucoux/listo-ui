import { Component, computed, input } from '@angular/core';

type PathPart = { readonly tag: 'path'; readonly d: string };
type CirclePart = { readonly tag: 'circle'; readonly cx: number; readonly cy: number; readonly r: number };
type RectPart = {
  readonly tag: 'rect';
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly rx: number;
};
type Part = PathPart | CirclePart | RectPart;
type Glyph = { readonly stroke?: number; readonly fill?: true; readonly parts: readonly Part[] };

const path = (d: string): PathPart => ({ tag: 'path', d });
const circle = (cx: number, cy: number, r: number): CirclePart => ({ tag: 'circle', cx, cy, r });
const rect = (x: number, y: number, width: number, height: number, rx: number): RectPart => ({
  tag: 'rect',
  x,
  y,
  width,
  height,
  rx,
});
const stroked = (stroke: number, ...parts: Part[]): Glyph => ({ stroke, parts });
const filled = (...parts: Part[]): Glyph => ({ fill: true, parts });

export const ICONS = {
  'chevron-left': stroked(3, path('m15 6-6 6 6 6')),
  'chevron-right': stroked(3, path('m9 6 6 6-6 6')),
  'chevron-up': stroked(3, path('m6 15 6-6 6 6')),
  'chevron-down': stroked(3, path('m6 9 6 6 6-6')),
  plus: stroked(3, path('M12 5v14M5 12h14')),
  minus: stroked(3, path('M5 12h14')),
  close: stroked(3, path('M6 6l12 12M18 6 6 18')),
  check: stroked(3.4, path('m5 12.5 4.5 4.5L19 7.5')),
  search: stroked(2.6, circle(11, 11, 6.5), path('m16 16 4.5 4.5')),
  pencil: stroked(2.6, path('M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z')),
  link: stroked(
    2.6,
    path('M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'),
  ),
  history: stroked(2.6, path('M3 12a9 9 0 1 0 3-6.7'), path('M3 4v5h5')),
  timer: stroked(2.8, circle(12, 13, 8), path('M12 9v4l2.5 2M9.5 2.5h5')),
  'alert-circle': stroked(2.6, circle(12, 12, 9), path('M12 7.5v5.5M12 16.5h.01')),
  key: stroked(2.4, circle(8, 12, 4), path('M12 12h9M18 12v3.5M15 12v2.5')),
  trash: stroked(2.4, path('M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6')),
  'face-id': stroked(
    2,
    path(
      'M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9v1.5M15 9v1.5M12 9v4h-1M9 16c1.7 1.3 4.3 1.3 6 0',
    ),
  ),
  list: stroked(2.2, rect(3, 3, 18, 18, 2.5), path('M7.5 8.5h.01M11 8.5h6M7.5 12h.01M11 12h6M7.5 15.5h.01M11 15.5h6')),
  'list-filled': filled(
    path(
      'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2.2 4.6a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm3.3.2v1.6H17V7.8h-6.5Zm-3.3 3.4a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm3.3.2V13H17v-1.6h-6.5Zm-3.3 3.4a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm3.3.2v1.6H17V15h-6.5Z',
    ),
  ),
  book: stroked(
    2.2,
    path('M6.5 2H20v15H6.5A2.5 2.5 0 0 0 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z'),
    path('M6.5 18.5H20V22H6.5a1.75 1.75 0 0 1 0-3.5Z'),
  ),
  'book-filled': filled(
    path('M6.5 2H20v15H6.5A2.5 2.5 0 0 0 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z'),
    path('M6.5 18.5H20V22H6.5a1.75 1.75 0 0 1 0-3.5Z'),
  ),
  tag: stroked(
    2.2,
    path(
      'M3.5 4.5v7.2a2 2 0 0 0 .6 1.4l7.8 7.8a2 2 0 0 0 2.8 0l6.2-6.2a2 2 0 0 0 0-2.8l-7.8-7.8a2 2 0 0 0-1.4-.6H4.5a1 1 0 0 0-1 1Z',
    ),
    path('M8.2 8.7h.01'),
  ),
  'tag-filled': filled(
    path(
      'M3.5 4.5v7.2a2 2 0 0 0 .6 1.4l7.8 7.8a2 2 0 0 0 2.8 0l6.2-6.2a2 2 0 0 0 0-2.8l-7.8-7.8a2 2 0 0 0-1.4-.6H4.5a1 1 0 0 0-1 1ZM8 6.9a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z',
    ),
  ),
  calendar: stroked(2.2, rect(3, 4.5, 18, 17, 2.5), path('M3 9.5h18M8 2.5v4M16 2.5v4')),
  share: stroked(2.4, path('M12 15V3.5M8 7.5l4-4 4 4'), path('M8 11H5.5v9.5h13V11H16')),
  'plus-square': stroked(2.4, rect(3.5, 3.5, 17, 17, 4), path('M12 8v8M8 12h8')),
  'cloud-off': stroked(
    2.4,
    path('M8.6 6.4A6 6 0 0 1 17.6 10a4.4 4.4 0 0 1 2.7 6.9M16.5 18.5H7a4.5 4.5 0 0 1-1.2-8.8'),
    path('m3.5 3.5 17 17'),
  ),
  settings: stroked(
    2.2,
    path(
      'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z',
    ),
    circle(12, 12, 3),
  ),
  grip: filled(
    circle(9, 5, 2),
    circle(15, 5, 2),
    circle(9, 12, 2),
    circle(15, 12, 2),
    circle(9, 19, 2),
    circle(15, 19, 2),
  ),
} as const satisfies Record<string, Glyph>;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

@Component({
  selector: 'ui-icon',
  host: { class: 'inline-flex shrink-0' },
  template: `
    @if (glyph(); as g) {
      <svg
        aria-hidden="true"
        class="shrink-0"
        focusable="false"
        viewBox="0 0 24 24"
        [attr.fill]="g.fill ? 'currentColor' : 'none'"
        [attr.height]="size()"
        [attr.stroke]="g.fill ? null : 'currentColor'"
        [attr.stroke-linecap]="g.fill ? null : 'round'"
        [attr.stroke-linejoin]="g.fill ? null : 'round'"
        [attr.stroke-width]="g.fill ? null : (strokeWidth() ?? g.stroke)"
        [attr.width]="size()"
      >
        @for (part of g.parts; track $index) {
          @switch (part.tag) {
            @case ('path') {
              <svg:path [attr.d]="part.d" />
            }
            @case ('circle') {
              <svg:circle [attr.cx]="part.cx" [attr.cy]="part.cy" [attr.r]="part.r" />
            }
            @case ('rect') {
              <svg:rect
                [attr.height]="part.height"
                [attr.rx]="part.rx"
                [attr.width]="part.width"
                [attr.x]="part.x"
                [attr.y]="part.y"
              />
            }
          }
        }
      </svg>
    }
  `,
})
export class UiIcon {
  readonly name = input.required<IconName>();
  readonly size = input(24);
  readonly strokeWidth = input<number>();

  protected readonly glyph = computed<Glyph | undefined>(() => (ICONS as Record<string, Glyph>)[this.name()]);
}
