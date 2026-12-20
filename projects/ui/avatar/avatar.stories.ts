import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { AVATAR_SIZES, AVATAR_TONES, type AvatarSize, type AvatarTone, UiAvatar } from './avatar';

type AvatarArgs = {
  name: string | undefined;
  initial: string | undefined;
  tone: AvatarTone;
  size: AvatarSize;
  label: string | undefined;
};

const meta: Meta<AvatarArgs> = {
  title: 'Data display/Avatar',
  parameters: {
    docs: {
      description: {
        component: `A household member's initial in a disc: ink fill for you, outlined paper for everyone else.

#### When to use

* To say who did something: on a taken sticker or a row (\`xs\`), in the course banner and the presence line (\`s\`), in a header as the link to the account (\`m\` on an \`<a>\`), on the account screen (\`l\`).

#### When not to use

* To rank or compare members: an avatar says who, never how much.
* To show a photo: the avatar is one letter.

#### Accessibility

* Without \`label\` the avatar is \`aria-hidden\`: use that when the same text already says who, such as a row reading "Ajouté par Sam".
* With \`label\` it is an image with that name. On an \`<a ui-avatar>\` it is a link named by \`label\`, or by \`name\` without it.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiAvatar] })],
  render: (args) => ({
    props: args,
    template: `<span ui-avatar [name]="name" [initial]="initial" [tone]="tone" [size]="size" [label]="label"></span>`,
  }),
  args: {
    name: 'Alex',
    initial: undefined,
    tone: 'self',
    size: 's',
    label: 'Alex est au magasin',
  },
  argTypes: {
    name: { control: 'text', description: "The member's first name: its first letter is the initial." },
    initial: { control: 'text', description: 'Overrides the letter taken from the name.' },
    tone: {
      control: 'select',
      options: [...AVATAR_TONES],
      description: 'Self is the signed-in person, other is everyone else.',
    },
    size: { control: 'select', options: [...AVATAR_SIZES], description: '24, 32, 44 or 56px.' },
    label: { control: 'text', description: 'Accessible name. Without it the avatar is decorative.' },
  },
};

export default meta;
type Story = StoryObj<AvatarArgs>;

export const Default: Story = {};

export const Other: Story = {
  args: { name: 'Sam', tone: 'other', label: 'Sam est au magasin' },
};

export const Decorative: Story = {
  args: { name: 'Sam', tone: 'other', label: undefined },
};

export const AsLink: Story = {
  render: (args) => ({
    props: args,
    template: `<a ui-avatar [name]="name" [tone]="tone" [size]="size" [label]="label" href="#compte"></a>`,
  }),
  args: { size: 'm', label: 'Mon compte' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByRole('link', { name: 'Mon compte' })).toHaveAttribute('href', '#compte');
  },
};

export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, sizes: AVATAR_SIZES },
    template: `<div class="flex items-center gap-(--space-3)">
  @for (s of sizes; track s) {
    <span ui-avatar name="Alex" tone="self" [size]="s"></span>
  }
</div>`,
  }),
};
