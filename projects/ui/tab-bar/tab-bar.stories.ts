import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { UiTab, UiTabBar } from './tab-bar';

type TabBarArgs = {
  floating: boolean;
  label: string;
  current: 'Liste' | 'Recettes' | 'Menu';
};

const meta: Meta<TabBarArgs> = {
  title: 'Navigation/Tab bar',
  parameters: {
    docs: {
      description: {
        component: `The glass pill of the three main sections: a navigation landmark holding one \`<a ui-tab>\` per section, the current one drawn as an ink pill.

#### When to use

* The bottom navigation of Liste, Recettes and Menu.

#### When not to use

* For page-level actions: use an action bar.
* For more than three sections: the bar has three equal columns.

#### Accessibility

* The bar is a \`<nav>\` named by \`label\`. Each tab is a real link and the current one carries \`aria-current="page"\`.
* A tab takes \`label\`, \`icon\`, an optional \`iconCurrent\` shown while current, and \`current\`. Without \`href\` a tab links to \`#\`.
* A sheet must sit above the bar: its layer is higher.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiTabBar, UiTab] })],
  render: (args) => ({
    props: args,
    template: `
      <div class="relative h-32">
        <nav ui-tab-bar [floating]="floating" [label]="label">
          <a ui-tab href="#liste" label="Liste" icon="list" iconCurrent="list-filled" [current]="current === 'Liste'"></a>
          <a ui-tab href="#recettes" label="Recettes" icon="book" iconCurrent="book-filled" [current]="current === 'Recettes'"></a>
          <a ui-tab href="#menu" label="Menu" icon="calendar" [current]="current === 'Menu'"></a>
        </nav>
      </div>
    `,
  }),
  args: {
    floating: false,
    label: 'Navigation principale',
    current: 'Liste',
  },
  argTypes: {
    floating: { control: 'boolean', description: 'Absolute at the bottom of the nearest positioned parent.' },
    label: { control: 'text', description: 'Accessible name of the navigation.' },
    current: {
      control: 'select',
      options: ['Liste', 'Recettes', 'Menu'],
      description: 'Story-only: which tab is current.',
    },
  },
};

export default meta;
type Story = StoryObj<TabBarArgs>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('link', { name: 'Liste' })).toHaveAttribute('aria-current', 'page');
  },
};

export const RecipesCurrent: Story = {
  args: { current: 'Recettes' },
};

export const MenuCurrent: Story = {
  args: { current: 'Menu' },
};

export const Floating: Story = {
  args: { floating: true },
};
