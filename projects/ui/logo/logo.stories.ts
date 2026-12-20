import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { LOGO_SIZES, type LogoSize, UiLogo } from './logo';

type LogoArgs = {
  size: LogoSize;
  label: string;
};

const meta: Meta<LogoArgs> = {
  title: 'Brand/Logo',
  parameters: {
    docs: {
      description: {
        component: `The pink "Listo" pill: the small mark in a list header and the large wordmark of the sign-in screen.

#### When to use

* \`s\` in the header of a list screen, \`l\` alone above the sign-in action.
* On an \`<a ui-logo>\` when the mark links home.

#### When not to use

* Next to a primary button: pink means act, and the logo is a mark.
* More than once per screen.

#### Accessibility

* The wordmark is the text of the element, read as is.
* On the large size, wrap it in the page \`h1\` when it is the title: \`<h1><span ui-logo size="l"></span></h1>\`.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiLogo] })],
  render: (args) => ({
    props: args,
    template: `<span ui-logo [size]="size">{{ label }}</span>`,
  }),
  args: {
    size: 's',
    label: 'Listo',
  },
  argTypes: {
    size: {
      control: 'select',
      options: [...LOGO_SIZES],
      description: 'Small header mark (s) or large sign-in wordmark (l).',
    },
    label: {
      control: 'text',
      description: 'Story-only text projected inside the logo. Empty content falls back to Listo.',
    },
  },
};

export default meta;
type Story = StoryObj<LogoArgs>;

export const Default: Story = {};

export const Large: Story = {
  args: { size: 'l' },
};

export const AsLink: Story = {
  render: (args) => ({
    props: args,
    template: `<a ui-logo [size]="size" href="#accueil">{{ label }}</a>`,
  }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('link', { name: 'Listo' })).toHaveAttribute('href', '#accueil');
  },
};
