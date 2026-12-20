import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { ALERT_TONES, type AlertTone, UiAlert } from './alert';

type AlertArgs = {
  title: string | undefined;
  text: string | undefined;
  tone: AlertTone;
};

const meta: Meta<AlertArgs> = {
  title: 'Feedback/Alert',
  parameters: {
    docs: {
      description: {
        component: `The inline message for an error: an alert icon, a bold lead sentence and a sentence, outlined in the error colour.

#### When to use

* A failed sign-in or a form error, next to the thing that failed ("Face ID n'a pas fonctionné.").

#### When not to use

* For a passing event on the list: use a toast.
* For a persistent state of the whole list: use the course banner.

#### Accessibility

* The element is a live region (\`role="alert"\`) that exists before its content is rendered, so a screen reader announces the message when it appears. To change the message later, keep the same \`<ui-alert>\` and change its \`title\` or \`text\`.
* The icon is decorative and the text stays ink: the error colour never carries the meaning alone.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiAlert] })],
  render: (args) => ({
    props: args,
    template: `<ui-alert [title]="title" [text]="text" [tone]="tone" />`,
  }),
  args: {
    title: "Face ID n'a pas fonctionné.",
    text: 'Réessayez ou entrez le code de secours.',
    tone: 'error',
  },
  argTypes: {
    title: { control: 'text', description: 'Bold lead sentence.' },
    text: { control: 'text', description: 'Rest of the message. Projected content is appended after it.' },
    tone: { control: 'select', options: [...ALERT_TONES], description: 'Error is the only tone.' },
  },
};

export default meta;
type Story = StoryObj<AlertArgs>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(await canvas.findByRole('alert')).toHaveTextContent("Face ID n'a pas fonctionné.");
  },
};

export const TextOnly: Story = {
  args: { title: undefined, text: 'Le code de secours est incorrect.' },
};

export const TitleOnly: Story = {
  args: { text: undefined },
};
