import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { type ButtonSize, type ButtonVariant, UiButton } from './button';

describe('UiButton', () => {
  it('renders projected content on a native button', async () => {
    await render('<button ui-button>Terminer les courses</button>', { imports: [UiButton] });

    expect(screen.getByRole('button', { name: 'Terminer les courses' })).toBeInTheDocument();
  });

  it('applies the primary variant and large size by default', async () => {
    await render('<button ui-button>Ajouter</button>', { imports: [UiButton] });

    expect(screen.getByRole('button', { name: 'Ajouter' })).toHaveClass(
      'bg-(--accent)',
      'press',
      'h-(--control-l)',
      'type-button',
    );
  });

  it.each<[ButtonVariant, string]>([
    ['primary', 'bg-(--accent)'],
    ['secondary', 'shadow-(--outline)'],
    ['ink', 'bg-(--ink)'],
    ['mark', 'bg-(--mark)'],
    ['danger', 'bg-(--danger)'],
    ['text', 'bg-transparent'],
    ['danger-text', 'text-(--error)'],
  ])('applies the %s variant classes', async (variant, expectedClass) => {
    await render('<button ui-button [variant]="variant">Ajouter</button>', {
      imports: [UiButton],
      componentProperties: { variant },
    });

    expect(screen.getByRole('button', { name: 'Ajouter' })).toHaveClass(expectedClass);
  });

  it.each<[ButtonSize, string]>([
    ['l', 'h-(--control-l)'],
    ['m', 'h-(--control)'],
  ])('applies the %s size classes', async (size, expectedClass) => {
    await render('<button ui-button [size]="size">Ajouter</button>', {
      imports: [UiButton],
      componentProperties: { size },
    });

    expect(screen.getByRole('button', { name: 'Ajouter' })).toHaveClass(expectedClass);
  });

  it.each<ButtonVariant>(['text', 'danger-text'])('ignores the size on the %s variant', async (variant) => {
    const { container } = await render('<button ui-button [variant]="variant" size="l" icon="plus">Annuler</button>', {
      imports: [UiButton],
      componentProperties: { variant },
    });

    expect(screen.getByRole('button', { name: 'Annuler' })).toHaveClass(
      'h-(--control)',
      'px-(--space-2)',
      'type-button-s',
    );
    expect(screen.getByRole('button', { name: 'Annuler' })).not.toHaveClass('h-(--control-l)');
    expect(container.querySelector('svg')).toHaveAttribute('width', '18');
  });

  it('is full width only when block', async () => {
    await render('<button ui-button>Un</button><button ui-button [block]="true">Deux</button>', {
      imports: [UiButton],
    });

    expect(screen.getByRole('button', { name: 'Un' })).not.toHaveClass('w-full');
    expect(screen.getByRole('button', { name: 'Deux' })).toHaveClass('w-full');
  });

  it('draws the leading icon at 22px on the large size', async () => {
    const { container } = await render('<button ui-button icon="plus">Ajouter</button>', { imports: [UiButton] });

    expect(container.querySelector('svg')).toHaveAttribute('width', '22');
  });

  it('draws the leading icon at 18px on the medium size', async () => {
    const { container } = await render('<button ui-button size="m" icon="plus">Ajouter</button>', {
      imports: [UiButton],
    });

    expect(container.querySelector('svg')).toHaveAttribute('width', '18');
  });

  it('draws no icon by default', async () => {
    const { container } = await render('<button ui-button>Ajouter</button>', { imports: [UiButton] });

    expect(container.querySelector('svg')).toBeNull();
  });

  it('is a plain button by default so it never submits a form', async () => {
    await render('<button ui-button>Ajouter</button>', { imports: [UiButton] });

    expect(screen.getByRole('button', { name: 'Ajouter' })).toHaveAttribute('type', 'button');
  });

  it('keeps an explicit type', async () => {
    await render('<button ui-button type="submit">Envoyer</button>', { imports: [UiButton] });

    expect(screen.getByRole('button', { name: 'Envoyer' })).toHaveAttribute('type', 'submit');
  });

  it('does not add a type to an anchor', async () => {
    await render('<a ui-button href="/recette" variant="ink">Cuisiner</a>', { imports: [UiButton] });

    const link = screen.getByRole('link', { name: 'Cuisiner' });

    expect(link).not.toHaveAttribute('type');
    expect(link).toHaveClass('bg-(--ink)');
  });

  it('does not fire clicks when disabled', async () => {
    const click = vi.fn();
    await render('<button ui-button disabled (click)="click()">Ajouter</button>', {
      imports: [UiButton],
      componentProperties: { click },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }));

    expect(click).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Ajouter' })).toHaveClass('disabled:opacity-45');
  });

  it('dims an anchor marked aria-disabled', async () => {
    await render('<a ui-button aria-disabled="true">Ajouter</a>', { imports: [UiButton] });

    expect(screen.getByText('Ajouter').closest('a')).toHaveClass('aria-disabled:opacity-45');
  });

  it('writes a detail under the label, in one button', async () => {
    await render('<button ui-button detail="9 articles">Terminer</button>', { imports: [UiButton] });

    const detail = screen.getByText('9 articles');

    expect(screen.getByRole('button', { name: /Terminer\s*9 articles/ })).toContainElement(detail);
    expect(detail).toHaveClass('type-small');
    expect(detail.parentElement).toHaveClass('flex-col', 'leading-tight');
  });

  it('keeps a single line without a detail', async () => {
    await render('<button ui-button>Terminer</button>', { imports: [UiButton] });

    expect(screen.getByRole('button').querySelector('.type-small, .flex-col')).toBeNull();
  });
});
