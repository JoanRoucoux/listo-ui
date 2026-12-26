import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiAisleBand } from './aisle-band';

describe('UiAisleBand', () => {
  it('is a region named by the aisle heading, with the default aisle name', async () => {
    await render('<ui-aisle-band aisle="r-frais"></ui-aisle-band>', { imports: [UiAisleBand] });

    const heading = screen.getByRole('heading', { level: 2, name: 'Frais' });

    expect(screen.getByRole('region', { name: 'Frais' })).toHaveAttribute('aria-labelledby', heading.id);
  });

  it('prefers a given aisle name', async () => {
    await render('<ui-aisle-band aisle="r-frais" aisleName="Crèmerie"></ui-aisle-band>', { imports: [UiAisleBand] });

    expect(screen.getByRole('heading', { name: 'Crèmerie' })).toBeInTheDocument();
  });

  it('fills the header with the aisle colour', async () => {
    await render('<ui-aisle-band aisle="r-frais"></ui-aisle-band>', { imports: [UiAisleBand] });

    expect(screen.getByRole('heading', { name: 'Frais' }).parentElement).toHaveProperty(
      'style.background',
      'var(--r-frais)',
    );
  });

  it('projects the rows under the header', async () => {
    await render('<ui-aisle-band aisle="r-frais"><p>Beurre doux</p></ui-aisle-band>', { imports: [UiAisleBand] });

    expect(screen.getByText('Beurre doux')).toBeInTheDocument();
  });

  it('shows no count badge without a count', async () => {
    await render('<ui-aisle-band aisle="r-frais"></ui-aisle-band>', { imports: [UiAisleBand] });

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('names a single item in singular', async () => {
    await render('<ui-aisle-band aisle="r-frais" [count]="1"></ui-aisle-band>', { imports: [UiAisleBand] });

    expect(screen.getByRole('img', { name: '1 article à prendre' })).toBeInTheDocument();
  });

  it('names several items in plural', async () => {
    await render('<ui-aisle-band aisle="r-frais" [count]="2"></ui-aisle-band>', { imports: [UiAisleBand] });

    expect(screen.getByRole('img', { name: '2 articles à prendre' })).toBeInTheDocument();
  });

  it('gives each band its own heading id', async () => {
    await render('<ui-aisle-band aisle="r-frais"></ui-aisle-band><ui-aisle-band aisle="r-epi"></ui-aisle-band>', {
      imports: [UiAisleBand],
    });

    expect(screen.getByRole('heading', { name: 'Frais' }).id).not.toBe(
      screen.getByRole('heading', { name: 'Épicerie' }).id,
    );
  });

  it('keeps a plain header unless foldable', async () => {
    await render('<ui-aisle-band aisle="r-frais" [open]="false"><p>Beurre doux</p></ui-aisle-band>', {
      imports: [UiAisleBand],
    });

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Frais' })).not.toHaveClass('sticky');
    expect(screen.getByText('Beurre doux').closest('[inert]')).toBeNull();
  });

  it('folds and unfolds from its header, open at first', async () => {
    const openChange = vi.fn();
    await render(
      '<ui-aisle-band aisle="r-frais" [foldable]="true" (openChange)="openChange($event)"><p>Beurre doux</p></ui-aisle-band>',
      { imports: [UiAisleBand], componentProperties: { openChange } },
    );
    const header = screen.getByRole('button', { name: 'Frais' });
    const fold = screen.getByText('Beurre doux').parentElement!.parentElement!;

    expect(header).toHaveAttribute('aria-expanded', 'true');
    expect(fold).toHaveClass('grid-rows-[1fr]');
    expect(fold).not.toHaveAttribute('inert');
    await userEvent.click(header);

    expect(openChange).toHaveBeenLastCalledWith(false);
    expect(header).toHaveAttribute('aria-expanded', 'false');
    expect(fold).toHaveClass('grid-rows-[0fr]', 'invisible');
    expect(fold).toHaveAttribute('inert');
    await userEvent.click(header);
    expect(openChange).toHaveBeenLastCalledWith(true);
  });

  it('sticks its foldable header under the strip of the app, and turns its chevron', async () => {
    const { container } = await render(
      '<ui-aisle-band aisle="r-frais" [count]="2" [foldable]="true" [open]="false"></ui-aisle-band>',
      { imports: [UiAisleBand] },
    );

    expect(screen.getByRole('heading', { level: 2 })).toHaveClass('sticky', 'top-(--band-top,0px)');
    expect(screen.getByRole('region', { name: 'Frais' })).toBeInTheDocument();
    expect(container.querySelector('ui-icon')).not.toHaveClass('rotate-180');
    await userEvent.click(screen.getByRole('button'));
    expect(container.querySelector('ui-icon')).toHaveClass('rotate-180');
  });
});
