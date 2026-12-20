import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { UiEmpty } from './empty';

type EmptyArgs = {
  title: string;
  text: string | undefined;
  actionLabel: string | undefined;
  actionHref: string | undefined;
  actionable: boolean;
  action: () => void;
};

const meta: Meta<EmptyArgs> = {
  title: 'Feedback/Empty',
  parameters: {
    docs: {
      description: {
        component: `The generic empty state: a title, a muted sentence, an optional action and any suggestion content.

#### When to use

* A first-day list or a screen with nothing yet ("Rien à prendre pour l'instant.").
* Suggestion cards or chips go in the projected content, composed by the screen.

#### When not to use

* For an error: use an alert.

#### Accessibility

* The title is a level 2 heading: place the component where that level fits the page outline.
* The action is a compact button when \`actionable\` is set, or a link when \`actionHref\` is set. Without an \`actionLabel\`, or with neither \`actionHref\` nor \`actionable\`, no action is drawn.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiEmpty] })],
  render: (args) => ({
    props: args,
    template: `<ui-empty [title]="title" [text]="text" [actionLabel]="actionLabel" [actionHref]="actionHref" [actionable]="actionable" (action)="action()" />`,
  }),
  args: {
    title: "Rien à prendre pour l'instant.",
    text: 'Ajoutez un article ou une recette.',
    actionLabel: 'Ajouter une recette',
    actionHref: undefined,
    actionable: true,
    action: fn(),
  },
  argTypes: {
    title: { control: 'text', description: 'Heading of the empty state.' },
    text: { control: 'text', description: 'Muted sentence under the title.' },
    actionLabel: { control: 'text', description: 'Label of the action. Without it no action is drawn.' },
    actionHref: { control: 'text', description: 'Renders the action as a link instead of a button.' },
    actionable: {
      control: 'boolean',
      description:
        'Draws the action as a button that emits action. Without it and without actionHref no action is drawn.',
    },
    action: { action: 'action', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<EmptyArgs>;

export const Default: Story = {};

export const AsLink: Story = {
  args: { actionHref: '#recettes', actionable: false },
};

export const TitleOnly: Story = {
  args: { text: undefined, actionLabel: undefined },
};

export const EmitsAction: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Ajouter une recette' }));

    await expect(args.action).toHaveBeenCalledTimes(1);
  },
};
