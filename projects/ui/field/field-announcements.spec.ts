import { UiInput } from '@joanroucoux/listo-ui/input';
import { render, screen } from '@testing-library/angular';

import { UiField } from './field';

describe('UiField announcements', () => {
  type Props = { error?: string; errors: { message?: string }[]; touched: boolean };
  const template =
    '<ui-field label="Nom" [error]="error"><input ui-input [errors]="errors" [touched]="touched" /></ui-field>';
  const live = (container: Element): HTMLElement => container.querySelector<HTMLElement>('[aria-live="polite"]')!;

  it('does not give the error paragraph an alert role', async () => {
    await render<Props>(template, {
      imports: [UiField, UiInput],
      componentProperties: { error: 'Donne un nom', errors: [], touched: false },
    });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('announces an explicit error', async () => {
    const { container, rerender, fixture } = await render<Props>(template, {
      imports: [UiField, UiInput],
      componentProperties: { error: undefined, errors: [], touched: false },
    });

    expect(live(container).textContent?.trim()).toBe('');

    await rerender({ componentProperties: { error: 'Déjà pris', errors: [], touched: false } });
    await fixture.whenStable();

    expect(live(container)).toHaveTextContent('Déjà pris');
  });

  it('announces a changed explicit error', async () => {
    const { container, rerender, fixture } = await render<Props>(template, {
      imports: [UiField, UiInput],
      componentProperties: { error: 'Déjà pris', errors: [], touched: false },
    });

    await rerender({ componentProperties: { error: 'Trop court', errors: [], touched: false } });
    await fixture.whenStable();

    expect(live(container)).toHaveTextContent('Trop court');
  });

  it('announces a control error when the control turns touched', async () => {
    const { container, rerender, fixture } = await render<Props>(template, {
      imports: [UiField, UiInput],
      componentProperties: { error: undefined, errors: [{ message: 'Nom trop court' }], touched: false },
    });

    expect(live(container).textContent?.trim()).toBe('');

    await rerender({
      componentProperties: { error: undefined, errors: [{ message: 'Nom trop court' }], touched: true },
    });
    await fixture.whenStable();

    expect(live(container)).toHaveTextContent('Nom trop court');
  });

  it('announces nothing when the control turns touched without a message', async () => {
    const { container, rerender, fixture } = await render<Props>(template, {
      imports: [UiField, UiInput],
      componentProperties: { error: undefined, errors: [], touched: false },
    });

    await rerender({ componentProperties: { error: undefined, errors: [], touched: true } });
    await fixture.whenStable();

    expect(live(container).textContent?.trim()).toBe('');
  });

  it('announces nothing while typing toggles the message on a touched control', async () => {
    const { container, rerender, fixture } = await render<Props>(template, {
      imports: [UiField, UiInput],
      componentProperties: { error: undefined, errors: [], touched: true },
    });

    await rerender({
      componentProperties: { error: undefined, errors: [{ message: 'Nom trop court' }], touched: true },
    });
    await fixture.whenStable();

    expect(screen.getByText('Nom trop court', { selector: 'p' })).toBeInTheDocument();
    expect(live(container).textContent?.trim()).toBe('');

    await rerender({ componentProperties: { error: undefined, errors: [], touched: true } });
    await fixture.whenStable();
    await rerender({ componentProperties: { error: undefined, errors: [{ message: 'Trop court' }], touched: true } });
    await fixture.whenStable();

    expect(live(container).textContent?.trim()).toBe('');
  });

  it('does not announce a control error that changes while the control stays touched', async () => {
    const { container, rerender, fixture } = await render<Props>(template, {
      imports: [UiField, UiInput],
      componentProperties: { error: undefined, errors: [{ message: 'Nom trop court' }], touched: false },
    });

    await rerender({
      componentProperties: { error: undefined, errors: [{ message: 'Nom trop court' }], touched: true },
    });
    await fixture.whenStable();
    await rerender({ componentProperties: { error: undefined, errors: [{ message: 'Trop court' }], touched: true } });
    await fixture.whenStable();

    expect(live(container).textContent?.trim()).toBe('');
    expect(screen.getByRole('textbox', { name: 'Nom' })).toHaveAccessibleDescription('Trop court');
  });

  it('keeps an announced explicit error when the control turns touched', async () => {
    const { container, rerender, fixture } = await render<Props>(template, {
      imports: [UiField, UiInput],
      componentProperties: { error: 'Déjà pris', errors: [], touched: false },
    });

    await rerender({ componentProperties: { error: 'Déjà pris', errors: [], touched: true } });
    await fixture.whenStable();

    expect(live(container)).toHaveTextContent('Déjà pris');
  });

  it('clears the announcement when the message disappears', async () => {
    const { container, rerender, fixture } = await render<Props>(template, {
      imports: [UiField, UiInput],
      componentProperties: { error: 'Déjà pris', errors: [], touched: false },
    });

    await rerender({ componentProperties: { error: undefined, errors: [], touched: false } });
    await fixture.whenStable();

    expect(live(container).textContent?.trim()).toBe('');
  });
});
