import { fireEvent, render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { type SegmentedOption, UiSegmented } from './segmented';

const THEMES: SegmentedOption[] = [
  { value: 'clair', label: 'Clair' },
  { value: 'sombre', label: 'Sombre' },
  { value: 'auto', label: 'Auto' },
];

const WITH_DISABLED: SegmentedOption[] = [
  { value: 1, label: '1' },
  { value: 2, label: '2', disabled: true },
  { value: 3, label: '3' },
];

describe('UiSegmented', () => {
  it('is a labelled radio group selecting the first option', async () => {
    await render('<ui-segmented label="Apparence" [options]="options" />', {
      imports: [UiSegmented],
      componentProperties: { options: THEMES },
    });

    expect(screen.getByRole('radiogroup', { name: 'Apparence' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Clair' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Sombre' })).not.toBeChecked();
  });

  it('is named by a visible label through labelledBy', async () => {
    await render('<p id="repas">Repas</p><ui-segmented labelledBy="repas" [options]="options" />', {
      imports: [UiSegmented],
      componentProperties: { options: THEMES },
    });

    const group = screen.getByRole('radiogroup', { name: 'Repas' });

    expect(group).not.toHaveAttribute('aria-label');
  });

  it('has no name without label and labelledBy', async () => {
    await render('<ui-segmented [options]="options" />', {
      imports: [UiSegmented],
      componentProperties: { options: THEMES },
    });

    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-labelledby');
  });

  it('renders an empty group without options', async () => {
    await render('<ui-segmented label="Vide" [options]="[]" />', { imports: [UiSegmented] });

    expect(screen.queryAllByRole('radio')).toHaveLength(0);
  });

  it('picks on click and writes the value back', async () => {
    const changed = vi.fn();
    await render('<ui-segmented label="Apparence" [options]="options" (valueChange)="changed($event)" />', {
      imports: [UiSegmented],
      componentProperties: { options: THEMES, changed },
    });

    await userEvent.click(screen.getByRole('radio', { name: 'Sombre' }));

    expect(screen.getByRole('radio', { name: 'Sombre' })).toBeChecked();
    expect(changed).toHaveBeenCalledWith('sombre');
  });

  it('starts from the value model', async () => {
    await render('<ui-segmented label="Apparence" [options]="options" value="auto" />', {
      imports: [UiSegmented],
      componentProperties: { options: THEMES },
    });

    expect(screen.getByRole('radio', { name: 'Auto' })).toBeChecked();
  });

  it('makes only the checked option a tab stop', async () => {
    await render('<ui-segmented label="Apparence" [options]="options" value="sombre" />', {
      imports: [UiSegmented],
      componentProperties: { options: THEMES },
    });

    expect(screen.getByRole('radio', { name: 'Sombre' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('radio', { name: 'Clair' })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('radio', { name: 'Auto' })).toHaveAttribute('tabindex', '-1');
  });

  it('falls back to the first enabled option as tab stop when the value is disabled', async () => {
    await render('<ui-segmented label="Repas" [options]="options" [value]="2" />', {
      imports: [UiSegmented],
      componentProperties: { options: WITH_DISABLED },
    });

    expect(screen.getByRole('radio', { name: '1' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('radio', { name: '2' })).toBeDisabled();
  });

  it('moves, selects and focuses with the arrow keys, wrapping around', async () => {
    await render('<ui-segmented label="Apparence" [options]="options" />', {
      imports: [UiSegmented],
      componentProperties: { options: THEMES },
    });

    screen.getByRole('radio', { name: 'Clair' }).focus();

    await userEvent.keyboard('{ArrowRight}');

    expect(screen.getByRole('radio', { name: 'Sombre' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Sombre' })).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}{ArrowDown}');

    expect(screen.getByRole('radio', { name: 'Clair' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Clair' })).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');

    expect(screen.getByRole('radio', { name: 'Auto' })).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');

    expect(screen.getByRole('radio', { name: 'Sombre' })).toHaveFocus();
  });

  it('skips disabled options with the arrow keys', async () => {
    await render('<ui-segmented label="Repas" layout="pills" [options]="options" />', {
      imports: [UiSegmented],
      componentProperties: { options: WITH_DISABLED },
    });

    screen.getByRole('radio', { name: '1' }).focus();

    await userEvent.keyboard('{ArrowRight}');

    expect(screen.getByRole('radio', { name: '3' })).toBeChecked();
  });

  it('ignores other keys', async () => {
    await render('<ui-segmented label="Apparence" [options]="options" />', {
      imports: [UiSegmented],
      componentProperties: { options: THEMES },
    });

    screen.getByRole('radio', { name: 'Clair' }).focus();

    await userEvent.keyboard('a');

    expect(screen.getByRole('radio', { name: 'Clair' })).toBeChecked();
  });

  it('ignores arrows when every option is disabled', async () => {
    await render('<ui-segmented label="Repas" [options]="options" />', {
      imports: [UiSegmented],
      componentProperties: {
        options: [
          { value: 1, label: '1', disabled: true },
          { value: 2, label: '2', disabled: true },
        ],
      },
    });

    fireEvent.keyDown(screen.getByRole('radio', { name: '1' }), { key: 'ArrowRight' });

    expect(screen.getByRole('radio', { name: '1' })).toBeDisabled();
    expect(screen.getByRole('radio', { name: '1' })).toHaveAttribute('aria-checked', 'true');
  });

  it('keys the track layout as joined columns and the pills layout as separate pills', async () => {
    await render(
      '<ui-segmented label="Track" [options]="options" /><ui-segmented label="Pills" layout="pills" [options]="options" />',
      { imports: [UiSegmented], componentProperties: { options: THEMES } },
    );

    expect(screen.getByRole('radiogroup', { name: 'Track' })).toHaveClass('grid', 'shadow-(--outline)');
    expect(screen.getByRole('radiogroup', { name: 'Pills' })).toHaveClass('flex', 'flex-wrap');
    expect(screen.getAllByRole('radio', { name: 'Sombre' })[0]).toHaveClass('px-(--space-3)', 'bg-transparent');
    expect(screen.getAllByRole('radio', { name: 'Sombre' })[1]).toHaveClass('min-w-[56px]', 'shadow-(--outline)');
    expect(screen.getAllByRole('radio', { name: 'Clair' })[0]).toHaveClass('bg-(--ink)', 'text-(--paper)');
  });
});
