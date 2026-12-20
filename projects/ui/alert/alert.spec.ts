import { render, screen } from '@testing-library/angular';

import { UiAlert } from './alert';

describe('UiAlert', () => {
  it('renders the title and the text in an alert', async () => {
    await render('<ui-alert title="Face ID n’a pas fonctionné." text="Réessayez." />', { imports: [UiAlert] });

    const alert = screen.getByRole('alert');

    expect(alert).toHaveTextContent('Face ID n’a pas fonctionné. Réessayez.');
    expect(screen.getByText('Face ID n’a pas fonctionné.').tagName).toBe('B');
  });

  it('draws the error outline and the alert icon', async () => {
    const { container } = await render('<ui-alert text="Oups" />', { imports: [UiAlert] });

    expect(screen.getByRole('alert')).toHaveClass('shadow-(--outline-error)', 'bg-(--card)', 'type-body');
    expect(container.querySelector('svg')).toHaveAttribute('width', '22');
    expect(container.querySelector('ui-icon')).toHaveClass('text-(--error)');
  });

  it('renders the text alone without a title', async () => {
    const { container } = await render('<ui-alert text="Oups" />', { imports: [UiAlert] });

    expect(container.querySelector('b')).toBeNull();
    expect(screen.getByRole('alert')).toHaveTextContent('Oups');
  });

  it('renders the title alone without a text', async () => {
    await render('<ui-alert title="Oups" />', { imports: [UiAlert] });

    expect(screen.getByRole('alert')).toHaveTextContent(/^Oups$/);
  });

  it('appends projected content after the text', async () => {
    await render('<ui-alert text="Oups"><a href="#aide">Aide</a></ui-alert>', { imports: [UiAlert] });

    expect(screen.getByRole('alert')).toHaveTextContent('OupsAide');
    expect(screen.getByRole('link', { name: 'Aide' })).toBeInTheDocument();
  });

  it('keeps no native tooltip from the title attribute', async () => {
    await render('<ui-alert title="Oups" />', { imports: [UiAlert] });

    expect(screen.getByRole('alert')).not.toHaveAttribute('title');
  });

  it('is present and silent before its content is rendered', async () => {
    const { fixture } = await render('<ui-alert title="Oups" />', { imports: [UiAlert] });
    const host = fixture.nativeElement.querySelector('ui-alert') as HTMLElement;

    expect(host).toHaveAttribute('role', 'alert');
    expect(host).toHaveClass('type-body');
  });
});
