import { UiInput } from '@joanroucoux/listo-ui/input';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiField } from './field';

describe('UiField', () => {
  it('labels the projected control', async () => {
    await render('<ui-field label="Nom du magasin"><input ui-input /></ui-field>', { imports: [UiField, UiInput] });

    expect(screen.getByRole('textbox', { name: 'Nom du magasin' })).toBeInTheDocument();
  });

  it('keeps an id the control already has', async () => {
    await render('<ui-field label="Nom"><input ui-input id="nom" /></ui-field>', { imports: [UiField, UiInput] });

    expect(screen.getByRole('textbox', { name: 'Nom' })).toHaveAttribute('id', 'nom');
  });

  it('hides the label visually by default and shows it with showLabel', async () => {
    await render(
      '<ui-field label="Chercher"><input ui-input /></ui-field><ui-field label="Magasin" [showLabel]="true"><input ui-input /></ui-field>',
      { imports: [UiField, UiInput] },
    );

    expect(screen.getByText('Chercher')).toHaveClass('sr-only');
    expect(screen.getByText('Magasin')).toHaveClass('type-small', 'text-(--muted)');
    expect(screen.getByRole('textbox', { name: 'Chercher' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Magasin' })).toBeInTheDocument();
  });

  it('draws the leading icon at 20px only when given', async () => {
    const { container } = await render(
      '<ui-field label="Chercher" icon="search"><input ui-input /></ui-field><ui-field label="Nom"><input ui-input /></ui-field>',
      { imports: [UiField, UiInput] },
    );

    const icons = container.querySelectorAll('ui-field:first-child svg');

    expect(icons).toHaveLength(1);
    expect(icons[0]).toHaveAttribute('width', '20');
    expect(container.querySelectorAll('ui-field:last-child svg')).toHaveLength(0);
  });

  it('wraps the control in the card outline, and the error outline when invalid', async () => {
    const { container } = await render(
      '<ui-field label="Un"><input ui-input /></ui-field><ui-field label="Deux" error="Trop court"><input ui-input /></ui-field>',
      { imports: [UiField, UiInput] },
    );

    const wraps = container.querySelectorAll('ui-field > div');

    expect(wraps[0]).toHaveClass('shadow-(--outline)', 'h-(--field)', 'bg-(--card)');
    expect(wraps[1]).toHaveClass('shadow-(--outline-error)');
  });

  it('dims the wrap when the control is disabled', async () => {
    const { container } = await render('<ui-field label="Nom"><input ui-input disabled /></ui-field>', {
      imports: [UiField, UiInput],
    });

    await vi.waitFor(() => expect(container.querySelector('ui-field > div')).toHaveClass('opacity-45'));
  });

  it('focuses the control on a click anywhere on the card', async () => {
    const { container } = await render('<ui-field label="Nom" icon="search"><input ui-input /></ui-field>', {
      imports: [UiField, UiInput],
    });

    await userEvent.click(container.querySelector('ui-field > div ui-icon') as HTMLElement);

    expect(screen.getByRole('textbox', { name: 'Nom' })).toHaveFocus();
  });

  describe('clearable', () => {
    const template = '<ui-field label="Chercher" [clearable]="true"><input ui-input [value]="start" /></ui-field>';

    it('shows the button once the control has text, and clears and refocuses it', async () => {
      await render(template, { imports: [UiField, UiInput], componentProperties: { start: '' } });

      const input = screen.getByRole('textbox', { name: 'Chercher' });

      expect(screen.queryByRole('button', { name: 'Effacer' })).not.toBeInTheDocument();

      await userEvent.type(input, 'curry');
      await userEvent.click(screen.getByRole('button', { name: 'Effacer' }));

      expect(input).toHaveValue('');
      expect(input).toHaveFocus();
      expect(screen.queryByRole('button', { name: 'Effacer' })).not.toBeInTheDocument();
    });

    it('emits an input event when cleared', async () => {
      const typed = vi.fn();
      await render(
        '<ui-field label="Chercher" [clearable]="true"><input ui-input value="curry" (input)="typed($event)" /></ui-field>',
        { imports: [UiField, UiInput], componentProperties: { typed } },
      );

      await userEvent.click(await screen.findByRole('button', { name: 'Effacer' }));

      expect(typed).toHaveBeenCalledTimes(1);
    });

    it('shows the button for a control that starts filled', async () => {
      await render(template, { imports: [UiField, UiInput], componentProperties: { start: 'curry' } });

      expect(await screen.findByRole('button', { name: 'Effacer' })).toBeInTheDocument();
    });

    it('takes a custom label', async () => {
      await render(
        '<ui-field label="Chercher" clearLabel="Vider" [clearable]="true"><input ui-input value="a" /></ui-field>',
        { imports: [UiField, UiInput] },
      );

      expect(await screen.findByRole('button', { name: 'Vider' })).toBeInTheDocument();
    });

    it('is absent without clearable', async () => {
      await render('<ui-field label="Chercher"><input ui-input value="curry" /></ui-field>', {
        imports: [UiField, UiInput],
      });

      expect(screen.queryByRole('button', { name: 'Effacer' })).not.toBeInTheDocument();
    });

    it('is absent while the control is disabled', async () => {
      await render(
        '<ui-field label="Chercher" [clearable]="true"><input ui-input value="curry" disabled /></ui-field>',
        { imports: [UiField, UiInput] },
      );

      expect(screen.queryByRole('button', { name: 'Effacer' })).not.toBeInTheDocument();
    });
  });

  it('describes the control with the hint', async () => {
    await render('<ui-field label="Nom" hint="Visible de toute la maison"><input ui-input /></ui-field>', {
      imports: [UiField, UiInput],
    });

    expect(screen.getByRole('textbox', { name: 'Nom' })).toHaveAccessibleDescription('Visible de toute la maison');
  });

  it('shows an explicit error and marks the control invalid', async () => {
    await render('<ui-field label="Nom" error="Donne un nom"><input ui-input /></ui-field>', {
      imports: [UiField, UiInput],
    });

    const input = screen.getByRole('textbox', { name: 'Nom' });

    expect(screen.getByText('Donne un nom', { selector: 'p' })).toBeInTheDocument();
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Donne un nom');
  });

  it('clears the invalid state once the error is gone', async () => {
    const { rerender, fixture } = await render('<ui-field label="Nom" [error]="error"><input ui-input /></ui-field>', {
      imports: [UiField, UiInput],
      componentProperties: { error: 'Donne un nom' },
    });

    await rerender({ componentProperties: { error: undefined } });
    await fixture.whenStable();

    expect(screen.getByRole('textbox', { name: 'Nom' })).toBeValid();
    expect(screen.queryByText('Donne un nom', { selector: 'p' })).not.toBeInTheDocument();
  });

  it('shows the first message of the control errors once touched', async () => {
    await render('<ui-field label="Nom"><input ui-input [errors]="errors" [touched]="touched" /></ui-field>', {
      imports: [UiField, UiInput],
      componentProperties: { errors: [{}, { message: 'Nom trop court' }], touched: true },
    });

    expect(screen.getByText('Nom trop court', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Nom' })).toBeInvalid();
  });

  it('stays quiet while the control is untouched', async () => {
    await render('<ui-field label="Nom"><input ui-input [errors]="errors" [touched]="touched" /></ui-field>', {
      imports: [UiField, UiInput],
      componentProperties: { errors: [{ message: 'Nom trop court' }], touched: false },
    });

    expect(screen.queryByText('Nom trop court', { selector: 'p' })).not.toBeInTheDocument();
  });

  it('prefers the explicit error over the control errors', async () => {
    await render(
      '<ui-field label="Nom" error="Déjà pris"><input ui-input [errors]="errors" [touched]="true" /></ui-field>',
      { imports: [UiField, UiInput], componentProperties: { errors: [{ message: 'Nom trop court' }] } },
    );

    expect(screen.getByText('Déjà pris', { selector: 'p' })).toBeInTheDocument();
  });

  it('keeps the aria-describedby the control already has', async () => {
    await render(
      '<ui-field label="Code"><input ui-input aria-describedby="code-help" /></ui-field><p id="code-help">Envoyé par email</p>',
      { imports: [UiField, UiInput] },
    );

    expect(screen.getByRole('textbox', { name: 'Code' })).toHaveAccessibleDescription('Envoyé par email');
  });

  it('merges the aria-describedby of the control with the hint and the error', async () => {
    await render(
      '<ui-field label="Code" hint="Six chiffres" error="Code faux"><input ui-input aria-describedby="code-help" /></ui-field><p id="code-help">Envoyé par email</p>',
      { imports: [UiField, UiInput] },
    );

    expect(screen.getByRole('textbox', { name: 'Code' })).toHaveAccessibleDescription(
      'Envoyé par email Six chiffres Code faux',
    );
  });

  it('gives the control its own description back once the hint and the error are gone', async () => {
    const { rerender, fixture } = await render(
      '<ui-field label="Code" [hint]="hint" [error]="error"><input ui-input aria-describedby="code-help" /></ui-field><p id="code-help">Envoyé par email</p>',
      { imports: [UiField, UiInput], componentProperties: { hint: 'Six chiffres', error: 'Code faux' } },
    );

    await rerender({ componentProperties: { hint: undefined, error: undefined } });
    await fixture.whenStable();

    expect(screen.getByRole('textbox', { name: 'Code' })).toHaveAccessibleDescription('Envoyé par email');
  });

  it('removes the description once the hint is gone from a control that had none', async () => {
    const { rerender, fixture } = await render('<ui-field label="Code" [hint]="hint"><input ui-input /></ui-field>', {
      imports: [UiField, UiInput],
      componentProperties: { hint: 'Six chiffres' },
    });

    await rerender({ componentProperties: { hint: undefined } });
    await fixture.whenStable();

    expect(screen.getByRole('textbox', { name: 'Code' })).not.toHaveAttribute('aria-describedby');
  });

  it('shows a visible required marker for a required control', async () => {
    await render('<ui-field label="Nom" [showLabel]="true"><input ui-input required /></ui-field>', {
      imports: [UiField, UiInput],
    });

    expect(screen.getByText('(requis)')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('textbox', { name: 'Nom' })).toBeRequired();
  });

  it('shows no marker for an optional control', async () => {
    await render('<ui-field label="Nom"><input ui-input /></ui-field>', { imports: [UiField, UiInput] });

    expect(screen.queryByText('(requis)')).not.toBeInTheDocument();
  });

  it('uses a custom required text', async () => {
    await render('<ui-field label="Nom" requiredText="*"><input ui-input required /></ui-field>', {
      imports: [UiField, UiInput],
    });

    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
  });

  it('follows the required attribute when the app changes it', async () => {
    const { rerender, fixture } = await render(
      '<ui-field label="Nom"><input ui-input [required]="required" /></ui-field>',
      { imports: [UiField, UiInput], componentProperties: { required: false } },
    );

    await rerender({ componentProperties: { required: true } });
    await fixture.whenStable();
    await vi.waitFor(() => expect(screen.getByText('(requis)')).toBeInTheDocument());

    await rerender({ componentProperties: { required: false } });
    await fixture.whenStable();
    await vi.waitFor(() => expect(screen.queryByText('(requis)')).not.toBeInTheDocument());
  });

  it('stops listening to the control once destroyed', async () => {
    const { fixture } = await render('<ui-field label="Nom"><input ui-input /></ui-field>', {
      imports: [UiField, UiInput],
    });

    expect(() => fixture.destroy()).not.toThrow();
  });

  it('renders without a control', async () => {
    await render('<ui-field label="Vide" />', { imports: [UiField] });

    expect(screen.getByText('Vide')).toBeInTheDocument();
  });
});
