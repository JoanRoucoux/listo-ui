import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { UiWeekStrip, type WeekStripDay } from './week-strip';

type WeekStripArgs = {
  days: WeekStripDay[];
  label: string;
  picked: (id: string) => void;
};

const meta: Meta<WeekStripArgs> = {
  title: 'Navigation/WeekStrip',
  parameters: {
    docs: {
      description: {
        component: `The seven days of a week at a glance, each one leading to its day.

#### When to use

- At the top of the week menu, under the name of the week.

#### When not to use

- To change week: that is the job of the two arrows beside the title.

#### Accessibility

- A named list of buttons. Each one is named by the \`label\` of its day, since the letter, the date and the dots are hidden from screen readers: say the planned meals there ("Jeudi 24 décembre, 1 repas prévu").
- Today is the only lime day and carries \`aria-current="date"\`.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiWeekStrip] })],
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm"><ui-week-strip [days]="days" [label]="label" (picked)="picked($event)" /></div>`,
  }),
  args: {
    days: [
      { id: '2026-12-21', letter: 'L', date: 21, label: 'Lundi 21 décembre, 2 repas prévus', meals: 2, past: true },
      { id: '2026-12-22', letter: 'M', date: 22, label: 'Mardi 22 décembre, aucun repas prévu', past: true },
      { id: '2026-12-23', letter: 'M', date: 23, label: 'Mercredi 23 décembre, 1 repas prévu', meals: 1, past: true },
      { id: '2026-12-24', letter: 'J', date: 24, label: 'Jeudi 24 décembre, 1 repas prévu', meals: 1, today: true },
      { id: '2026-12-25', letter: 'V', date: 25, label: 'Vendredi 25 décembre, 2 repas prévus', meals: 2 },
      { id: '2026-12-26', letter: 'S', date: 26, label: 'Samedi 26 décembre, aucun repas prévu' },
      { id: '2026-12-27', letter: 'D', date: 27, label: 'Dimanche 27 décembre, 1 repas prévu', meals: 1 },
    ],
    label: 'Jours de la semaine',
    picked: fn(),
  },
  argTypes: {
    days: {
      control: 'object',
      description: 'Seven days, Monday first: id, letter, date, label, meals (0 to 2), today, past.',
    },
    label: { control: 'text', description: 'Accessible name of the list.' },
    picked: { action: 'picked', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<WeekStripArgs>;

export const Default: Story = {};

export const PicksADay: Story = {
  tags: ['!dev', '!autodocs'],
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Vendredi 25 décembre, 2 repas prévus' }));

    await expect(args.picked).toHaveBeenCalledWith('2026-12-25');
  },
};
