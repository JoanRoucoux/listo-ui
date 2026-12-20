import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiEmpty } from './empty';

describe('UiEmpty', () => {
  it('renders the title as a heading', async () => {
    await render('<ui-empty title="Rien à prendre pour l’instant." />', { imports: [UiEmpty] });

    expect(screen.getByRole('heading', { level: 2, name: 'Rien à prendre pour l’instant.' })).toBeInTheDocument();
  });

  it('keeps no native tooltip from the title attribute', async () => {
    const { fixture } = await render('<ui-empty title="Rien" />', { imports: [UiEmpty] });

    expect(fixture.nativeElement.querySelector('ui-empty')).not.toHaveAttribute('title');
  });

  it('renders the muted text only when given', async () => {
    await render('<ui-empty title="Un" text="Ajoutez un article." /><ui-empty title="Deux" />', {
      imports: [UiEmpty],
    });

    expect(screen.getByText('Ajoutez un article.')).toHaveClass('text-(--muted)');
    expect(document.querySelectorAll('p')).toHaveLength(1);
  });

  it('renders no action without a label', async () => {
    await render('<ui-empty title="Rien" actionHref="/recettes" />', { imports: [UiEmpty] });

    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('renders no action with a label but neither an href nor actionable', async () => {
    await render('<ui-empty title="Rien" actionLabel="Ajouter" />', { imports: [UiEmpty] });

    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('renders a link button when it has an href', async () => {
    await render('<ui-empty title="Rien" actionLabel="Ajouter une recette" actionHref="/recettes" />', {
      imports: [UiEmpty],
    });

    const link = screen.getByRole('link', { name: 'Ajouter une recette' });

    expect(link).toHaveAttribute('href', '/recettes');
    expect(link).toHaveClass('h-(--control)', 'bg-(--accent)');
  });

  it('renders a button that emits action without an href', async () => {
    const action = vi.fn();
    await render('<ui-empty title="Rien" actionLabel="Ajouter" [actionable]="true" (action)="action($event)" />', {
      imports: [UiEmpty],
      componentProperties: { action },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Ajouter' }));

    expect(action).toHaveBeenCalledTimes(1);
    expect(action.mock.calls[0]?.[0]).toBeInstanceOf(MouseEvent);
  });

  it('emits action from the link too', async () => {
    const action = vi.fn((event: Event) => event.preventDefault());
    await render('<ui-empty title="Rien" actionLabel="Ajouter" actionHref="#x" (action)="action($event)" />', {
      imports: [UiEmpty],
      componentProperties: { action },
    });

    await userEvent.click(screen.getByRole('link', { name: 'Ajouter' }));

    expect(action).toHaveBeenCalledTimes(1);
  });

  it('projects suggestions after the action', async () => {
    await render('<ui-empty title="Rien"><p>Des idées</p></ui-empty>', { imports: [UiEmpty] });

    expect(screen.getByText('Des idées')).toBeInTheDocument();
  });
});
