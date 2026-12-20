import { render, screen } from '@testing-library/angular';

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
});
