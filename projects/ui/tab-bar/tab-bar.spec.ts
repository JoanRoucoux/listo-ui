import { render, screen } from '@testing-library/angular';

import { UiTab, UiTabBar } from './tab-bar';

const TABS = `
  <nav ui-tab-bar [floating]="floating" [label]="label">
    <a ui-tab href="/liste" label="Liste" icon="list" iconCurrent="list-filled" [current]="true"></a>
 <a ui-tab href="/articles" label="Articles" icon="tag" iconCurrent="tag-filled"></a>
    <a ui-tab href="/recettes" label="Recettes" icon="book" iconCurrent="book-filled"></a>
    <a ui-tab href="/menu" label="Menu" icon="calendar" iconCurrent="calendar"></a>
  </nav>
`;

describe('UiTabBar', () => {
  it('is a labelled navigation landmark', async () => {
    await render(TABS, {
      imports: [UiTabBar, UiTab],
      componentProperties: { floating: false, label: 'Navigation principale' },
    });

    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });

    expect(nav).toHaveClass('h-(--tabbar)', 'pointer-events-none');
    expect(nav).not.toHaveClass('glass');
    expect(nav.querySelector('[data-tab-bar-glass]')).toHaveClass('glass', 'rounded-(--radius-pill)');
    expect(nav.querySelector('[data-tab-bar-full]')).toHaveClass('grid', 'grid-cols-4');
  });

  it('defaults its label', async () => {
    await render('<nav ui-tab-bar></nav>', { imports: [UiTabBar] });

    expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeInTheDocument();
  });

  it('accepts another label', async () => {
    await render(TABS, { imports: [UiTabBar, UiTab], componentProperties: { floating: false, label: 'Sections' } });

    expect(screen.getByRole('navigation', { name: 'Sections' })).toBeInTheDocument();
  });

  it('floats only when floating', async () => {
    await render('<nav ui-tab-bar label="A"></nav><nav ui-tab-bar label="B" [floating]="true"></nav>', {
      imports: [UiTabBar],
    });

    expect(screen.getByRole('navigation', { name: 'A' })).not.toHaveClass('absolute');
    expect(screen.getByRole('navigation', { name: 'B' })).toHaveClass('absolute', 'z-(--z-bar)');
    expect(screen.getByRole('navigation', { name: 'B' })).not.toHaveClass('relative');
    expect(screen.getByRole('navigation', { name: 'A' })).toHaveClass('relative');
  });
});

describe('UiTab', () => {
  it('marks the current tab with aria-current and the ink pill', async () => {
    await render(TABS, { imports: [UiTabBar, UiTab], componentProperties: { floating: false, label: 'Nav' } });

    const current = screen.getByRole('link', { name: 'Liste' });
    const idle = screen.getByRole('link', { name: 'Recettes' });

    expect(current).toHaveAttribute('aria-current', 'page');
    expect(current).toHaveClass('text-(--paper)', 'type-tab');
    expect(current.querySelector('[data-tab-disc]')).toHaveAttribute('aria-hidden', 'true');
    expect(idle).not.toHaveAttribute('aria-current');
    expect(idle).toHaveClass('text-(--ink)');
    expect(idle.querySelector('[data-tab-disc]')).toBeNull();
  });

  it('draws the filled icon only on the current tab', async () => {
    const { container } = await render(TABS, {
      imports: [UiTabBar, UiTab],
      componentProperties: { floating: false, label: 'Nav' },
    });

    const [liste, recettes] = Array.from(container.querySelectorAll('a')).map((link) => link.querySelector('svg'));

    expect(liste).toHaveAttribute('fill', 'currentColor');
    expect(recettes).toHaveAttribute('fill', 'none');
    expect(liste).toHaveAttribute('width', '22');
  });

  it('keeps its icon when current without a current icon', async () => {
    const { container } = await render('<a ui-tab href="/liste" label="Liste" icon="list" [current]="true"></a>', {
      imports: [UiTab],
    });

    expect(container.querySelector('svg')).toHaveAttribute('fill', 'none');
  });

  it('defaults its href to a hash', async () => {
    await render('<a ui-tab label="Liste" icon="list"></a>', { imports: [UiTab] });

    expect(screen.getByRole('link', { name: 'Liste' })).toHaveAttribute('href', '#');
  });

  it('keeps an explicit href', async () => {
    await render('<a ui-tab href="/liste" label="Liste" icon="list"></a>', { imports: [UiTab] });

    expect(screen.getByRole('link', { name: 'Liste' })).toHaveAttribute('href', '/liste');
  });
});
