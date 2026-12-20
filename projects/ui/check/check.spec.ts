import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { type CheckTone, UiCheck } from './check';

describe('UiCheck', () => {
  it('is an unchecked checkbox named by its label', async () => {
    await render('<button ui-check label="Cocher Frais"></button>', { imports: [UiCheck] });

    const check = screen.getByRole('checkbox', { name: 'Cocher Frais' });

    expect(check).not.toBeChecked();
    expect(check).toHaveAttribute('type', 'button');
  });

  it('has no accessible name without a label', async () => {
    await render('<button ui-check></button>', { imports: [UiCheck] });

    expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-label');
  });

  it('keeps an explicit type', async () => {
    await render('<button ui-check type="submit" label="Cocher Frais"></button>', { imports: [UiCheck] });

    expect(screen.getByRole('checkbox')).toHaveAttribute('type', 'submit');
  });

  it('toggles on click and emits the new value', async () => {
    const change = vi.fn();
    const { container } = await render(
      '<button ui-check label="Cocher Frais" (checkedChange)="change($event)"></button>',
      {
        imports: [UiCheck],
        componentProperties: { change },
      },
    );

    await userEvent.click(screen.getByRole('checkbox'));

    expect(screen.getByRole('checkbox')).toBeChecked();
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(change).toHaveBeenLastCalledWith(true);

    await userEvent.click(screen.getByRole('checkbox'));

    expect(screen.getByRole('checkbox')).not.toBeChecked();
    expect(container.querySelector('svg')).toBeNull();
    expect(change).toHaveBeenLastCalledWith(false);
  });

  it('starts checked when the model says so', async () => {
    await render('<button ui-check label="Cocher Frais" [checked]="true"></button>', { imports: [UiCheck] });

    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('does not toggle when disabled', async () => {
    await render('<button ui-check label="Cocher Frais" disabled></button>', { imports: [UiCheck] });

    await userEvent.click(screen.getByRole('checkbox'));

    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('draws the outline when off and the mark fill when on', async () => {
    const { container } = await render('<button ui-check label="Cocher Frais"></button>', { imports: [UiCheck] });

    const box = (): Element => container.querySelector('[aria-hidden="true"]') as Element;

    expect(box()).toHaveClass('shadow-(--outline)', 'size-(--avatar-s)');

    await userEvent.click(screen.getByRole('checkbox'));

    expect(box()).toHaveClass('bg-(--mark)', 'text-(--mark-ink)');
    expect(box()).not.toHaveClass('shadow-(--outline)');
  });

  it.each<[CheckTone, string]>([
    ['mark', 'bg-(--mark)'],
    ['ink', 'bg-(--r-ink)'],
  ])('fills the %s tone when checked', async (tone, expectedClass) => {
    const { container } = await render('<button ui-check label="Cocher" [checked]="true" [tone]="tone"></button>', {
      imports: [UiCheck],
      componentProperties: { tone },
    });

    expect(container.querySelector('[aria-hidden="true"]')).toHaveClass(expectedClass);
  });

  it('keeps a 44px touch target around the box', async () => {
    await render('<button ui-check label="Cocher"></button>', { imports: [UiCheck] });

    expect(screen.getByRole('checkbox')).toHaveClass('size-(--control)', 'cursor-pointer');
  });

  it('renders only the hidden box when decorative', async () => {
    const { container } = await render('<span ui-check [decorative]="true" [checked]="true"></span>', {
      imports: [UiCheck],
    });

    const box = container.firstElementChild as HTMLElement;

    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(box).toHaveAttribute('aria-hidden', 'true');
    expect(box).not.toHaveAttribute('role');
    expect(box).toHaveClass('bg-(--mark)', 'size-(--avatar-s)');
    expect(box.querySelector('svg')).toBeInTheDocument();
  });

  it('shows an empty decorative box when unchecked and never toggles', async () => {
    const { container } = await render('<span ui-check [decorative]="true"></span>', { imports: [UiCheck] });

    const box = container.firstElementChild as HTMLElement;

    await userEvent.click(box);

    expect(box).toHaveClass('shadow-(--outline)');
    expect(box.querySelector('svg')).toBeNull();
  });
});
