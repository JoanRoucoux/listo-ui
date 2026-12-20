import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { type ItemRowMode, UiItemRow } from './item-row';

describe('UiItemRow', () => {
  it('is a plain pressed-state button named by its name', async () => {
    await render('<button ui-item-row name="Beurre doux"></button>', { imports: [UiItemRow] });

    const row = screen.getByRole('button', { name: 'Beurre doux' });

    expect(row).toHaveAttribute('type', 'button');
    expect(row).toHaveAttribute('aria-pressed', 'false');
  });

  it('keeps an explicit type', async () => {
    await render('<button ui-item-row type="submit" name="Beurre doux"></button>', { imports: [UiItemRow] });

    expect(screen.getByRole('button', { name: 'Beurre doux' })).toHaveAttribute('type', 'submit');
  });

  it('toggles on click and strikes the name through', async () => {
    await render('<button ui-item-row name="Beurre doux"></button>', { imports: [UiItemRow] });

    const row = screen.getByRole('button', { name: 'Beurre doux' });
    await userEvent.click(row);

    expect(row).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Beurre doux')).toHaveClass('line-through', 'text-(--muted)');

    await userEvent.click(row);

    expect(row).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('Beurre doux')).not.toHaveClass('line-through');
  });

  it('emits the checked model', async () => {
    const checkedChange = vi.fn();
    await render('<button ui-item-row name="Beurre doux" (checkedChange)="checkedChange($event)"></button>', {
      imports: [UiItemRow],
      componentProperties: { checkedChange },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Beurre doux' }));

    expect(checkedChange).toHaveBeenCalledWith(true);
  });

  it('starts checked when bound', async () => {
    await render('<button ui-item-row name="Beurre doux" [checked]="true"></button>', { imports: [UiItemRow] });

    expect(screen.getByRole('button', { name: 'Beurre doux' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('keeps the name plain when checked without a box', async () => {
    await render('<button ui-item-row name="Beurre doux" [checked]="true" [check]="false"></button>', {
      imports: [UiItemRow],
    });

    expect(screen.getByText('Beurre doux')).not.toHaveClass('line-through');
  });

  it('draws the box at the start by default and at the end on demand', async () => {
    await render(
      '<button ui-item-row name="Un"></button><button ui-item-row name="Deux" checkPlacement="end"></button>',
      { imports: [UiItemRow] },
    );

    const first = screen.getByRole('button', { name: 'Un' });
    const second = screen.getByRole('button', { name: 'Deux' });

    expect(first.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(second.lastElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(second.firstElementChild).not.toHaveAttribute('aria-hidden');
  });

  it('draws no box without check', async () => {
    await render('<button ui-item-row name="Un" [check]="false"></button>', { imports: [UiItemRow] });

    expect(screen.getByRole('button', { name: 'Un' }).querySelector('[aria-hidden]')).toBeNull();
  });

  it('shows the quantity', async () => {
    await render('<button ui-item-row name="Beurre doux" quantity="250 g"></button>', { imports: [UiItemRow] });

    expect(screen.getByText('250 g')).toHaveClass('tabular-nums');
  });

  it('has a dashed separator unless turned off', async () => {
    await render(
      '<button ui-item-row name="Un"></button><button ui-item-row name="Deux" [separator]="false"></button>',
      {
        imports: [UiItemRow],
      },
    );

    expect(screen.getByRole('button', { name: 'Un' })).toHaveClass('border-dashed');
    expect(screen.getByRole('button', { name: 'Deux' })).not.toHaveClass('border-dashed');
  });

  it('shows the note as sub-line', async () => {
    await render('<button ui-item-row name="Pommes de terre" note="Pour le gratin" addedBy="Sam"></button>', {
      imports: [UiItemRow],
    });

    expect(screen.getByText('Pour le gratin')).toBeInTheDocument();
    expect(screen.queryByText('Ajouté par Sam')).not.toBeInTheDocument();
    expect(screen.getByText('S')).toBeInTheDocument();
  });

  it('shows who added the item without a note', async () => {
    await render('<button ui-item-row name="Bananes" addedBy="Sam"></button>', { imports: [UiItemRow] });

    expect(screen.getByText('Ajouté par Sam')).toBeInTheDocument();
    expect(screen.getByText('S')).toBeInTheDocument();
  });

  it('shows the note without an avatar when nobody added it', async () => {
    await render('<button ui-item-row name="Bananes" note="Bien mûres"></button>', { imports: [UiItemRow] });

    expect(screen.getByText('Bien mûres')).toBeInTheDocument();
    expect(screen.queryByText('?')).not.toBeInTheDocument();
  });

  it('falls back to the aisle dot and default name', async () => {
    await render('<button ui-item-row name="Beurre doux" aisle="r-frais"></button>', { imports: [UiItemRow] });

    expect(screen.getByText('Frais')).toBeInTheDocument();
    expect(screen.getByRole('button').querySelector('[style]')).toHaveProperty('style.background', 'var(--r-frais)');
  });

  it('prefers a given aisle name', async () => {
    await render('<button ui-item-row name="Beurre doux" aisle="r-frais" aisleName="Crèmerie"></button>', {
      imports: [UiItemRow],
    });

    expect(screen.getByText('Crèmerie')).toBeInTheDocument();
  });

  it('has no sub-line without note, author or aisle', async () => {
    await render('<button ui-item-row name="Beurre doux"></button>', { imports: [UiItemRow] });

    expect(screen.getByRole('button').children).toHaveLength(2);
  });

  it('does not fire clicks when disabled', async () => {
    await render('<button ui-item-row name="Beurre doux" disabled></button>', { imports: [UiItemRow] });

    await userEvent.click(screen.getByRole('button', { name: 'Beurre doux' }));

    expect(screen.getByRole('button', { name: 'Beurre doux' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('is the take mode by default: a checked row is struck through with a box', async () => {
    const { container } = await render('<button ui-item-row name="Beurre doux" [checked]="true"></button>', {
      imports: [UiItemRow],
    });

    expect(screen.getByText('Beurre doux')).toHaveClass('line-through');
    expect(container.querySelector('[aria-hidden="true"]')).toHaveClass('bg-(--mark)');
  });

  it('keeps the name plain in pick mode but still draws the checked mark box', async () => {
    const { container } = await render(
      '<button ui-item-row name="Beurre doux" mode="pick" [checked]="true"></button>',
      { imports: [UiItemRow] },
    );

    expect(screen.getByText('Beurre doux')).not.toHaveClass('line-through', 'text-(--muted)');
    expect(container.querySelector('[aria-hidden="true"]')).toHaveClass('bg-(--mark)');
    expect(screen.getByRole('button', { name: 'Beurre doux' })).toHaveAttribute('aria-pressed', 'true');
  });

  it.each<ItemRowMode>(['take', 'pick'])('toggles on click in %s mode', async (mode) => {
    await render('<button ui-item-row name="Beurre doux" [mode]="mode"></button>', {
      imports: [UiItemRow],
      componentProperties: { mode },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Beurre doux' }));

    expect(screen.getByRole('button', { name: 'Beurre doux' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('is a static row on a div: no box, no pressed state, no toggle', async () => {
    const { container } = await render(
      '<div ui-item-row name="Beurre doux" mode="static" [checked]="true" quantity="250 g"></div>',
      { imports: [UiItemRow] },
    );

    const row = container.querySelector('div') as HTMLElement;
    await userEvent.click(row);

    expect(screen.queryByRole('button')).toBeNull();
    expect(row).not.toHaveAttribute('aria-pressed');
    expect(row).not.toHaveAttribute('type');
    expect(row).not.toHaveClass('cursor-pointer', 'active:bg-(--paper-2)');
    expect(row).toHaveClass('flex', 'min-h-(--row)');
    expect(row.querySelector('[aria-hidden="true"]')).toBeNull();
    expect(screen.getByText('Beurre doux')).not.toHaveClass('line-through');
    expect(screen.getByText('250 g')).toBeInTheDocument();
  });

  it('keeps the separator on a static row', async () => {
    const { container } = await render(
      '<div ui-item-row name="Un" mode="static"></div><div ui-item-row name="Deux" mode="static" [separator]="false"></div>',
      { imports: [UiItemRow] },
    );

    const [first, second] = Array.from(container.querySelectorAll('div'));

    expect(first).toHaveClass('border-dashed');
    expect(second).not.toHaveClass('border-dashed');
  });

  it('never binds aria-pressed nor toggles on a div host, whatever the mode', async () => {
    const { container } = await render('<div ui-item-row name="Beurre doux"></div>', { imports: [UiItemRow] });

    const row = container.querySelector('div') as HTMLElement;
    await userEvent.click(row);

    expect(row).not.toHaveAttribute('aria-pressed');
    expect(row.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it('is always static on a div host, even in the default mode', async () => {
    const { container } = await render('<div ui-item-row name="Beurre doux" [checked]="true"></div>', {
      imports: [UiItemRow],
    });

    const row = container.querySelector('div') as HTMLElement;

    expect(row.querySelector('[aria-hidden="true"]')).toBeNull();
    expect(row).not.toHaveClass('cursor-pointer');
  });

  it('keeps a button without aria-pressed nor box on a button host in static mode', async () => {
    await render('<button ui-item-row name="Beurre doux" mode="static"></button>', { imports: [UiItemRow] });

    const row = screen.getByRole('button', { name: 'Beurre doux' });
    await userEvent.click(row);

    expect(row).not.toHaveAttribute('aria-pressed');
    expect(row.querySelector('[aria-hidden="true"]')).toBeNull();
  });
});
