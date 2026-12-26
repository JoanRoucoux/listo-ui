import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiToast } from './toast';

describe('UiToast', () => {
  it('renders the title in a status region', async () => {
    await render('<ui-toast title="Alex a pris Beurre doux" />', { imports: [UiToast] });

    expect(screen.getByRole('status')).toHaveTextContent('Alex a pris Beurre doux');
    expect(screen.getByRole('status')).toHaveClass('drop', 'bg-(--card)');
  });

  it('keeps no native tooltip from the title attribute', async () => {
    await render('<ui-toast title="Alex a pris Beurre doux" />', { imports: [UiToast] });

    expect(screen.getByRole('status')).not.toHaveAttribute('title');
  });

  it('is a live region before its content is rendered', async () => {
    const { fixture } = await render('<ui-toast title="Alex a pris Beurre doux" />', { imports: [UiToast] });
    const host = fixture.nativeElement.querySelector('ui-toast') as HTMLElement;

    expect(host).toHaveAttribute('role', 'status');
  });

  it('renders no avatar without who', async () => {
    const { container } = await render('<ui-toast title="Fait" />', { imports: [UiToast] });

    expect(container.querySelector('[ui-avatar]')).toBeNull();
  });

  it('draws the avatar of who in the given tone', async () => {
    const { container } = await render(
      '<ui-toast title="Fait" who="Sam" /><ui-toast title="Fait" who="Alex" whoTone="self" />',
      {
        imports: [UiToast],
      },
    );

    const avatars = container.querySelectorAll('[ui-avatar]');

    expect(avatars[0]).toHaveTextContent('S');
    expect(avatars[0]).toHaveClass('bg-(--paper-2)');
    expect(avatars[1]).toHaveClass('bg-(--ink)');
  });

  it('renders no second line without detail or aisle', async () => {
    await render('<ui-toast title="Fait" />', { imports: [UiToast] });

    expect(screen.getByRole('status').querySelector('.type-small')).toBeNull();
  });

  it('renders the detail alone', async () => {
    await render('<ui-toast title="Fait" detail="à l’instant" />', { imports: [UiToast] });

    const line = screen.getByText('à l’instant');

    expect(line).toHaveClass('type-small', 'text-(--muted)');
    expect(line.querySelector('[aria-hidden]')).toBeNull();
  });

  it('names the aisle from AISLES with its colour dot, before the detail', async () => {
    await render('<ui-toast title="Fait" aisle="r-frais" detail="à l’instant" />', { imports: [UiToast] });

    const line = screen.getByText('Frais, à l’instant');

    expect(line.querySelector('span')?.getAttribute('style')).toContain('var(--r-frais)');
  });

  it('names the aisle alone', async () => {
    await render('<ui-toast title="Fait" aisle="r-epi" />', { imports: [UiToast] });

    expect(screen.getByText('Épicerie')).toBeInTheDocument();
  });

  it('prefers a given aisle name', async () => {
    await render('<ui-toast title="Fait" aisle="r-epi" aisleName="Le rayon sec" />', { imports: [UiToast] });

    expect(screen.getByText('Le rayon sec')).toBeInTheDocument();
  });

  it('shows an aisle name without a colour dot when no aisle is given', async () => {
    await render('<ui-toast title="Fait" aisleName="Cave" />', { imports: [UiToast] });

    const line = screen.getByText('Cave');

    expect(line.querySelector('span')).toBeNull();
  });

  it('floats at the top of the positioned parent only when floating', async () => {
    await render('<ui-toast title="Un" /><ui-toast title="Deux" [floating]="true" />', { imports: [UiToast] });

    const [plain, floating] = screen.getAllByRole('status');

    expect(plain).not.toHaveClass('absolute');
    expect(floating).toHaveClass('absolute', 'z-(--z-toast)');
  });

  it('is no wider than the column when floating', async () => {
    await render('<ui-toast title="Un" /><ui-toast title="Deux" [floating]="true" />', { imports: [UiToast] });

    const [plain, floating] = screen.getAllByRole('status');

    expect(floating).toHaveClass('mx-auto', 'max-w-(--column)', 'inset-x-(--space-3)');
    expect(plain).not.toHaveClass('max-w-(--column)');
  });

  it('emits action from its action button', async () => {
    const action = vi.fn();
    await render('<ui-toast title="Vous avez retiré Beurre doux" actionLabel="Annuler" (action)="action()" />', {
      imports: [UiToast],
      componentProperties: { action },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Annuler' }));

    expect(action).toHaveBeenCalledTimes(1);
  });

  it('has no close button unless closable', async () => {
    await render('<ui-toast title="Fait" />', { imports: [UiToast] });

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('emits closed from the close button with its default label', async () => {
    const closed = vi.fn();
    await render('<ui-toast title="Fait" [closable]="true" (closed)="closed()" />', {
      imports: [UiToast],
      componentProperties: { closed },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }));

    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('labels the close button', async () => {
    await render('<ui-toast title="Fait" [closable]="true" closeLabel="Masquer" />', { imports: [UiToast] });

    expect(screen.getByRole('button', { name: 'Masquer' })).toBeInTheDocument();
  });

  it('comes and sits at the bottom, above the tab bar, on demand', async () => {
    await render(
      '<ui-toast title="Un" [floating]="true" /><ui-toast title="Deux" placement="bottom" [floating]="true" />',
      {
        imports: [UiToast],
      },
    );

    const [top, bottom] = screen.getAllByRole('status');

    expect(top).toHaveClass('drop', 'top-[max(50px,env(safe-area-inset-top))]');
    expect(bottom).toHaveClass('rise', 'bottom-[calc(26px+var(--tabbar)+var(--space-3))]', 'inset-x-(--space-5)');
    expect(bottom).not.toHaveClass('drop');
  });

  it('fills its action button with ink', async () => {
    await render('<ui-toast title="Fait" actionLabel="Annuler" />', { imports: [UiToast] });

    expect(screen.getByRole('button', { name: 'Annuler' })).toHaveClass('bg-(--ink)', 'text-(--paper)');
  });
});
