import { render, screen } from '@testing-library/angular';

import { type StickerBadgeShape, type StickerBadgeSize, type StickerBadgeTone, UiStickerBadge } from './sticker-badge';

describe('UiStickerBadge', () => {
  it('is a static block on a div, with no accessible name of its own', async () => {
    await render('<div ui-sticker-badge title="Première liste"></div>', { imports: [UiStickerBadge] });

    const face = screen.getByText('Première liste');

    expect(face.parentElement).not.toHaveAttribute('aria-label');
    expect(face.parentElement).not.toHaveClass('cursor-pointer');
    expect(face).not.toHaveClass('press');
  });

  it('is a pressing button on a button, named after its state', async () => {
    await render('<button ui-sticker-badge title="Première liste" caption="15 nov."></button>', {
      imports: [UiStickerBadge],
    });

    const button = screen.getByRole('button', { name: /^Première liste\s*15 nov\.\s*obtenu$/ });

    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('cursor-pointer');
    expect(screen.getByText('Première liste')).toHaveClass('press');
  });

  it('keeps an explicit type', async () => {
    await render('<button ui-sticker-badge type="submit" title="Un"></button>', { imports: [UiStickerBadge] });

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it.each([
    ['<button ui-sticker-badge title="Un"></button>', /^Un\s*obtenu$/],
    ['<button ui-sticker-badge title="Un" [earned]="false"></button>', /^Un\s*à débloquer$/],
    ['<button ui-sticker-badge title="Un" caption="15 nov."></button>', /^Un\s*15 nov\.\s*obtenu$/],
    [
      '<button ui-sticker-badge title="Un" [earned]="false" caption="2 sur 10"></button>',
      /^Un\s*2 sur 10\s*à débloquer$/,
    ],
  ])('names a button after its content and state: %s', async (template, name) => {
    await render(template, { imports: [UiStickerBadge] });

    expect(screen.getByRole('button', { name })).toBeInTheDocument();
  });

  it('lets a label replace the state word of a button, keeping its content in the name', async () => {
    await render('<button ui-sticker-badge title="Un" label="à refaire"></button>', { imports: [UiStickerBadge] });

    const button = screen.getByRole('button', { name: /^Un\s*à refaire$/ });

    expect(button).not.toHaveAttribute('aria-label');
  });

  it('makes a labelled static div an image carrying that name', async () => {
    await render('<div ui-sticker-badge title="Un" label="Mon nom"></div>', { imports: [UiStickerBadge] });

    const image = screen.getByRole('img', { name: 'Mon nom' });

    expect(image).toHaveAttribute('aria-label', 'Mon nom');
    expect(image).not.toHaveTextContent('obtenu');
  });

  it('leaves an unlabelled static div without role, name or state word', async () => {
    const { container } = await render('<div ui-sticker-badge title="Un"></div>', { imports: [UiStickerBadge] });

    const host = container.querySelector('div') as HTMLElement;

    expect(host).not.toHaveAttribute('role');
    expect(host).not.toHaveAttribute('aria-label');
    expect(host).not.toHaveTextContent('obtenu');
  });

  it('keeps no native tooltip from the title attribute', async () => {
    const { container } = await render('<div ui-sticker-badge title="Un"></div>', { imports: [UiStickerBadge] });

    expect(container.querySelector('div')).not.toHaveAttribute('title');
  });

  it('shows the caption under the face', async () => {
    await render('<div ui-sticker-badge title="Un" caption="15 nov."></div>', { imports: [UiStickerBadge] });

    expect(screen.getByText('15 nov.')).toHaveClass('text-(--muted)');
  });

  it.each<[StickerBadgeShape, StickerBadgeSize, string]>([
    ['round', 's', 'size-[76px]'],
    ['round', 'm', 'size-[92px]'],
    ['round', 'l', 'size-[124px]'],
    ['pill', 's', 'w-[104px]'],
    ['pill', 'm', 'text-[12px]'],
    ['pill', 'l', 'w-[140px]'],
  ])('applies the %s shape at size %s', async (shape, size, expectedClass) => {
    await render('<div ui-sticker-badge title="Un" [shape]="shape" [size]="size"></div>', {
      imports: [UiStickerBadge],
      componentProperties: { shape, size },
    });

    expect(screen.getByText('Un')).toHaveClass(expectedClass);
  });

  it.each<[StickerBadgeTone, string]>([
    ['mark', 'bg-(--mark)'],
    ['accent', 'bg-(--accent)'],
  ])('fills the %s tone', async (tone, expectedClass) => {
    await render('<div ui-sticker-badge title="Un" [tone]="tone"></div>', {
      imports: [UiStickerBadge],
      componentProperties: { tone },
    });

    expect(screen.getByText('Un')).toHaveClass(expectedClass, 'shadow-(--lift)');
  });

  it('fills with the aisle colour over the tone', async () => {
    await render('<div ui-sticker-badge title="Un" aisle="r-fl" tone="accent"></div>', { imports: [UiStickerBadge] });

    const face = screen.getByText('Un');

    expect(face).toHaveProperty('style.background', 'var(--r-fl)');
    expect(face).toHaveClass('text-(--r-ink)');
    expect(face).not.toHaveClass('bg-(--accent)');
  });

  it('is a dashed outline when locked, ignoring the aisle', async () => {
    await render('<div ui-sticker-badge title="Un" aisle="r-fl" [earned]="false" [fresh]="true"></div>', {
      imports: [UiStickerBadge],
    });

    const face = screen.getByText('Un');

    expect(face).toHaveClass('border-dashed', 'text-(--muted)');
    expect(face).not.toHaveClass('shadow-(--lift)', 'slap');
    expect(face.getAttribute('style')).toBeNull();
  });

  it('plays slap only when earned and fresh', async () => {
    await render('<div ui-sticker-badge title="Un"></div><div ui-sticker-badge title="Deux" [fresh]="true"></div>', {
      imports: [UiStickerBadge],
    });

    expect(screen.getByText('Un')).not.toHaveClass('slap');
    expect(screen.getByText('Deux')).toHaveClass('slap');
  });
});
