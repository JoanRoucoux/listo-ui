import { render, screen } from '@testing-library/angular';

import { UiActionBar } from './action-bar';

describe('UiActionBar', () => {
  it('projects its buttons in a glass row', async () => {
    await render(
      '<ui-action-bar data-testid="bar"><button type="button">Précédent</button><button type="button">Suivante</button></ui-action-bar>',
      { imports: [UiActionBar] },
    );

    expect(screen.getByTestId('bar')).toHaveClass('glass', 'flex', 'w-full', 'pb-(--safe-bottom)');
    expect(screen.getByRole('button', { name: 'Précédent' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Suivante' })).toBeInTheDocument();
  });

  it('floats at the bottom only when floating', async () => {
    await render(
      '<ui-action-bar data-testid="plain"></ui-action-bar><ui-action-bar data-testid="floating" [floating]="true"></ui-action-bar>',
      { imports: [UiActionBar] },
    );

    expect(screen.getByTestId('plain')).not.toHaveClass('absolute');
    expect(screen.getByTestId('floating')).toHaveClass('absolute', 'bottom-0', 'z-(--z-bar)');
  });
});
