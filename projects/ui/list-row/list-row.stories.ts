import { ICON_NAMES, type IconName } from '@joanroucoux/listo-ui/icon';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { LIST_ROW_AVATAR_TONES, type ListRowAvatarTone, UiListRow } from './list-row';

type ListRowArgs = {
  label: string;
  description: string | undefined;
  value: string | undefined;
  icon: IconName | undefined;
  avatar: string | undefined;
  avatarTone: ListRowAvatarTone;
  chevron: boolean | undefined;
  danger: boolean;
  separator: boolean;
  onClick: () => void;
};

const meta: Meta<ListRowArgs> = {
  title: 'Lists/ListRow',
  parameters: {
    docs: {
      description: {
        component: `A settings or navigation row: an optional icon or avatar, a label with a description, a value and a chevron when it navigates.

#### When to use

* For account and store lists: members, stores, links to sub-screens, a destructive action.
* On \`<a ui-list-row href>\` to navigate, \`<button ui-list-row>\` to act, \`<div ui-list-row>\` for a static row.

#### When not to use

* For a checkable item: use an item row.
* Outside a card without padding: the rows are full width and their separators expect a card to clip them.

#### Accessibility

* The host element decides the semantics: a link, a button or plain text, with the focus ring inset so a card cannot clip it.
* The chevron shows by default on a link and can be forced on a button; it is decorative.
* \`danger\` uses \`--error\` text and always comes with a clear label such as "Supprimer le compte".`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiListRow] })],
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm">
  <button ui-list-row [label]="label" [description]="description" [value]="value" [icon]="icon" [avatar]="avatar" [avatarTone]="avatarTone" [chevron]="chevron" [danger]="danger" [separator]="separator" (click)="onClick()"></button>
</div>`,
  }),
  args: {
    label: 'Auchan',
    description: '5 rayons, ordre du parcours',
    value: undefined,
    icon: undefined,
    avatar: undefined,
    avatarTone: 'other',
    chevron: true,
    danger: false,
    separator: false,
    onClick: fn(),
  },
  argTypes: {
    label: { control: 'text', description: 'Row label.' },
    description: { control: 'text', description: 'Muted line under the label.' },
    value: { control: 'text', description: 'Muted text on the right.' },
    icon: { control: 'select', options: [undefined, ...ICON_NAMES], description: 'Leading icon name.' },
    avatar: { control: 'text', description: 'Name of the member shown as a leading avatar.' },
    avatarTone: { control: 'select', options: [...LIST_ROW_AVATAR_TONES], description: 'Avatar tone.' },
    chevron: {
      control: 'boolean',
      description: 'Trailing chevron. Defaults to shown on a link and hidden elsewhere.',
    },
    danger: { control: 'boolean', description: 'Error-coloured text for a destructive row.' },
    separator: { control: 'boolean', description: 'Dashed rule on top of the row.' },
    onClick: { action: 'onClick', table: { disable: true } },
  },
};

export default meta;
type Story = StoryObj<ListRowArgs>;

export const Default: Story = {};

export const AsLink: Story = {
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm">
  <a ui-list-row href="#rayons" [label]="label" [description]="description" [value]="value"></a>
</div>`,
  }),
};

export const WithAvatar: Story = {
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm">
  <div ui-list-row [label]="label" [description]="description" [avatar]="avatar" [avatarTone]="avatarTone"></div>
</div>`,
  }),
  args: { label: 'Sam', description: 'a rejoint le 16 nov.', avatar: 'Sam' },
};

export const WithIconAndValue: Story = {
  args: { label: 'Notifications', description: undefined, value: 'Activées', icon: 'calendar', chevron: false },
};

export const Danger: Story = {
  args: { label: 'Supprimer le compte', description: undefined, icon: 'trash', danger: true, chevron: false },
};

export const Separated: Story = {
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm">
  <div ui-list-row label="Alex" avatar="Alex" avatarTone="self" [separator]="false"></div>
  <div ui-list-row label="Sam" avatar="Sam"></div>
</div>`,
  }),
};

export const EmitsClicks: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: /Auchan/ }));

    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
};
