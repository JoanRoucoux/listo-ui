import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { UiRecipePill } from './recipe-pill';

type RecipePillArgs = {
  name: string;
  left: number;
  total: number | undefined;
  onClick: () => void;
};

const meta: Meta<RecipePillArgs> = {
  title: 'Actions/RecipePill',
  parameters: {
    docs: {
      description: {
        component: `The ink pill of the recipe strip on the list: the recipe name with a lime count of ingredients still to take, or a check when all are taken.

#### When to use

* In the horizontal strip under the list header and in "Sur la liste" of the recipes screen.
* As an \`<a>\` to the recipe, a \`<button>\` to act on it, or a plain \`<span>\` to only show it.

#### When not to use

* For a filter or a toggle: use a chip.
* For a count with no recipe: use a badge or a counter.

#### Accessibility

* The count badge is hidden from assistive technologies and replaced by a spoken sentence: "Curry de pois chiches, 4 ingrédients sur 5 à prendre". Pass \`total\` to get the "sur 5" part.
* It is 44px high to meet the touch target. A \`<button>\` is a plain button unless you set \`type\`.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiRecipePill] })],
  render: (args) => ({
    props: args,
    template: `<button ui-recipe-pill [name]="name" [left]="left" [total]="total" (click)="onClick()"></button>`,
  }),
  args: {
    name: 'Curry de pois chiches',
    left: 4,
    total: 5,
    onClick: fn(),
  },
  argTypes: {
    name: { control: 'text', description: 'Required recipe name.' },
    left: { control: 'number', description: 'Ingredients left to take; zero shows a check.' },
    total: { control: 'number', description: 'Only for the spoken name: "sur 5 à prendre".' },
    onClick: { action: 'onClick', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<RecipePillArgs>;

export const Default: Story = {};

export const AllTaken: Story = {
  args: { name: 'Gratin dauphinois', left: 0, total: undefined },
};

export const AsLink: Story = {
  render: (args) => ({
    props: args,
    template: `<a ui-recipe-pill href="#recette" [name]="name" [left]="left" [total]="total"></a>`,
  }),
};

export const Static: Story = {
  render: (args) => ({
    props: args,
    template: `<span ui-recipe-pill [name]="name" [left]="left" [total]="total"></span>`,
  }),
};

export const EmitsClicks: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'));

    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};
