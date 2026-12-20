import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiInput } from './input';

describe('UiInput', () => {
  it('styles the native input and accepts typing', async () => {
    await render('<input ui-input aria-label="Courses" />', { imports: [UiInput] });

    const input = screen.getByRole('textbox', { name: 'Courses' });

    expect(input).toHaveClass('type-item', 'bg-transparent', 'outline-transparent');

    await userEvent.type(input, 'Lait');

    expect(input).toHaveValue('Lait');
  });

  it('turns autocomplete off by default and keeps an explicit one', async () => {
    await render('<input ui-input aria-label="Un" /><input ui-input aria-label="Deux" autocomplete="email" />', {
      imports: [UiInput],
    });

    expect(screen.getByRole('textbox', { name: 'Un' })).toHaveAttribute('autocomplete', 'off');
    expect(screen.getByRole('textbox', { name: 'Deux' })).toHaveAttribute('autocomplete', 'email');
  });

  it('keeps the native disabled behavior', async () => {
    await render('<input ui-input aria-label="Courses" disabled />', { imports: [UiInput] });

    expect(screen.getByRole('textbox', { name: 'Courses' })).toBeDisabled();
  });
});
