import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiSticker } from './sticker';

describe('UiSticker', () => {
  it('is a button that puts the item back, named after its content', async () => {
    await render('<button ui-sticker aisle="r-frais" name="Beurre doux"></button>', { imports: [UiSticker] });

    const sticker = screen.getByRole('button', { name: /^Remettre\s*Beurre doux\s*sur la liste$/ });

    expect(sticker).toHaveAttribute('type', 'button');
    expect(sticker).not.toHaveAttribute('aria-pressed');
    expect(sticker).toHaveProperty('style.background', 'var(--r-frais)');
    expect(sticker).toHaveClass('press', 'shadow-(--lift)');
  });

  it('keeps an explicit type', async () => {
    await render('<button ui-sticker type="submit" aisle="r-frais" name="Beurre doux"></button>', {
      imports: [UiSticker],
    });

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('emits toggled on click', async () => {
    const toggled = vi.fn();
    await render('<button ui-sticker aisle="r-frais" name="Beurre doux" (toggled)="toggled()"></button>', {
      imports: [UiSticker],
      componentProperties: { toggled },
    });

    await userEvent.click(screen.getByRole('button'));

    expect(toggled).toHaveBeenCalledTimes(1);
  });

  it('shows the name and the quantity', async () => {
    await render('<button ui-sticker aisle="r-fl" name="Pommes de terre" quantity="1,2 kg"></button>', {
      imports: [UiSticker],
    });

    expect(screen.getByText('Pommes de terre')).toBeInTheDocument();
    expect(screen.getByText('1,2 kg')).toBeInTheDocument();
  });

  it('draws the check disc in the aisle colour', async () => {
    const { container } = await render('<button ui-sticker aisle="r-fl" name="Pommes"></button>', {
      imports: [UiSticker],
    });

    expect(container.querySelector('svg')?.parentElement?.parentElement).toHaveProperty('style.color', 'var(--r-fl)');
  });

  it('names who took it', async () => {
    await render('<button ui-sticker aisle="r-frais" name="Beurre" takenBy="Sam"></button>', { imports: [UiSticker] });

    expect(screen.getByRole('img', { name: 'Pris par Sam' })).toHaveClass('bg-(--paper-2)');
  });

  it('gives the taker the given tone', async () => {
    await render('<button ui-sticker aisle="r-frais" name="Beurre" takenBy="Alex" takenByTone="self"></button>', {
      imports: [UiSticker],
    });

    expect(screen.getByRole('img', { name: 'Pris par Alex' })).toHaveClass('bg-(--ink)');
  });

  it('plays slap only when fresh', async () => {
    await render(
      '<button ui-sticker aisle="r-frais" name="Un"></button><button ui-sticker aisle="r-frais" name="Deux" [fresh]="true"></button>',
      { imports: [UiSticker] },
    );

    expect(screen.getByRole('button', { name: /^Remettre\s*Un\s*sur la liste$/ })).not.toHaveClass('slap');
    expect(screen.getByRole('button', { name: /^Remettre\s*Deux\s*sur la liste$/ })).toHaveClass('slap');
  });
});
