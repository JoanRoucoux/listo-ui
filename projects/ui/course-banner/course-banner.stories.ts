import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { COURSE_BANNER_SHOPPER_TONES, type CourseBannerShopperTone, UiCourseBanner } from './course-banner';

type CourseBannerArgs = {
  since: string | undefined;
  label: string | undefined;
  shopper: string | undefined;
  shopperTone: CourseBannerShopperTone;
  shopperLabel: string | undefined;
};

const meta: Meta<CourseBannerArgs> = {
  title: 'Feedback/CourseBanner',
  parameters: {
    docs: {
      description: {
        component: `The lime status bar that tells the list is being shopped right now, "En course depuis 12 min".

#### When to use

* Under the header of the list while a shopping run is going on.
* With \`shopper\` to show who is at the store.

#### When not to use

* For who is shopping and the last item taken: use presence below the title.
* With a button inside: lime means "taken", not "act".

#### Accessibility

* It is a \`role="status"\`, so a screen reader announces the change politely.
* The avatar is named "Sam est au magasin" by default, or by \`shopperLabel\`.
* The dot is decorative: the text carries the state.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiCourseBanner] })],
  render: (args) => ({
    props: args,
    template: `<ui-course-banner [since]="since" [label]="label" [shopper]="shopper" [shopperTone]="shopperTone" [shopperLabel]="shopperLabel" />`,
  }),
  args: {
    since: '12 min',
    label: undefined,
    shopper: 'Sam',
    shopperTone: 'other',
    shopperLabel: undefined,
  },
  argTypes: {
    since: { control: 'text', description: 'Duration, gives "En course depuis 12 min".' },
    label: { control: 'text', description: 'Replaces the whole text.' },
    shopper: { control: 'text', description: 'Name of who is shopping, shown as an avatar.' },
    shopperTone: { control: 'select', options: [...COURSE_BANNER_SHOPPER_TONES], description: 'Avatar tone.' },
    shopperLabel: { control: 'text', description: 'Accessible name of the avatar.' },
  },
};

export default meta;
type Story = StoryObj<CourseBannerArgs>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('status')).toHaveTextContent('En course depuis 12 min');
    await expect(canvas.getByRole('img', { name: 'Sam est au magasin' })).toBeInTheDocument();
  },
};

export const Self: Story = {
  args: { shopper: 'Alex', shopperTone: 'self' },
};

export const NoShopper: Story = {
  args: { shopper: undefined },
};

export const CustomLabel: Story = {
  args: { label: 'Courses en cours', since: undefined },
};
