import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiStepper } from './stepper';

describe('UiStepper', () => {
  it('is a labelled group with the default button names', async () => {
    await render('<ui-stepper label="Portions" />', { imports: [UiStepper] });

    expect(screen.getByRole('group', { name: 'Portions' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Moins' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Plus' })).toBeInTheDocument();
  });

  it('starts at min when no value is given', async () => {
    await render('<ui-stepper label="Portions" [min]="1" />', { imports: [UiStepper] });

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Moins' })).toBeDisabled();
  });

  it('steps up and down and writes the value back', async () => {
    const changed = vi.fn();
    await render('<ui-stepper label="Portions" [value]="4" (valueChange)="changed($event)" />', {
      imports: [UiStepper],
      componentProperties: { changed },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Plus' }));

    expect(screen.getByText('5')).toBeInTheDocument();
    expect(changed).toHaveBeenLastCalledWith(5);

    await userEvent.click(screen.getByRole('button', { name: 'Moins' }));
    await userEvent.click(screen.getByRole('button', { name: 'Moins' }));

    expect(screen.getByText('3')).toBeInTheDocument();
    expect(changed).toHaveBeenLastCalledWith(3);
  });

  it('disables minus at min and plus at max', async () => {
    await render('<ui-stepper label="Portions" [value]="2" [min]="2" [max]="3" />', { imports: [UiStepper] });

    expect(screen.getByRole('button', { name: 'Moins' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Plus' })).toBeEnabled();

    await userEvent.click(screen.getByRole('button', { name: 'Plus' }));

    expect(screen.getByRole('button', { name: 'Plus' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Moins' })).toBeEnabled();
  });

  it('never disables plus without a max', async () => {
    await render('<ui-stepper label="Portions" [value]="1000" />', { imports: [UiStepper] });

    expect(screen.getByRole('button', { name: 'Plus' })).toBeEnabled();
  });

  it('honours the step and shows decimals with a comma', async () => {
    await render('<ui-stepper label="Poids" [value]="0.5" [step]="0.25" unit="kg" />', { imports: [UiStepper] });

    await userEvent.click(screen.getByRole('button', { name: 'Plus' }));

    expect(screen.getByText('0,75')).toBeInTheDocument();
    expect(screen.getByText('kg')).toHaveClass('type-small');
  });

  it('shows the formatted figure inside the live region', async () => {
    const format = (value: number): string => value + ' pers.';
    const { container } = await render('<ui-stepper label="Portions" [value]="4" [format]="format" />', {
      imports: [UiStepper],
      componentProperties: { format },
    });

    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent('4 pers.');

    await userEvent.click(screen.getByRole('button', { name: 'Plus' }));

    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent('5 pers.');
  });

  it('takes custom button labels and a unit', async () => {
    await render(
      '<ui-stepper label="Portions" unit="portions" decrementLabel="Une portion de moins" incrementLabel="Une portion de plus" />',
      { imports: [UiStepper] },
    );

    expect(screen.getByRole('button', { name: 'Une portion de moins' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Une portion de plus' })).toBeInTheDocument();
    expect(screen.getByText('portions')).toBeInTheDocument();
  });

  it('shows that the next step removes', async () => {
    const paths = (): string => document.querySelector('ui-icon')!.innerHTML;
    const { rerender } = await render('<ui-stepper label="Bananes" [decrementIcon]="icon" />', {
      imports: [UiStepper],
      componentProperties: { icon: 'minus' },
    });
    const minus = paths();

    await rerender({ componentProperties: { icon: 'trash' } });

    expect(paths()).not.toBe(minus);
  });

  it('shows no unit by default and an inline layout', async () => {
    await render('<ui-stepper label="Portions" />', { imports: [UiStepper] });

    expect(screen.queryByText('portions')).not.toBeInTheDocument();
    expect(screen.getByRole('group')).toHaveClass('inline-flex');
  });

  it('fills the width in block layout', async () => {
    await render('<ui-stepper label="Poids" [block]="true" />', { imports: [UiStepper] });

    expect(screen.getByRole('group')).toHaveClass('flex', 'w-full');
  });
});
