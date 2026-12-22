import { render, screen } from '@testing-library/angular';

import { type TagSize, type TagTone, UiTag } from './tag';

describe('UiTag', () => {
  it('renders its text on a static element with no role', async () => {
    await render('<ui-tag data-testid="tag">35 min</ui-tag>', { imports: [UiTag] });

    expect(screen.getByTestId('tag')).toHaveTextContent('35 min');
    expect(screen.getByTestId('tag')).not.toHaveAttribute('role');
    expect(screen.getByTestId('tag')).not.toHaveAttribute('tabindex');
  });

  it('is the outline tone and small size by default', async () => {
    await render('<ui-tag data-testid="tag">35 min</ui-tag>', { imports: [UiTag] });

    expect(screen.getByTestId('tag')).toHaveClass(
      'shadow-(--outline)',
      'h-(--badge)',
      'type-label',
      'rounded-(--radius-pill)',
    );
  });

  it.each<[TagTone, string]>([
    ['outline', 'shadow-(--outline)'],
    ['mark', 'bg-(--mark)'],
    ['ink', 'bg-(--ink)'],
    ['card', 'bg-(--card)'],
  ])('applies the %s tone classes', async (tone, expectedClass) => {
    await render('<ui-tag data-testid="tag" [tone]="tone">Végé</ui-tag>', {
      imports: [UiTag],
      componentProperties: { tone },
    });

    expect(screen.getByTestId('tag')).toHaveClass(expectedClass);
  });

  it.each<[TagSize, string]>([
    ['s', 'h-(--badge)'],
    ['m', 'h-[36px]'],
  ])('applies the %s size classes', async (size, expectedClass) => {
    await render('<ui-tag data-testid="tag" [size]="size">Végé</ui-tag>', {
      imports: [UiTag],
      componentProperties: { size },
    });

    expect(screen.getByTestId('tag')).toHaveClass(expectedClass);
  });

  it('fills with the aisle colour and wins over the tone', async () => {
    await render('<ui-tag data-testid="tag" tone="ink" aisle="r-frais">Beurre doux</ui-tag>', {
      imports: [UiTag],
    });

    const tag = screen.getByTestId('tag');

    expect(tag).toHaveClass('text-(--r-ink)', 'shadow-(--lift)');
    expect(tag).not.toHaveClass('bg-(--ink)');
    expect(tag).toHaveProperty('style.background', 'var(--r-frais)');
  });

  it('sets no inline fill without an aisle', async () => {
    await render('<ui-tag data-testid="tag">Végé</ui-tag>', { imports: [UiTag] });

    expect(screen.getByTestId('tag').getAttribute('style')).toBeNull();
  });

  it('draws the icon at 16px on the small size and 18px on the medium size', async () => {
    const { container } = await render(
      '<ui-tag icon="timer">35 min</ui-tag><ui-tag icon="timer" size="m">35 min</ui-tag>',
      { imports: [UiTag] },
    );

    const icons = container.querySelectorAll('svg');

    expect(icons[0]).toHaveAttribute('width', '16');
    expect(icons[1]).toHaveAttribute('width', '18');
  });

  it('draws no icon and no tick disc by default', async () => {
    const { container } = await render('<ui-tag>Végé</ui-tag>', { imports: [UiTag] });

    expect(container.querySelector('svg')).toBeNull();
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it('keeps one line at a fixed height by default', async () => {
    await render('<ui-tag data-testid="tag">Végé</ui-tag>', { imports: [UiTag] });

    const expected =
      'inline-flex items-center shrink-0 box-border gap-(--space-1) rounded-(--radius-pill) whitespace-nowrap select-none bg-transparent text-(--ink) shadow-(--outline) h-(--badge) px-(--space-3) type-label';

    expect([...screen.getByTestId('tag').classList].sort()).toEqual(expected.split(' ').sort());
  });

  it.each<[TagSize, string]>([
    ['s', 'min-h-(--badge)'],
    ['m', 'min-h-[36px]'],
  ])('wraps its text inside its parent on the %s size', async (size, minHeight) => {
    await render('<ui-tag data-testid="tag" [size]="size" [wrap]="true">Végé</ui-tag>', {
      imports: [UiTag],
      componentProperties: { size },
    });

    const tag = screen.getByTestId('tag');

    expect(tag).toHaveClass(minHeight, 'py-(--space-1)', 'max-w-full', 'min-w-0', 'wrap-anywhere');
    expect(tag).not.toHaveClass('whitespace-nowrap', 'shrink-0', 'h-(--badge)', 'h-[36px]');
  });

  it('draws a decorative 12px tick disc with check', async () => {
    const { container } = await render('<ui-tag [check]="true">Sur la liste</ui-tag>', { imports: [UiTag] });

    const disc = container.querySelector('[aria-hidden="true"]') as HTMLElement;

    expect(disc).toHaveClass('size-[20px]', 'bg-(--mark)');
    expect(disc.querySelector('svg')).toHaveAttribute('width', '12');
    expect(container).toHaveTextContent('Sur la liste');
  });
});
