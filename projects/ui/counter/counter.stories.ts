import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';

import { UiCounter } from './counter';

type CounterArgs = {
  value: number;
  label: string;
};

const meta: Meta<CounterArgs> = {
  title: 'Data display/Counter',
  parameters: {
    docs: {
      description: {
        component: `The lime die-cut block beside a screen title that says how many items are left ("13 à prendre").

#### When to use

* Next to the "Courses" title in the list header.

#### When not to use

* For a small count inside another component: use a badge.
* For a status: lime means taken or left, nothing else.

#### Accessibility

* The number and the label read as one phrase ("13 à prendre"), so keep the label meaningful on its own.
* The text is the mark ink on the mark fill, with a contrast checked in both schemes.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiCounter] })],
  render: (args) => ({
    props: args,
    template: `<ui-counter [value]="value" [label]="label" />`,
  }),
  args: {
    value: 13,
    label: 'à prendre',
  },
  argTypes: {
    value: { control: 'number', description: 'Required number shown in the title style.' },
    label: { control: 'text', description: 'Text after the number.' },
  },
};

export default meta;
type Story = StoryObj<CounterArgs>;

export const Default: Story = {};

export const CustomLabel: Story = {
  args: { value: 128, label: 'articles pris' },
};
