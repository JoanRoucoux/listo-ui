import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { UiWeekStrip, type WeekStripDay } from './week-strip';

const DAYS: WeekStripDay[] = [
  { id: 'mon', letter: 'L', date: 21, label: 'Lundi 21 décembre, 2 repas prévus', meals: 2, past: true },
  { id: 'tue', letter: 'M', date: 22, label: 'Mardi 22 décembre, 1 repas prévu', meals: 1, today: true },
  { id: 'wed', letter: 'M', date: 23, label: 'Mercredi 23 décembre' },
];

const imports = [UiWeekStrip];
const dots = (button: HTMLElement): Element[] => [...button.querySelectorAll('.size-\\[6px\\]')];

describe('UiWeekStrip', () => {
  it('is a named list of one button per day, named by its label', async () => {
    await render('<ui-week-strip [days]="days" />', { imports, componentProperties: { days: DAYS } });

    expect(screen.getByRole('list', { name: 'Jours de la semaine' })).toHaveClass('grid-cols-7');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    for (const day of DAYS) {
      expect(screen.getByRole('button', { name: day.label })).toHaveAttribute('type', 'button');
    }
  });

  it('takes another name for the list', async () => {
    await render('<ui-week-strip [days]="days" label="Semaine prochaine" />', {
      imports,
      componentProperties: { days: DAYS },
    });

    expect(screen.getByRole('list', { name: 'Semaine prochaine' })).toBeInTheDocument();
  });

  it('marks today alone, in lime, and mutes the past', async () => {
    await render('<ui-week-strip [days]="days" />', { imports, componentProperties: { days: DAYS } });
    const [past, today, coming] = screen.getAllByRole('button');

    expect(past).toHaveClass('text-(--muted)');
    expect(today).toHaveClass('bg-(--mark)');
    expect(coming).toHaveClass('bg-(--card)');
    expect(today).toHaveAttribute('aria-current', 'date');
    expect(past).not.toHaveAttribute('aria-current');
    expect(coming).not.toHaveAttribute('aria-current');
  });

  it('fills one dot per planned meal, hidden from screen readers', async () => {
    await render('<ui-week-strip [days]="days" />', { imports, componentProperties: { days: DAYS } });
    const filled = screen
      .getAllByRole('button')
      .map((button) => dots(button).map((dot) => !dot.matches('.opacity-20')));

    expect(filled).toEqual([
      [true, true],
      [true, false],
      [false, false],
    ]);
    expect(dots(screen.getAllByRole('button')[0]!)[0]!.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('gives the id of the pressed day', async () => {
    const picked = vi.fn();
    await render('<ui-week-strip [days]="days" (picked)="picked($event)" />', {
      imports,
      componentProperties: { days: DAYS, picked },
    });

    await userEvent.click(screen.getByRole('button', { name: DAYS[2]!.label }));

    expect(picked).toHaveBeenCalledWith('wed');
  });
});
