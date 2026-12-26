import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { ITEM_ROW_MODES, type ItemRowMode, UiItemRow } from './item-row';

const imports = [UiItemRow];
const host = (container: Element): HTMLElement => container.querySelector('ui-item-row') as HTMLElement;

describe('UiItemRow', () => {
  it('is a plain row with one round button in take mode', async () => {
    const { container } = await render('<ui-item-row name="Beurre doux" />', { imports });

    const round = screen.getByRole('button', { name: 'Prendre Beurre doux' });

    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(round).toHaveAttribute('type', 'button');
    expect(round).toHaveAttribute('aria-pressed', 'false');
    expect(round).toHaveClass('w-[72px]');
    expect(round.firstElementChild).toHaveClass('size-(--avatar-s)', 'shadow-(--outline)');
    expect(round.querySelector('svg')).toBeNull();
    expect(host(container)).toHaveClass('flex', 'items-stretch', 'min-h-(--row)');
  });

  it.each<[ItemRowMode, string]>([
    ['take', 'Prendre Lait'],
    ['pick', 'Ajouter Lait'],
    ['add', 'Mettre Lait sur la liste'],
    ['keep', 'Garder Lait'],
  ])('names the round of %s mode', async (mode, name) => {
    await render('<ui-item-row name="Lait" [mode]="mode" />', { imports, componentProperties: { mode } });

    expect(screen.getByRole('button', { name })).toBeInTheDocument();
  });

  it.each<[ItemRowMode, boolean, boolean, string | null, string | null]>([
    ['take', false, false, null, null],
    ['take', true, true, 'bg-(--mark)', 'line-through'],
    ['pick', false, false, null, 'text-(--muted)'],
    ['pick', true, true, 'bg-(--mark)', null],
    ['add', false, true, 'shadow-(--outline)', null],
    ['add', true, true, 'bg-(--mark)', null],
    ['keep', false, true, 'shadow-(--outline)', 'line-through'],
    ['keep', true, true, 'shadow-(--outline)', null],
  ])('draws %s mode when checked is %s', async (mode, checked, glyph, disc, tone) => {
    await render('<ui-item-row name="Lait" quantity="1 L" [mode]="mode" [checked]="checked" />', {
      imports,
      componentProperties: { mode, checked },
    });

    const round = screen.getByRole('button');

    expect(round.querySelector('svg') !== null).toBe(glyph);
    if (disc) {
      expect(round.firstElementChild).toHaveClass(disc);
    }
    for (const text of ['Lait', '1 L']) {
      if (tone) {
        expect(screen.getByText(text)).toHaveClass(tone);
      } else {
        expect(screen.getByText(text)).not.toHaveClass('line-through', 'text-(--muted)');
      }
    }
  });

  it('has no round in static mode', async () => {
    await render('<ui-item-row name="Pois chiches" mode="static" />', { imports });

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Pois chiches')).not.toHaveClass('line-through');
  });

  it('exports its five modes', () => {
    expect(ITEM_ROW_MODES).toEqual(['take', 'pick', 'add', 'keep', 'static']);
  });

  it('flips the model exactly once per press on the round', async () => {
    const checkedChange = vi.fn();
    await render('<ui-item-row name="Lait" (checkedChange)="checkedChange($event)" />', {
      imports,
      componentProperties: { checkedChange },
    });
    const round = screen.getByRole('button');

    await userEvent.click(round);

    expect(checkedChange.mock.calls).toEqual([[true]]);
    expect(round).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(round);

    expect(checkedChange.mock.calls).toEqual([[true], [false]]);
    expect(round).toHaveAttribute('aria-pressed', 'false');
  });

  it('follows a parent that takes the change back', async () => {
    const changed: boolean[] = [];
    const { fixture, rerender } = await render(
      '<ui-item-row name="Lait" [checked]="checked" (checkedChange)="store($event)" />',
      {
        imports,
        componentProperties: {
          checked: false,
          store: (value: boolean) => changed.push(value),
        },
      },
    );
    await userEvent.click(screen.getByRole('button'));
    await rerender({ componentProperties: { checked: true }, partialUpdate: true });
    await rerender({ componentProperties: { checked: false }, partialUpdate: true });
    await fixture.whenStable();

    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
    expect(changed).toEqual([true]);
  });

  it('does not press when its row is pressed outside the round', async () => {
    const checkedChange = vi.fn();
    await render('<ui-item-row name="Lait" (checkedChange)="checkedChange($event)" />', {
      imports,
      componentProperties: { checkedChange },
    });

    await userEvent.click(screen.getByText('Lait'));

    expect(checkedChange).not.toHaveBeenCalled();
  });

  it('opens from the text, beside the round and never around it', async () => {
    const opened = vi.fn();
    const checkedChange = vi.fn();
    await render(
      '<ui-item-row name="Lait" quantity="1 L" [openable]="true" (opened)="opened()" (checkedChange)="checkedChange()" />',
      { imports, componentProperties: { opened, checkedChange } },
    );
    const [text, round] = screen.getAllByRole('button');

    await userEvent.click(text!);

    expect(text).toHaveTextContent('Lait');
    expect(text).toHaveAttribute('type', 'button');
    expect(text).not.toHaveAttribute('aria-expanded');
    expect(text!.contains(round!)).toBe(false);
    expect(text!.nextElementSibling).toBe(round);
    expect(opened).toHaveBeenCalledTimes(1);
    expect(checkedChange).not.toHaveBeenCalled();
    expect(screen.getByText('1 L')).toHaveClass('underline', 'decoration-dashed');
  });

  it('tells whether the text is unfolded', async () => {
    await render('<ui-item-row name="Lait" [openable]="true" [expanded]="false" />', { imports });

    expect(screen.getByRole('button', { name: 'Lait' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('ends an openable static row with a chevron', async () => {
    const { container } = await render('<ui-item-row name="Lait" mode="static" [openable]="true" />', { imports });

    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(host(container).lastElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(host(container).lastElementChild?.querySelector('svg')).not.toBeNull();
  });

  it('underlines no quantity that is struck through or cannot open', async () => {
    await render(
      '<ui-item-row name="Un" quantity="1 L" [openable]="true" [checked]="true" /><ui-item-row name="Deux" quantity="2 L" />',
      { imports },
    );

    expect(screen.getByText('1 L')).not.toHaveClass('underline');
    expect(screen.getByText('2 L')).not.toHaveClass('underline');
    expect(screen.getByText('2 L')).toHaveClass('text-(--ink)', 'tabular-nums');
  });

  it('disables both buttons', async () => {
    await render('<ui-item-row name="Lait" [openable]="true" [disabled]="true" />', { imports });

    for (const button of screen.getAllByRole('button')) {
      expect(button).toBeDisabled();
    }
  });

  it('takes another name for the round', async () => {
    await render('<ui-item-row name="Lait" actionLabel="Cocher le lait" />', { imports });

    expect(screen.getByRole('button', { name: 'Cocher le lait' })).toBeInTheDocument();
  });

  it('mutes what is around the searched text', async () => {
    const { container } = await render('<ui-item-row name="Beurre doux" [match]="match" mode="static" />', {
      imports,
      componentProperties: { match: [3, 6] },
    });

    const name = container.querySelector('.type-item') as HTMLElement;
    const parts = [...name.querySelectorAll('span')];

    expect(name.textContent).toBe('Beurre doux');
    expect(parts.map((part) => part.textContent)).toEqual(['Beu', 'rre', ' doux']);
    expect(parts[0]).toHaveClass('text-(--muted)');
    expect(parts[1]).not.toHaveClass('text-(--muted)');
    expect(parts[2]).toHaveClass('text-(--muted)');
    expect(name).toHaveClass('wrap-anywhere');
  });

  it('shows the note, over the author and without the avatar', async () => {
    const { container } = await render('<ui-item-row name="Lait" note="Pour le gratin" addedBy="Sam" />', { imports });

    expect(screen.getByText('Pour le gratin')).toBeInTheDocument();
    expect(screen.queryByText('Ajouté par Sam')).toBeNull();
    expect(container.querySelector('[ui-avatar]')).toBeNull();
  });

  it('shows who added the item without a note', async () => {
    const { container } = await render('<ui-item-row name="Lait" addedBy="Sam" aisle="r-frais" />', { imports });

    expect(screen.getByText('Ajouté par Sam')).toBeInTheDocument();
    expect(container.querySelector('[ui-avatar]')).toHaveTextContent('S');
    expect(screen.queryByText('Frais')).toBeNull();
  });

  it('falls back to the aisle dot and name', async () => {
    const { container } = await render('<ui-item-row name="Beurre doux" aisle="r-frais" />', { imports });

    expect(screen.getByText('Frais')).toBeInTheDocument();
    expect(container.querySelector('[style]')).toHaveProperty('style.background', 'var(--r-frais)');
  });

  it('prefers a given aisle name', async () => {
    await render('<ui-item-row name="Beurre doux" aisle="r-frais" aisleName="Crèmerie" />', { imports });

    expect(screen.getByText('Crèmerie')).toBeInTheDocument();
  });

  it('has no second line without quantity, note, author or aisle', async () => {
    const { container } = await render('<ui-item-row name="Beurre doux" mode="static" />', { imports });

    expect(container.querySelector('.type-small')).toBeNull();
  });

  it('has a dashed separator unless turned off', async () => {
    const { container } = await render('<ui-item-row name="Un" /><ui-item-row name="Deux" [separator]="false" />', {
      imports,
    });
    const [first, second] = [...container.querySelectorAll('ui-item-row')];

    expect(first).toHaveClass('border-dashed');
    expect(second).not.toHaveClass('border-dashed');
  });
});
