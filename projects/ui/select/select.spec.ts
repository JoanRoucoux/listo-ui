import { signal } from '@angular/core';

import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { type SelectOption, UiSelect } from './select';

const OPTIONS: SelectOption[] = [
  { value: 'r-fl', label: 'Fruits et légumes' },
  { value: 'r-frais', label: 'Frais' },
  { value: 'r-epi', label: 'Épicerie' },
];

const TEMPLATE = '<ui-select label="Rayon" [options]="options" [(value)]="value" />';

const select = (): HTMLSelectElement => screen.getByRole<HTMLSelectElement>('combobox', { name: 'Rayon' });

describe('UiSelect', () => {
  it('is a labelled native select showing its value', async () => {
    await render(TEMPLATE, { imports: [UiSelect], componentProperties: { options: OPTIONS, value: 'r-frais' } });

    expect(select().localName).toBe('select');
    expect(select()).toHaveValue('r-frais');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Fruits et légumes',
      'Frais',
      'Épicerie',
    ]);
  });

  it('writes the choice into its value', async () => {
    const { fixture } = await render(TEMPLATE, {
      imports: [UiSelect],
      componentProperties: { options: OPTIONS, value: 'r-fl' },
    });

    await userEvent.selectOptions(select(), 'r-epi');

    expect(fixture.componentInstance).toMatchObject({ value: 'r-epi' });
  });

  it('keeps the right option when the options arrive or change after the value', async () => {
    const options = signal<SelectOption[]>([]);
    const { fixture } = await render('<ui-select label="Rayon" [options]="options()" value="r-epi" />', {
      imports: [UiSelect],
      componentProperties: { options },
    });
    const offer = async (next: SelectOption[]): Promise<void> => {
      options.set(next);
      await fixture.whenStable();
    };

    await offer(OPTIONS);
    expect(select()).toHaveValue('r-epi');
    await offer([...OPTIONS].reverse());
    expect(select()).toHaveValue('r-epi');
    await offer(OPTIONS.slice(0, 2));
    await offer(OPTIONS);
    expect(select()).toHaveValue('r-epi');
  });

  it('follows a value written from outside', async () => {
    const value = signal('r-fl');
    const { fixture } = await render('<ui-select label="Rayon" [options]="options" [value]="value()" />', {
      imports: [UiSelect],
      componentProperties: { options: OPTIONS, value },
    });

    value.set('r-frais');
    await fixture.whenStable();

    expect(select()).toHaveValue('r-frais');
  });

  it('draws the dot of its aisle before the value', async () => {
    const { container } = await render(
      '<ui-select label="Rayon" tone="r-frais" [options]="options" value="r-frais" />',
      { imports: [UiSelect], componentProperties: { options: OPTIONS } },
    );

    const dot = container.querySelector('.size-\\(--dot\\)') as HTMLElement;

    expect(dot.getAttribute('style')).toContain('var(--r-frais)');
    expect(select()).toHaveClass('pl-[calc(var(--space-4)+var(--dot)+var(--space-3))]');
  });

  it('has no dot without a tone', async () => {
    const { container } = await render(TEMPLATE, {
      imports: [UiSelect],
      componentProperties: { options: OPTIONS, value: 'r-fl' },
    });

    expect(container.querySelector('.size-\\(--dot\\)')).toBeNull();
    expect(select()).toHaveClass('pl-(--space-4)', 'outline-transparent');
    expect(select()).not.toHaveClass('outline-none');
  });

  it('is dimmed and off when disabled', async () => {
    const { container } = await render(
      '<ui-select label="Rayon" [disabled]="true" [options]="options" value="r-fl" />',
      { imports: [UiSelect], componentProperties: { options: OPTIONS } },
    );

    expect(select()).toBeDisabled();
    expect(container.querySelector('ui-select')).toHaveClass('opacity-45');
  });

  it('gives each select its own id', async () => {
    await render(
      '<ui-select label="Rayon" [options]="options" value="r-fl" /><ui-select label="Magasin" [options]="options" value="r-fl" />',
      { imports: [UiSelect], componentProperties: { options: OPTIONS } },
    );

    expect(select().id).not.toBe(screen.getByRole('combobox', { name: 'Magasin' }).id);
  });
});
