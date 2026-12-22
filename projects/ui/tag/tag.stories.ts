import { AISLE_KEYS, type Aisle } from '@joanroucoux/listo-ui/aisle-tag';
import { ICON_NAMES, type IconName } from '@joanroucoux/listo-ui/icon';
import { type Meta, type StoryObj, moduleMetadata } from '@storybook/angular-vite';
import { expect, within } from 'storybook/test';

import { TAG_SIZES, TAG_TONES, type TagSize, type TagTone, UiTag } from './tag';

type TagArgs = {
  tone: TagTone;
  aisle: Aisle | undefined;
  icon: IconName | undefined;
  check: boolean;
  size: TagSize;
  wrap: boolean;
  label: string;
};

const meta: Meta<TagArgs> = {
  title: 'Data display/Tag',
  parameters: {
    docs: {
      description: {
        component: `A static pill that states a fact: a duration, a diet, a moment, a status, or an item coloured by its aisle.

#### When to use

* Recipe facts such as "35 min", "Végé" or "Ce soir".
* A status such as "Sur la liste", with \`check\` for a done sticker.
* A static item pill coloured by its aisle, for example an ingredient on a recipe card.

#### When not to use

* For anything the person can press: use a chip or a button.
* For a count: use a badge. For a named aisle marker with a dot: use an aisle tag.

#### Accessibility

* A tag is plain text with no role, no focus and no hover: the text says the fact.
* The tick disc of \`check\` is decorative, and an aisle tag always shows the item name, so the colour is never the only signal.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [UiTag] })],
  render: (args) => ({
    props: args,
    template: `<ui-tag [tone]="tone" [aisle]="aisle" [icon]="icon" [check]="check" [size]="size" [wrap]="wrap">{{ label }}</ui-tag>`,
  }),
  args: {
    tone: 'outline',
    aisle: undefined,
    icon: undefined,
    check: false,
    size: 's',
    wrap: false,
    label: '35 min',
  },
  argTypes: {
    tone: {
      control: 'select',
      options: [...TAG_TONES],
      description: 'Outline, mark (lime), ink (filled) or card (lifted).',
    },
    aisle: {
      control: 'select',
      options: [undefined, ...AISLE_KEYS],
      description: 'Aisle token name: fills the tag with the aisle colour and wins over the tone.',
    },
    icon: { control: 'select', options: [undefined, ...ICON_NAMES], description: 'Icon drawn before the text.' },
    check: { control: 'boolean', description: 'Round lime tick disc before the text, the done sticker.' },
    size: { control: 'select', options: [...TAG_SIZES], description: 'Height: 28px (s) or 36px (m).' },
    wrap: {
      control: 'boolean',
      description: 'Lets a long text wrap inside the parent, the height becoming a minimum.',
    },
    label: { control: 'text', description: 'Story-only text projected inside the tag.' },
  },
};

export default meta;
type Story = StoryObj<TagArgs>;

export const Default: Story = {
  args: { icon: 'timer' },
};

export const Mark: Story = {
  args: { tone: 'mark', label: 'Végé' },
};

export const Ink: Story = {
  args: { tone: 'ink', label: 'Ce soir' },
};

export const Card: Story = {
  args: { tone: 'card', label: 'Pour 4' },
};

export const Done: Story = {
  args: { check: true, label: 'Sur la liste' },
};

export const OnAisle: Story = {
  args: { aisle: 'r-frais', size: 'm', label: 'Beurre doux' },
};

export const ShowsItsText: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText(args.label)).toBeInTheDocument();
  },
};

export const Wrapping: Story = {
  args: {
    wrap: true,
    size: 'm',
    tone: 'ink',
    icon: 'cloud-off',
    label: 'Hors connexion, la liste sera synchronisée au retour du réseau',
  },
  render: (args) => ({
    props: args,
    template: `<div class="w-60"><ui-tag [tone]="tone" [icon]="icon" [size]="size" [wrap]="wrap">{{ label }}</ui-tag></div>`,
  }),
  play: async ({ args, canvasElement }) => {
    const tag = within(canvasElement).getByText(args.label).parentElement as HTMLElement;
    const box = tag.getBoundingClientRect();
    const parent = (tag.parentElement as HTMLElement).parentElement as HTMLElement;

    await expect(box.width).toBeLessThanOrEqual(parent.getBoundingClientRect().width);
    await expect(box.height).toBeGreaterThan(36);
    await expect(tag.scrollWidth).toBeLessThanOrEqual(tag.clientWidth);
  },
};
