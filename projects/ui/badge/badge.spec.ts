import { render, screen } from '@testing-library/angular';

import { type BadgeSize, type BadgeTone, UiBadge } from './badge';

describe('UiBadge', () => {
  it('shows the count with the mark tone and the small size by default', async () => {
    await render('<ui-badge [count]="4" />', { imports: [UiBadge] });

    expect(screen.getByText('4')).toHaveClass('bg-(--mark)', 'h-(--badge)', 'tabular-nums');
  });

  it.each<[BadgeTone, string]>([
    ['mark', 'bg-(--mark)'],
    ['ink', 'bg-(--r-ink)'],
    ['card', 'shadow-(--outline)'],
  ])('applies the %s tone classes', async (tone, expectedClass) => {
    await render('<ui-badge [count]="2" [tone]="tone" />', { imports: [UiBadge], componentProperties: { tone } });

    expect(screen.getByText('2')).toHaveClass(expectedClass);
  });

  it.each<[BadgeSize, string]>([
    ['s', 'h-(--badge)'],
    ['m', 'h-(--avatar-s)'],
  ])('applies the %s size classes', async (size, expectedClass) => {
    await render('<ui-badge [count]="2" [size]="size" />', { imports: [UiBadge], componentProperties: { size } });

    expect(screen.getByText('2')).toHaveClass(expectedClass);
  });

  it('shows a check instead of the figure when done', async () => {
    const { container } = await render('<ui-badge [count]="4" [done]="true" label="Tout est pris" />', {
      imports: [UiBadge],
    });

    expect(screen.queryByText('4')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('width', '14');
  });

  it('draws a larger check in the medium size', async () => {
    const { container } = await render('<ui-badge [done]="true" size="m" />', { imports: [UiBadge] });

    expect(container.querySelector('svg')).toHaveAttribute('width', '16');
  });

  it('becomes an image with an accessible name when labelled', async () => {
    await render('<ui-badge [count]="4" label="4 ingrédients à prendre" />', { imports: [UiBadge] });

    expect(screen.getByRole('img', { name: '4 ingrédients à prendre' })).toBeInTheDocument();
  });

  it('has no role without a label', async () => {
    await render('<ui-badge [count]="4" />', { imports: [UiBadge] });

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('tints the figure with the aisle on the ink tone', async () => {
    await render('<ui-badge [count]="5" tone="ink" aisle="r-frais" />', { imports: [UiBadge] });

    expect(screen.getByText('5').style.color).toBe('var(--r-frais)');
  });

  it('ignores the aisle on the other tones', async () => {
    await render('<ui-badge [count]="5" aisle="r-frais" />', { imports: [UiBadge] });

    expect(screen.getByText('5').style.color).toBe('');
  });

  it('does not tint the ink tone without an aisle', async () => {
    await render('<ui-badge [count]="5" tone="ink" />', { imports: [UiBadge] });

    expect(screen.getByText('5').style.color).toBe('');
  });
});
