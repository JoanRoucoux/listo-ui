import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { type CardPadding, type CardSize, UiCard } from './card';

describe('UiCard', () => {
  it('is a static surface on a div, with the medium lift and padding by default', async () => {
    await render('<div ui-card>Curry</div>', { imports: [UiCard] });

    const card = screen.getByText('Curry');

    expect(card).toHaveClass('bg-(--card)', 'rounded-(--radius-card)', 'shadow-(--lift)', 'p-(--space-4)');
    expect(card).not.toHaveClass('press');
  });

  it('stays static on a section', async () => {
    await render('<section ui-card aria-label="Courses">Curry</section>', { imports: [UiCard] });

    expect(screen.getByRole('region', { name: 'Courses' })).not.toHaveClass('press');
  });

  it.each<[CardSize, string]>([
    ['m', 'shadow-(--lift)'],
    ['l', 'shadow-(--lift-l)'],
  ])('applies the %s size classes', async (size, expectedClass) => {
    await render('<div ui-card [size]="size">Curry</div>', { imports: [UiCard], componentProperties: { size } });

    expect(screen.getByText('Curry')).toHaveClass(expectedClass);
  });

  it.each<[CardPadding, string]>([
    ['m', 'p-(--space-4)'],
    ['none', 'overflow-hidden'],
  ])('applies the %s padding classes', async (padding, expectedClass) => {
    await render('<div ui-card [padding]="padding">Curry</div>', {
      imports: [UiCard],
      componentProperties: { padding },
    });

    expect(screen.getByText('Curry')).toHaveClass(expectedClass);
  });

  it('presses as a link on an anchor', async () => {
    await render('<a ui-card href="/recette">Curry</a>', { imports: [UiCard] });

    expect(screen.getByRole('link', { name: 'Curry' })).toHaveClass('press', 'cursor-pointer', 'select-none');
  });

  it('presses as a full width plain button on a button', async () => {
    const click = vi.fn();
    await render('<button ui-card (click)="click()">Curry</button>', {
      imports: [UiCard],
      componentProperties: { click },
    });

    const card = screen.getByRole('button', { name: 'Curry' });
    await userEvent.click(card);

    expect(card).toHaveAttribute('type', 'button');
    expect(card).toHaveClass('press', 'w-full', 'border-0');
    expect(click).toHaveBeenCalledTimes(1);
  });

  it('keeps an explicit button type', async () => {
    await render('<button ui-card type="submit">Curry</button>', { imports: [UiCard] });

    expect(screen.getByRole('button', { name: 'Curry' })).toHaveAttribute('type', 'submit');
  });
});
