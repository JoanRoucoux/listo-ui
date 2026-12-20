import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiRecipePill } from './recipe-pill';

describe('UiRecipePill', () => {
  it('names the recipe and the ingredients left on a link', async () => {
    await render('<a ui-recipe-pill href="/recette" name="Curry de pois chiches" [left]="4" [total]="5"></a>', {
      imports: [UiRecipePill],
    });

    const link = screen.getByRole('link', { name: 'Curry de pois chiches, 4 ingrédients sur 5 à prendre' });

    expect(link).toHaveClass('cursor-pointer', 'bg-(--ink)', 'h-(--control)');
  });

  it('uses the singular for one ingredient', async () => {
    await render('<a ui-recipe-pill href="/recette" name="Curry" [left]="1"></a>', { imports: [UiRecipePill] });

    expect(screen.getByRole('link', { name: 'Curry, 1 ingrédient à prendre' })).toBeInTheDocument();
  });

  it('says every ingredient is taken at zero', async () => {
    const { container } = await render('<a ui-recipe-pill href="/recette" name="Gratin dauphinois"></a>', {
      imports: [UiRecipePill],
    });

    expect(screen.getByRole('link', { name: 'Gratin dauphinois, Tous les ingrédients sont pris' })).toBeInTheDocument();
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('shows the count while ingredients are left', async () => {
    const { container } = await render('<a ui-recipe-pill href="/recette" name="Curry" [left]="4"></a>', {
      imports: [UiRecipePill],
    });

    expect(container.querySelector('ui-badge')).toHaveTextContent('4');
    expect(container.querySelector('ui-badge')).toHaveAttribute('aria-hidden', 'true');
  });

  it('is a plain button that never submits and handles clicks', async () => {
    const click = vi.fn();
    await render('<button ui-recipe-pill name="Curry" [left]="2" (click)="click()"></button>', {
      imports: [UiRecipePill],
      componentProperties: { click },
    });

    const button = screen.getByRole('button', { name: 'Curry, 2 ingrédients à prendre' });

    expect(button).toHaveAttribute('type', 'button');

    await userEvent.click(button);

    expect(click).toHaveBeenCalledTimes(1);
  });

  it('keeps an explicit button type', async () => {
    await render('<button ui-recipe-pill type="submit" name="Curry"></button>', { imports: [UiRecipePill] });

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('is a non interactive span without a link look', async () => {
    const { container } = await render('<span ui-recipe-pill name="Curry" [left]="2"></span>', {
      imports: [UiRecipePill],
    });

    const pill = container.querySelector('span[ui-recipe-pill]');

    expect(pill).not.toHaveClass('cursor-pointer');
    expect(pill).not.toHaveAttribute('type');
    expect(pill).toHaveTextContent('Curry, 2 ingrédients à prendre');
  });
});
