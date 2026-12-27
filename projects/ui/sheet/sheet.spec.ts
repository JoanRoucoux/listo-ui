import { UiButton } from '@joanroucoux/listo-ui/button';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiSheet, UiSheetActions } from './sheet';

const imports = [UiSheet, UiSheetActions, UiButton];

describe('UiSheet', () => {
  it('is an open modal dialog labelled by its title', async () => {
    await render('<ui-sheet title="Terminer les courses"><p>Corps</p></ui-sheet>', { imports });

    const dialog = screen.getByRole('dialog', { name: 'Terminer les courses' });

    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveClass('sheet-in', 'rounded-t-(--radius-sheet)');
    expect(screen.getByRole('heading', { level: 2, name: 'Terminer les courses' })).toBeInTheDocument();
    expect(screen.getByText('Corps')).toBeInTheDocument();
  });

  it('keeps no native tooltip from the title attribute', async () => {
    const { fixture } = await render('<ui-sheet title="Terminer" />', { imports });

    expect(fixture.nativeElement.querySelector('ui-sheet')).not.toHaveAttribute('title');
  });

  it('has no heading and no label without a title', async () => {
    await render('<ui-sheet />', { imports });

    expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-labelledby');
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('gives each sheet its own title id', async () => {
    await render('<ui-sheet title="Un" /><ui-sheet title="Deux" />', { imports });

    const [first, second] = screen.getAllByRole('dialog').map((dialog) => dialog.getAttribute('aria-labelledby'));

    expect(first).toBeTruthy();
    expect(first).not.toBe(second);
  });

  it('puts the initial focus on the panel', async () => {
    await render('<ui-sheet title="Terminer" />', { imports });

    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('caps the height of the panel', async () => {
    await render('<ui-sheet title="Terminer" [maxHeight]="500" />', { imports });

    expect(screen.getByRole('dialog')).toHaveAttribute('style', 'max-height: min(500px, 100% - var(--space-6));');
  });

  it('defaults to a 790px cap', async () => {
    await render('<ui-sheet />', { imports });

    expect(screen.getByRole('dialog')).toHaveAttribute('style', 'max-height: min(790px, 100% - var(--space-6));');
  });

  it('is no wider than the column and its gutters, centred without a transform', async () => {
    await render('<ui-sheet />', { imports });

    const dialog = screen.getByRole('dialog');

    expect(dialog).toHaveClass('inset-x-0', 'mx-auto', 'max-w-[calc(var(--column)+2*var(--space-5))]');
    expect(dialog.className).not.toContain('translate');
  });

  it('scrolls its body alone, between a header and the actions', async () => {
    await render('<ui-sheet title="Terminer"><p>Corps</p><button ui-button uiSheetActions>Garder</button></ui-sheet>', {
      imports,
    });

    const dialog = screen.getByRole('dialog');
    const body = screen.getByText('Corps').parentElement as HTMLElement;
    const header = screen.getByRole('heading').parentElement as HTMLElement;

    expect(dialog).toHaveClass('flex', 'flex-col');
    expect(body).toHaveClass('min-h-0', 'overflow-y-auto', 'overscroll-contain', 'no-scrollbar');
    expect(header).toHaveClass('shrink-0');
    expect(header).toContainElement(screen.getByRole('button', { name: 'Fermer' }));
    expect(body).not.toContainElement(header);
    expect(body).not.toContainElement(screen.getByRole('button', { name: 'Garder' }));
  });

  it('keeps the side of the close control free for content without a title', async () => {
    await render('<ui-sheet><p>Corps</p></ui-sheet><ui-sheet title="Titre"><p>Autre</p></ui-sheet>', { imports });

    expect(screen.getByText('Corps').parentElement).toHaveClass('pr-(--row)');
    expect(screen.getByText('Autre').parentElement).not.toHaveClass('pr-(--row)');
  });

  it('makes a scrolling body with nothing focusable a Tab stop, and only then', async () => {
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(500);

    await render('<ui-sheet><p>Seul</p></ui-sheet><ui-sheet><button type="button">Ligne</button></ui-sheet>', {
      imports,
    });

    expect(screen.getByText('Seul').parentElement).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('button', { name: 'Ligne' }).parentElement).not.toHaveAttribute('tabindex');
    vi.restoreAllMocks();
  });

  it('renders nothing when closed and opens again from the model', async () => {
    const { rerender } = await render('<ui-sheet title="Terminer" [open]="open" />', {
      imports,
      componentProperties: { open: false },
    });

    expect(screen.queryByRole('dialog')).toBeNull();

    await rerender({ componentProperties: { open: true } });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('closes from the close button and emits closed', async () => {
    const closed = vi.fn();
    await render('<ui-sheet title="Terminer" (closed)="closed()" />', { imports, componentProperties: { closed } });

    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }));

    expect(closed).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('labels the close button', async () => {
    await render('<ui-sheet closeLabel="Masquer" />', { imports });

    expect(screen.getByRole('button', { name: 'Masquer' })).toBeInTheDocument();
  });

  it('writes the open model back when it closes', async () => {
    const openChange = vi.fn();
    await render('<ui-sheet [open]="true" (openChange)="openChange($event)" />', {
      imports,
      componentProperties: { openChange },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }));

    expect(openChange).toHaveBeenCalledWith(false);
  });

  it('closes on Escape', async () => {
    const closed = vi.fn();
    await render('<ui-sheet (closed)="closed()" />', { imports, componentProperties: { closed } });

    await userEvent.keyboard('{Escape}');

    expect(closed).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('ignores Escape when already closed', async () => {
    const closed = vi.fn();
    await render('<ui-sheet [open]="false" (closed)="closed()" />', { imports, componentProperties: { closed } });

    await userEvent.keyboard('{Escape}');

    expect(closed).not.toHaveBeenCalled();
  });

  it('closes on a scrim click', async () => {
    const closed = vi.fn();
    const { container } = await render('<ui-sheet (closed)="closed()" />', {
      imports,
      componentProperties: { closed },
    });

    await userEvent.click(container.querySelector('.bg-\\(--scrim\\)') as HTMLElement);

    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('does not close on a click inside the panel', async () => {
    const closed = vi.fn();
    await render('<ui-sheet title="Terminer" (closed)="closed()"><p>Corps</p></ui-sheet>', {
      imports,
      componentProperties: { closed },
    });

    await userEvent.click(screen.getByText('Corps'));

    expect(closed).not.toHaveBeenCalled();
  });

  it('covers the positioned parent only while open', async () => {
    await render('<ui-sheet data-testid="a" /><ui-sheet data-testid="b" [open]="false" />', { imports });

    expect(screen.getByTestId('a')).toHaveClass('absolute', 'inset-0', 'z-(--z-sheet)');
    expect(screen.getByTestId('b')).toHaveClass('hidden');
  });

  it('has a plain bottom padding and no footer without actions', async () => {
    const { container } = await render('<ui-sheet title="Terminer"><p>Corps</p></ui-sheet>', { imports });

    expect(screen.getByText('Corps').parentElement).toHaveClass('pb-(--safe-bottom)');
    expect(container.querySelector('[data-sheet-actions]')).toBeNull();
  });

  it('projects its actions into a footer and moves the safe area there', async () => {
    const { container } = await render(
      '<ui-sheet title="Terminer"><button ui-button uiSheetActions [block]="true">Terminer</button><button ui-button uiSheetActions variant="secondary" [block]="true">Garder</button></ui-sheet>',
      { imports },
    );

    const footer = container.querySelector('[data-sheet-actions]') as HTMLElement;

    expect(footer).toHaveClass('shrink-0', 'flex-col', 'pt-(--space-3)', 'pb-(--safe-bottom)');
    expect(footer).toContainElement(screen.getByRole('button', { name: 'Terminer' }));
    expect(footer).toContainElement(screen.getByRole('button', { name: 'Garder' }));
  });

  it('renders a disabled projected action as disabled', async () => {
    await render(
      '<ui-sheet title="Terminer"><button ui-button uiSheetActions disabled [block]="true">Terminer</button></ui-sheet>',
      { imports },
    );

    expect(screen.getByRole('button', { name: 'Terminer' })).toBeDisabled();
  });

  it('takes a red text action in its footer', async () => {
    const { container } = await render(
      '<ui-sheet title="Article"><button ui-button uiSheetActions variant="danger-text">Supprimer</button></ui-sheet>',
      { imports },
    );

    const button = screen.getByRole('button', { name: 'Supprimer' });

    expect(container.querySelector('[data-sheet-actions]')).toContainElement(button);
    expect(button).toHaveClass('bg-transparent', 'text-(--error)', 'h-(--control)');
  });

  it('gives the footer the side padding of the panel', async () => {
    const { container } = await render(
      '<ui-sheet title="Terminer"><button ui-button uiSheetActions>Terminer</button></ui-sheet>',
      { imports },
    );

    expect(container.querySelector('[data-sheet-actions]')).toHaveClass('px-(--space-5)', 'pb-(--safe-bottom)');
  });

  it('gives focus back to the opener when it closes', async () => {
    await render(
      '<button type="button" (click)="sheet.open.set(true)">Ouvrir</button><ui-sheet #sheet title="Terminer" [open]="false" />',
      { imports },
    );
    const opener = screen.getByRole('button', { name: 'Ouvrir' });

    await userEvent.click(opener);
    expect(screen.getByRole('dialog')).toHaveFocus();
    await userEvent.keyboard('{Escape}');

    expect(opener).toHaveFocus();
  });

  it('leaves the focus where the consumer moved it on close', async () => {
    await render(
      '<button type="button" (click)="sheet.open.set(true)">Ouvrir</button><input aria-label="Nom" #name /><ui-sheet #sheet title="Terminer" [open]="false" (closed)="name.focus()" />',
      { imports },
    );

    await userEvent.click(screen.getByRole('button', { name: 'Ouvrir' }));
    await userEvent.keyboard('{Escape}');

    expect(screen.getByRole('textbox', { name: 'Nom' })).toHaveFocus();
  });

  describe('focus trap', () => {
    beforeEach(() => {
      vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList);
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('wraps Tab and Shift+Tab inside the panel', async () => {
      await render(
        '<button type="button">Dehors</button><ui-sheet title="Terminer"><button type="button">Milieu</button><button ui-button uiSheetActions>Garder</button></ui-sheet>',
        { imports },
      );
      const close = screen.getByRole('button', { name: 'Fermer' });
      const last = screen.getByRole('button', { name: 'Garder' });

      await userEvent.tab({ shift: true });
      expect(last).toHaveFocus();
      await userEvent.tab();
      expect(close).toHaveFocus();
      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'Milieu' })).toHaveFocus();
      await userEvent.tab({ shift: true });
      await userEvent.tab({ shift: true });
      expect(last).toHaveFocus();
    });

    it('keeps the focus on the panel when nothing inside takes it', async () => {
      await render('<button type="button">Dehors</button><ui-sheet title="Terminer" [dismissible]="false" />', {
        imports,
      });

      await userEvent.tab();

      expect(screen.getByRole('dialog')).toHaveFocus();
    });
  });

  describe('when not dismissible', () => {
    it('has no close control and ignores Escape and the scrim', async () => {
      const closed = vi.fn();
      const { container } = await render('<ui-sheet [dismissible]="false" (closed)="closed()" />', {
        imports,
        componentProperties: { closed },
      });

      await userEvent.keyboard('{Escape}');
      await userEvent.click(container.querySelector('.bg-\\(--scrim\\)') as HTMLElement);

      expect(screen.queryByRole('button', { name: 'Fermer' })).toBeNull();
      expect(screen.queryByRole('link', { name: 'Fermer' })).toBeNull();
      expect(closed).not.toHaveBeenCalled();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });

  describe('with a closeHref', () => {
    const assign = vi.fn();

    beforeEach(() => {
      assign.mockClear();
      vi.stubGlobal('location', { assign });
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it('turns the close control into a link and keeps no close button', async () => {
      await render('<ui-sheet title="Terminer" closeHref="/liste" />', { imports });

      const link = screen.getByRole('link', { name: 'Fermer' });

      expect(link).toHaveAttribute('href', '/liste');
      expect(link).toHaveClass('no-underline');
      expect(screen.queryByRole('button', { name: 'Fermer' })).toBeNull();
    });

    it('navigates on a scrim click instead of closing', async () => {
      const closed = vi.fn();
      const { container } = await render('<ui-sheet closeHref="/liste" (closed)="closed()" />', {
        imports,
        componentProperties: { closed },
      });

      await userEvent.click(container.querySelector('.bg-\\(--scrim\\)') as HTMLElement);

      expect(assign).toHaveBeenCalledWith('/liste');
      expect(closed).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('emits closed when the link is clicked', async () => {
      const closed = vi.fn();
      await render('<ui-sheet closeHref="#liste" (closed)="closed()" />', {
        imports,
        componentProperties: { closed },
      });

      await userEvent.click(screen.getByRole('link', { name: 'Fermer' }));

      expect(closed).toHaveBeenCalledTimes(1);
    });

    it('navigates on Escape instead of closing', async () => {
      const closed = vi.fn();
      await render('<ui-sheet closeHref="/liste" (closed)="closed()" />', {
        imports,
        componentProperties: { closed },
      });

      await userEvent.keyboard('{Escape}');

      expect(assign).toHaveBeenCalledWith('/liste');
      expect(closed).toHaveBeenCalledTimes(1);
    });

    it('does not navigate on Escape once closed', async () => {
      await render('<ui-sheet [open]="false" closeHref="/liste" />', { imports });

      await userEvent.keyboard('{Escape}');

      expect(assign).not.toHaveBeenCalled();
    });
  });
});
