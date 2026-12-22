import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';

import { UiCode } from './code';

type CodeArgs = {
  value: string;
  fresh: boolean;
};

const meta: Meta<CodeArgs> = {
  title: 'Data display/Code',
  parameters: {
    docs: {
      description: {
        component: `The lime die-cut plate that shows a recovery code to write down.

#### When to use

* A recovery code, once after a passkey is created and once when a new one is generated.
* Follow it with what to do with it, in plain words.

#### When not to use

* For a count: use a counter. For a status: use a tag.
* For a link to share: plain text in a card.

#### Accessibility

* A native \`<code>\`: the value is plain text, already grouped ("4F7K-2QMD-9XLT"), and one tap selects all of it.
* The text is the mark ink on the mark fill, with a contrast checked in both schemes.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiCode] })],
  render: (args) => ({
    props: args,
    template: `<code ui-code [value]="value" [fresh]="fresh"></code>`,
  }),
  args: {
    value: '4F7K-2QMD-9XLT',
    fresh: false,
  },
  argTypes: {
    value: { control: 'text', description: 'Required code, already grouped.' },
    fresh: { control: 'boolean', description: 'Plays the slap animation when it appears.' },
  },
};

export default meta;
type Story = StoryObj<CodeArgs>;

export const Default: Story = {};

export const Fresh: Story = {
  args: { fresh: true },
};
