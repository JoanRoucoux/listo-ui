import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { UiActionBar } from './action-bar';

type ActionBarArgs = {
  floating: boolean;
};

const meta: Meta<ActionBarArgs> = {
  title: 'Overlays/Action bar',
  parameters: {
    docs: {
      description: {
        component: `The full-width glass bar at the bottom of a page, holding its actions as buttons in a row.

#### When to use

* A recipe page ("Ajouter à la liste"), the cooking steps, a call to action on the home screen.

#### When not to use

* For navigation between sections: use the tab bar.
* For choices in a modal: use a sheet.

#### Accessibility

* The bar is a plain container: the buttons inside carry the semantics, so give each a visible label.
* Keep one primary action. The bar adds the bottom safe area itself.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiActionBar] })],
  render: (args) => ({
    props: args,
    template: `
      <div class="relative h-40">
        <ui-action-bar [floating]="floating">
          <button type="button" class="h-(--control) px-(--space-4) rounded-(--radius-pill) bg-transparent text-(--ink) shadow-(--outline) type-button-s cursor-pointer">Précédent</button>
          <button type="button" class="h-(--control) px-(--space-4) flex-1 rounded-(--radius-pill) bg-(--mark) text-(--mark-ink) shadow-(--lift) type-button-s cursor-pointer">Étape suivante</button>
        </ui-action-bar>
      </div>
    `,
  }),
  args: { floating: false },
  argTypes: {
    floating: { control: 'boolean', description: 'Absolute at the bottom of the nearest positioned parent.' },
  },
};

export default meta;
type Story = StoryObj<ActionBarArgs>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('button', { name: 'Étape suivante' })).toBeInTheDocument();
  },
};

export const Floating: Story = {
  args: { floating: true },
};
