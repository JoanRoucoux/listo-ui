import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiListRow } from './list-row';

describe('UiListRow', () => {
  it('is a static row on a div', async () => {
    await render('<div ui-list-row label="Amandine"></div>', { imports: [UiListRow] });

    const row = screen.getByText('Amandine').closest('div');

    expect(row).not.toHaveClass('cursor-pointer');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('is a pressable button with a plain type', async () => {
    const click = vi.fn();
    await render('<button ui-list-row label="Supprimer" (click)="click()"></button>', {
      imports: [UiListRow],
      componentProperties: { click },
    });

    const row = screen.getByRole('button', { name: 'Supprimer' });
    await userEvent.click(row);

    expect(row).toHaveAttribute('type', 'button');
    expect(row).toHaveClass('cursor-pointer', 'active:bg-(--paper-2)');
    expect(click).toHaveBeenCalledTimes(1);
  });

  it('keeps an explicit button type', async () => {
    await render('<button ui-list-row type="submit" label="Envoyer"></button>', { imports: [UiListRow] });

    expect(screen.getByRole('button', { name: 'Envoyer' })).toHaveAttribute('type', 'submit');
  });

  it('is a link with a chevron by default on an anchor', async () => {
    const { container } = await render('<a ui-list-row href="/rayons" label="Auchan"></a>', { imports: [UiListRow] });

    const link = screen.getByRole('link', { name: 'Auchan' });

    expect(link).not.toHaveAttribute('type');
    expect(container.querySelector('svg')).toHaveAttribute('width', '18');
  });

  it('can drop the chevron on an anchor', async () => {
    const { container } = await render('<a ui-list-row href="/rayons" label="Auchan" [chevron]="false"></a>', {
      imports: [UiListRow],
    });

    expect(container.querySelector('svg')).toBeNull();
  });

  it('can force the chevron on a button', async () => {
    const { container } = await render('<button ui-list-row label="Auchan" [chevron]="true"></button>', {
      imports: [UiListRow],
    });

    expect(container.querySelector('svg')).toHaveAttribute('width', '18');
  });

  it('shows no chevron on a button by default', async () => {
    const { container } = await render('<button ui-list-row label="Auchan"></button>', { imports: [UiListRow] });

    expect(container.querySelector('svg')).toBeNull();
  });

  it('shows description and value', async () => {
    await render('<div ui-list-row label="Auchan" description="5 rayons" value="Actif"></div>', {
      imports: [UiListRow],
    });

    expect(screen.getByText('5 rayons')).toHaveClass('text-(--muted)');
    expect(screen.getByText('Actif')).toHaveClass('shrink-0');
  });

  it('shows the leading icon at 22px', async () => {
    const { container } = await render('<div ui-list-row label="Supprimer" icon="trash"></div>', {
      imports: [UiListRow],
    });

    expect(container.querySelector('svg')).toHaveAttribute('width', '22');
  });

  it('shows the leading avatar with its tone', async () => {
    await render('<div ui-list-row label="Alex" avatar="Alex" avatarTone="self"></div>', { imports: [UiListRow] });

    expect(screen.getByText('A')).toHaveClass('bg-(--ink)');
  });

  it('defaults the avatar to the other tone', async () => {
    await render('<div ui-list-row label="Sam" avatar="Sam"></div>', { imports: [UiListRow] });

    expect(screen.getByText('S')).toHaveClass('bg-(--paper-2)');
  });

  it('uses the error colour when dangerous', async () => {
    await render('<div ui-list-row label="Un"></div><div ui-list-row label="Deux" [danger]="true"></div>', {
      imports: [UiListRow],
    });

    expect(screen.getByText('Un').closest('div')).toHaveClass('text-(--ink)');
    expect(screen.getByText('Deux').closest('div')).toHaveClass('text-(--error)');
  });

  it('has a dashed separator unless turned off', async () => {
    await render('<div ui-list-row label="Un"></div><div ui-list-row label="Deux" [separator]="false"></div>', {
      imports: [UiListRow],
    });

    expect(screen.getByText('Un').closest('div')).toHaveClass('border-dashed');
    expect(screen.getByText('Deux').closest('div')).not.toHaveClass('border-dashed');
  });
});
