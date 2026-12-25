import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { UiTab, UiTabBar } from './tab-bar';

type TabBarArgs = {
  floating: boolean;
  label: string;
  current: 'Liste' | 'Articles' | 'Recettes' | 'Menu';
};

const meta: Meta<TabBarArgs> = {
  title: 'Navigation/Tab bar',
  parameters: {
    docs: {
      description: {
        component: `The glass pill of the four main sections: a navigation landmark holding one \`<a ui-tab>\` per section, the current one drawn as an ink pill.

#### When to use

* The bottom navigation of Liste, Articles, Recettes and Menu.

#### When not to use

* For page-level actions: use an action bar.
* For more than four sections: the bar has four equal columns.

#### Accessibility

* Below \`64rem\`, once the \`scroller\` is past 48px and moves down, the pill folds towards the current tab, down to a round button showing the current tab. It expands on scroll up, at the top, on a tap of the button or when a tab receives focus. Without \`scroller\`, or without a current tab, it never shrinks.
* While shrunk every tab stays in the tab order and keeps its name, and the round button is hidden from assistive technology.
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
          <a ui-tab href="#articles" label="Articles" icon="tag" iconCurrent="tag-filled" [current]="current === 'Articles'"></a>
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
    scroller: {
      control: false,
      description: 'The scrolling element the bar shrinks with, such as the `main` of the app.',
    },
    current: {
      control: 'select',
      options: ['Liste', 'Articles', 'Recettes', 'Menu'],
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

export const ArticlesCurrent: Story = {
  args: { current: 'Articles' },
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

export const Scrolling: Story = {
  args: { floating: true },
  parameters: {
    viewport: { options: { phone: { name: 'Phone', styles: { width: '390px', height: '844px' } } } },
  },
  globals: { viewport: { value: 'phone' } },
  render: (args) => ({
    props: { ...args, items: Array.from({ length: 30 }, (_, index) => `Article ${index + 1}`) },
    template: `
      <div class="relative h-130">
        <main #page class="h-full overflow-y-auto" tabindex="0" aria-label="Liste de courses">
          <ul class="m-0 flex list-none flex-col gap-(--space-3) p-(--space-2) pb-32">
            @for (item of items; track item) {
              <li class="type-item rounded-(--radius-card) bg-(--card) p-(--space-4) shadow-(--outline-rule)">{{ item }}</li>
            }
          </ul>
        </main>
        <nav ui-tab-bar [floating]="floating" [label]="label" [scroller]="page">
          <a ui-tab href="#liste" label="Liste" icon="list" iconCurrent="list-filled" [current]="current === 'Liste'"></a>
          <a ui-tab href="#articles" label="Articles" icon="tag" iconCurrent="tag-filled" [current]="current === 'Articles'"></a>
          <a ui-tab href="#recettes" label="Recettes" icon="book" iconCurrent="book-filled" [current]="current === 'Recettes'"></a>
          <a ui-tab href="#menu" label="Menu" icon="calendar" [current]="current === 'Menu'"></a>
        </nav>
      </div>
    `,
  }),
  play: async ({ canvasElement }) => {
    const page = within(canvasElement).getByRole('main');
    const button = canvasElement.querySelector<HTMLButtonElement>('[data-tab-bar-round]')!;

    await waitFor(() => expect(getComputedStyle(button).opacity).toBe('0'));

    page.scrollTop = 200;
    await waitFor(() => expect(getComputedStyle(button).opacity).toBe('1'));

    await userEvent.click(button);
    await waitFor(() => expect(getComputedStyle(button).opacity).toBe('0'));

    page.scrollTop = 300;
    await waitFor(() => expect(getComputedStyle(button).opacity).toBe('1'));
  },
};
