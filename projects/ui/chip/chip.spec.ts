import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiChip } from './chip';

describe('UiChip', () => {
  it('is a plain button without aria-pressed by default', async () => {
    await render('<button ui-chip>Recette</button>', { imports: [UiChip] });

    const chip = screen.getByRole('button', { name: 'Recette' });

    expect(chip).toHaveAttribute('type', 'button');
    expect(chip).not.toHaveAttribute('aria-pressed');
    expect(chip).toHaveClass('shadow-(--outline)', 'h-(--control)');
  });

  it('keeps an explicit type', async () => {
    await render('<button ui-chip type="submit">Filtrer</button>', { imports: [UiChip] });

    expect(screen.getByRole('button', { name: 'Filtrer' })).toHaveAttribute('type', 'submit');
  });

  it('does not flip without toggle', async () => {
    await render('<button ui-chip>Recette</button>', { imports: [UiChip] });

    await userEvent.click(screen.getByRole('button', { name: 'Recette' }));

    expect(screen.getByRole('button', { name: 'Recette' })).not.toHaveAttribute('aria-pressed');
  });

  it('toggles when bound and fills with ink while pressed', async () => {
    await render('<button ui-chip [toggle]="true">Végétarien</button>', { imports: [UiChip] });

    const chip = screen.getByRole('button', { name: 'Végétarien' });

    expect(chip).toHaveAttribute('aria-pressed', 'false');
    expect(chip).toHaveClass('shadow-(--outline)');

    await userEvent.click(chip);

    expect(chip).toHaveAttribute('aria-pressed', 'true');
    expect(chip).toHaveClass('bg-(--ink)', 'text-(--paper)');

    await userEvent.click(chip);

    expect(chip).toHaveAttribute('aria-pressed', 'false');
  });

  it('starts pressed from the pressed model and writes it back', async () => {
    const changed = vi.fn();
    await render('<button ui-chip [toggle]="true" [pressed]="true" (pressedChange)="changed($event)">Rapide</button>', {
      imports: [UiChip],
      componentProperties: { changed },
    });

    const chip = screen.getByRole('button', { name: 'Rapide' });

    expect(chip).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(chip);

    expect(changed).toHaveBeenCalledWith(false);
  });

  it('is never a toggle on a link', async () => {
    await render('<a ui-chip href="/listes" [toggle]="true" [pressed]="true">Listes passées</a>', {
      imports: [UiChip],
    });

    const link = screen.getByRole('link', { name: 'Listes passées' });

    expect(link).not.toHaveAttribute('aria-pressed');
    expect(link).not.toHaveAttribute('type');
    expect(link).toHaveClass('shadow-(--outline)');

    await userEvent.click(link);

    expect(link).not.toHaveAttribute('aria-pressed');
  });

  it('carries the disabled look and ignores clicks when disabled', async () => {
    const click = vi.fn();
    await render('<button ui-chip disabled (click)="click()">Recette</button>', {
      imports: [UiChip],
      componentProperties: { click },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Recette' }));

    expect(click).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Recette' })).toHaveClass(
      'disabled:shadow-(--outline-rule)',
      'disabled:text-(--muted)',
      'disabled:cursor-not-allowed',
    );
  });

  it('carries the disabled look on an anchor marked aria-disabled', async () => {
    await render('<a ui-chip aria-disabled="true">Recette</a>', { imports: [UiChip] });

    expect(screen.getByText('Recette').closest('a')).toHaveClass(
      'aria-disabled:shadow-(--outline-rule)',
      'aria-disabled:text-(--muted)',
      'aria-disabled:cursor-not-allowed',
    );
  });

  it('draws the leading icon at 18px and the chevron at 14px', async () => {
    const { container } = await render('<button ui-chip icon="plus" [chevron]="true">Auchan</button>', {
      imports: [UiChip],
    });

    const icons = container.querySelectorAll('svg');

    expect(icons).toHaveLength(2);
    expect(icons[0]).toHaveAttribute('width', '18');
    expect(icons[1]).toHaveAttribute('width', '14');
  });

  it('draws no icon by default', async () => {
    const { container } = await render('<button ui-chip>Auchan</button>', { imports: [UiChip] });

    expect(container.querySelector('svg')).toBeNull();
  });

  it('shows the count in a badge, zero included', async () => {
    await render('<button ui-chip [count]="3">Rapide</button><button ui-chip [count]="0">Vide</button>', {
      imports: [UiChip],
    });

    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('shows no badge without a count', async () => {
    const { container } = await render('<button ui-chip>Rapide</button>', { imports: [UiChip] });

    expect(container.querySelector('ui-badge')).toBeNull();
  });
});
