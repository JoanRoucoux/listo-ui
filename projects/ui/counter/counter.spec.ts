import { render, screen } from '@testing-library/angular';

import { UiCounter } from './counter';

describe('UiCounter', () => {
  it('reads as one phrase with the default label', async () => {
    const { container } = await render('<ui-counter [value]="13" />', { imports: [UiCounter] });

    expect(screen.getByText('13')).toHaveClass('type-title', 'tabular-nums');
    expect(screen.getByText('à prendre')).toHaveClass('type-label');
    expect(container.querySelector('ui-counter')).toHaveClass('bg-(--mark)', 'h-(--field)');
  });

  it('takes a custom label', async () => {
    await render('<ui-counter [value]="128" label="articles pris" />', { imports: [UiCounter] });

    expect(screen.getByText('128')).toBeInTheDocument();
    expect(screen.getByText('articles pris')).toBeInTheDocument();
  });
});
