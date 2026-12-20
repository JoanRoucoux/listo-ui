import { render, screen } from '@testing-library/angular';

import { UiPresence } from './presence';

describe('UiPresence', () => {
  it('says who is shopping, with a small avatar', async () => {
    await render('<ui-presence who="Sam"></ui-presence>', { imports: [UiPresence] });

    expect(screen.getByText('Sam fait les courses')).toBeInTheDocument();
    expect(screen.getByText('S')).toHaveClass('size-(--avatar-xs)', 'bg-(--paper-2)');
  });

  it('gives the avatar the given tone', async () => {
    await render('<ui-presence who="Alex" whoTone="self"></ui-presence>', { imports: [UiPresence] });

    expect(screen.getByText('A')).toHaveClass('bg-(--ink)');
  });

  it('has no second line without item, aisle or time', async () => {
    const { container } = await render('<ui-presence who="Sam"></ui-presence>', { imports: [UiPresence] });

    expect(container.querySelector('.type-small')).toBeNull();
  });

  it('names the item alone', async () => {
    const { container } = await render('<ui-presence who="Sam" item="Beurre doux"></ui-presence>', {
      imports: [UiPresence],
    });

    expect(container.querySelector('.type-small')).toHaveTextContent(/^A pris Beurre doux$/);
  });

  it('names the item with the aisle dot, name and time', async () => {
    const { container } = await render(
      '<ui-presence who="Sam" item="Beurre doux" aisle="r-frais" ago="1 min"></ui-presence>',
      { imports: [UiPresence] },
    );

    expect(container.querySelector('.type-small')).toHaveTextContent('A pris Beurre doux au rayon Frais, il y a 1 min');
    expect(screen.getByText('Frais')).toHaveClass('font-extrabold');
    expect(container.querySelector('[style]')).toHaveProperty('style.background', 'var(--r-frais)');
  });

  it('prefers a given aisle name', async () => {
    await render('<ui-presence who="Sam" aisle="r-frais" aisleName="Crèmerie"></ui-presence>', {
      imports: [UiPresence],
    });

    expect(screen.getByText('Crèmerie')).toBeInTheDocument();
    expect(screen.queryByText('Frais')).not.toBeInTheDocument();
  });

  it('shows the time alone without a leading comma', async () => {
    const { container } = await render('<ui-presence who="Sam" ago="3 min"></ui-presence>', { imports: [UiPresence] });

    expect(container.querySelector('.type-small')).toHaveTextContent(/^il y a 3 min$/);
  });

  it('shows the aisle name alone without a time', async () => {
    const { container } = await render('<ui-presence who="Sam" aisleName="Crèmerie"></ui-presence>', {
      imports: [UiPresence],
    });

    expect(container.querySelector('.type-small')).toHaveTextContent(/^Crèmerie$/);
    expect(container.querySelector('[style]')).toBeNull();
  });

  it('draws no dot for an aisle without a name', async () => {
    const { container } = await render('<ui-presence who="Sam" item="Beurre" aisleName="" ago="1 min"></ui-presence>', {
      imports: [UiPresence],
    });

    expect(container.querySelector('[style]')).toBeNull();
  });
});
