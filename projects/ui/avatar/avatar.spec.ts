import { render, screen } from '@testing-library/angular';

import { type AvatarSize, type AvatarTone, UiAvatar } from './avatar';

describe('UiAvatar', () => {
  it('takes the initial from the name, uppercased', async () => {
    await render('<span ui-avatar name="alex"></span>', { imports: [UiAvatar] });

    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('trims the name before taking the initial', async () => {
    await render('<span ui-avatar name="  sam"></span>', { imports: [UiAvatar] });

    expect(screen.getByText('S')).toBeInTheDocument();
  });

  it('prefers an explicit initial', async () => {
    await render('<span ui-avatar name="Alex" initial="z"></span>', { imports: [UiAvatar] });

    expect(screen.getByText('Z')).toBeInTheDocument();
  });

  it('falls back to a question mark', async () => {
    await render('<span ui-avatar></span>', { imports: [UiAvatar] });

    expect(screen.getByText('?')).toBeInTheDocument();
  });

  it('is decorative without a label', async () => {
    await render('<span ui-avatar name="Sam"></span>', { imports: [UiAvatar] });

    expect(screen.getByText('S')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('becomes an image with an accessible name when labelled', async () => {
    await render('<span ui-avatar name="Sam" label="Sam est au magasin"></span>', { imports: [UiAvatar] });

    const avatar = screen.getByRole('img', { name: 'Sam est au magasin' });

    expect(avatar).not.toHaveAttribute('aria-hidden');
  });

  it('becomes a link named by its label on an anchor', async () => {
    await render('<a ui-avatar name="Alex" label="Mon compte" href="/compte"></a>', { imports: [UiAvatar] });

    const link = screen.getByRole('link', { name: 'Mon compte' });

    expect(link).not.toHaveAttribute('role');
    expect(link).not.toHaveAttribute('aria-hidden');
  });

  it('names an anchor after the member without a label', async () => {
    await render('<a ui-avatar name="Alex" href="/compte"></a>', { imports: [UiAvatar] });

    expect(screen.getByRole('link', { name: 'Alex' })).toBeInTheDocument();
  });

  it('leaves an anchor unnamed without a label or a name', async () => {
    await render('<a ui-avatar href="/compte"></a>', { imports: [UiAvatar] });

    expect(screen.getByRole('link')).not.toHaveAttribute('aria-label');
  });

  it('applies the other tone and the small size by default', async () => {
    await render('<span ui-avatar name="Sam"></span>', { imports: [UiAvatar] });

    expect(screen.getByText('S')).toHaveClass('bg-(--paper-2)', 'shadow-(--outline)', 'size-(--avatar-s)');
  });

  it.each<[AvatarTone, string]>([
    ['self', 'bg-(--ink)'],
    ['other', 'bg-(--paper-2)'],
  ])('applies the %s tone classes', async (tone, expectedClass) => {
    await render('<span ui-avatar name="Sam" [tone]="tone"></span>', {
      imports: [UiAvatar],
      componentProperties: { tone },
    });

    expect(screen.getByText('S')).toHaveClass(expectedClass);
  });

  it.each<[AvatarSize, string]>([
    ['xs', 'size-(--avatar-xs)'],
    ['s', 'size-(--avatar-s)'],
    ['m', 'size-(--control)'],
    ['l', 'size-(--avatar-l)'],
  ])('applies the %s size classes', async (size, expectedClass) => {
    await render('<span ui-avatar name="Sam" [size]="size"></span>', {
      imports: [UiAvatar],
      componentProperties: { size },
    });

    expect(screen.getByText('S')).toHaveClass(expectedClass);
  });
});
