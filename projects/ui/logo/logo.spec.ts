import { render, screen } from '@testing-library/angular';

import { UiLogo } from './logo';

describe('UiLogo', () => {
  it('shows the Listo wordmark by default', async () => {
    await render('<span ui-logo></span>', { imports: [UiLogo] });

    expect(screen.getByText('Listo')).toBeInTheDocument();
  });

  it('shows a custom wordmark', async () => {
    await render('<span ui-logo>Courses</span>', { imports: [UiLogo] });

    expect(screen.getByText('Courses')).toBeInTheDocument();
    expect(screen.queryByText('Listo')).not.toBeInTheDocument();
  });

  it('applies the small size by default', async () => {
    await render('<span ui-logo></span>', { imports: [UiLogo] });

    expect(screen.getByText('Listo')).toHaveClass('type-brand', 'shadow-(--lift)', 'bg-(--accent)');
  });

  it('applies the large size', async () => {
    await render('<span ui-logo size="l"></span>', { imports: [UiLogo] });

    expect(screen.getByText('Listo')).toHaveClass('type-hero', 'shadow-(--lift-xl)');
  });

  it('becomes a link on an anchor', async () => {
    await render('<a ui-logo href="/">Listo</a>', { imports: [UiLogo] });

    expect(screen.getByRole('link', { name: 'Listo' })).toHaveClass('rounded-(--radius-pill)');
  });
});
