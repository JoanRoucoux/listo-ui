import { render, screen } from '@testing-library/angular';

import { AISLES, AISLE_KEYS, type Aisle, UiAisleTag } from './aisle-tag';

describe('UiAisleTag', () => {
  it.each<Aisle>(AISLE_KEYS)('names the %s aisle in full by default', async (aisle) => {
    await render('<ui-aisle-tag [aisle]="aisle" />', { imports: [UiAisleTag], componentProperties: { aisle } });

    expect(screen.getByText(AISLES[aisle])).toBeInTheDocument();
  });

  it('prefers an explicit aisle name', async () => {
    await render('<ui-aisle-tag aisle="r-frais" aisleName="Crèmerie" />', { imports: [UiAisleTag] });

    expect(screen.getByText('Crèmerie')).toBeInTheDocument();
    expect(screen.queryByText('Frais')).not.toBeInTheDocument();
  });

  it('draws a dot filled with the aisle colour by default', async () => {
    const { container } = await render('<ui-aisle-tag aisle="r-frais" />', { imports: [UiAisleTag] });

    const marker = container.querySelector('[aria-hidden="true"]') as HTMLElement;

    expect(marker).toHaveClass('size-(--dot)');
    expect(marker.style.background).toBe('var(--r-frais)');
    expect(marker.textContent).toBe('');
  });

  it('never shows a number on a dot', async () => {
    const { container } = await render('<ui-aisle-tag aisle="r-frais" [position]="3" />', {
      imports: [UiAisleTag],
    });

    expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe('');
    expect(screen.queryByText(/Position/)).not.toBeInTheDocument();
  });

  it('draws a disc filled with the aisle colour', async () => {
    const { container } = await render('<ui-aisle-tag variant="disc" aisle="r-fl" />', { imports: [UiAisleTag] });

    const marker = container.querySelector('[aria-hidden="true"]') as HTMLElement;

    expect(marker).toHaveClass('size-(--disc)');
    expect(marker.style.background).toBe('var(--r-fl)');
    expect(screen.queryByText(/Position/)).not.toBeInTheDocument();
  });

  it('numbers a disc with the aisle colour on the digit and announces the position', async () => {
    const { container } = await render('<ui-aisle-tag variant="disc" aisle="r-epi" [position]="3" />', {
      imports: [UiAisleTag],
    });

    const marker = container.querySelector('[aria-hidden="true"]') as HTMLElement;

    expect(marker).toHaveClass('size-(--avatar-s)', 'bg-(--r-ink)', 'type-aisle-s');
    expect(marker).toHaveTextContent('3');
    expect(marker.style.color).toBe('var(--r-epi)');
    expect(marker.style.background).toBe('');
    expect(screen.getByText('Position 3,')).toHaveClass('sr-only');
  });

  it('fills a plate with the aisle colour and no marker', async () => {
    const { container } = await render('<ui-aisle-tag variant="plate" aisle="r-surg" />', {
      imports: [UiAisleTag],
    });

    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
    expect(container.firstElementChild).toHaveClass('text-(--r-ink)', 'rounded-(--radius-pill)');
    expect((container.firstElementChild as HTMLElement).style.background).toBe('var(--r-surg)');
  });
});
