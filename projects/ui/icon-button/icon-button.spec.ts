import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { type IconButtonVariant, UiIconButton } from './icon-button';

describe('UiIconButton', () => {
  it('is a named button drawing its icon at 22px', async () => {
    const { container } = await render('<button ui-icon-button icon="close" label="Fermer"></button>', {
      imports: [UiIconButton],
    });

    expect(screen.getByRole('button', { name: 'Fermer' })).toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('width', '22');
  });

  it('is the outline variant by default', async () => {
    await render('<button ui-icon-button icon="close" label="Fermer"></button>', { imports: [UiIconButton] });

    expect(screen.getByRole('button', { name: 'Fermer' })).toHaveClass('shadow-(--outline)', 'size-(--control)');
  });

  it.each<[IconButtonVariant, string]>([
    ['outline', 'shadow-(--outline)'],
    ['plain', 'bg-transparent'],
    ['lift', 'shadow-(--lift)'],
    ['ink', 'bg-(--ink)'],
    ['accent', 'bg-(--accent)'],
  ])('applies the %s variant classes', async (variant, expectedClass) => {
    await render('<button ui-icon-button icon="close" label="Fermer" [variant]="variant"></button>', {
      imports: [UiIconButton],
      componentProperties: { variant },
    });

    expect(screen.getByRole('button', { name: 'Fermer' })).toHaveClass(expectedClass);
  });

  it('rounds the accent variant as a tile and the others as a circle', async () => {
    await render(
      '<button ui-icon-button icon="plus" label="Ajouter" variant="accent"></button><button ui-icon-button icon="plus" label="Autre"></button>',
      { imports: [UiIconButton] },
    );

    expect(screen.getByRole('button', { name: 'Ajouter' })).toHaveClass('rounded-(--radius-tile)', 'press');
    expect(screen.getByRole('button', { name: 'Ajouter' })).not.toHaveClass('rounded-(--radius-round)');
    expect(screen.getByRole('button', { name: 'Autre' })).toHaveClass('rounded-(--radius-round)');
  });

  it('is a plain button by default so it never submits a form', async () => {
    await render('<button ui-icon-button icon="close" label="Fermer"></button>', { imports: [UiIconButton] });

    expect(screen.getByRole('button', { name: 'Fermer' })).toHaveAttribute('type', 'button');
  });

  it('keeps an explicit type', async () => {
    await render('<button ui-icon-button type="submit" icon="check" label="Valider"></button>', {
      imports: [UiIconButton],
    });

    expect(screen.getByRole('button', { name: 'Valider' })).toHaveAttribute('type', 'submit');
  });

  it('renders a link without a type', async () => {
    await render('<a ui-icon-button href="/compte" icon="chevron-left" label="Retour au compte"></a>', {
      imports: [UiIconButton],
    });

    const link = screen.getByRole('link', { name: 'Retour au compte' });

    expect(link).not.toHaveAttribute('type');
  });

  it('never binds aria-pressed on an anchor host', async () => {
    await render('<a ui-icon-button icon="list" label="Lien" href="/x" [pressed]="true"></a>', {
      imports: [UiIconButton],
    });

    expect(screen.getByRole('link', { name: 'Lien' })).not.toHaveAttribute('aria-pressed');
  });

  it('has no aria-pressed unless pressed is given', async () => {
    await render(
      '<button ui-icon-button icon="list" label="Un"></button><button ui-icon-button icon="list" label="Deux" [pressed]="true"></button><button ui-icon-button icon="list" label="Trois" [pressed]="false"></button>',
      { imports: [UiIconButton] },
    );

    expect(screen.getByRole('button', { name: 'Un' })).not.toHaveAttribute('aria-pressed');
    expect(screen.getByRole('button', { name: 'Deux' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Trois' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('does not fire clicks when disabled', async () => {
    const click = vi.fn();
    await render('<button ui-icon-button disabled icon="close" label="Fermer" (click)="click()"></button>', {
      imports: [UiIconButton],
      componentProperties: { click },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }));

    expect(click).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Fermer' })).toHaveClass('disabled:opacity-45');
  });
});
