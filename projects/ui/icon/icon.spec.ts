import { render } from '@testing-library/angular';

import { ICON_NAMES, type IconName, UiIcon } from './icon';

const svgOf = (container: Element): SVGElement => container.querySelector('svg') as SVGElement;

describe('UiIcon', () => {
  it('draws a decorative 24px svg by default', async () => {
    const { container } = await render('<ui-icon name="plus" />', { imports: [UiIcon] });

    const svg = svgOf(container);

    expect(svg).toHaveAttribute('width', '24');
    expect(svg).toHaveAttribute('height', '24');
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('strokes a glyph in currentColor with the width of the glyph', async () => {
    const { container } = await render('<ui-icon name="check" />', { imports: [UiIcon] });

    const svg = svgOf(container);

    expect(svg).toHaveAttribute('fill', 'none');
    expect(svg).toHaveAttribute('stroke', 'currentColor');
    expect(svg).toHaveAttribute('stroke-width', '3.4');
    expect(svg).toHaveAttribute('stroke-linecap', 'round');
    expect(svg).toHaveAttribute('stroke-linejoin', 'round');
  });

  it('fills a filled glyph without any stroke', async () => {
    const { container } = await render('<ui-icon name="list-filled" />', { imports: [UiIcon] });

    const svg = svgOf(container);

    expect(svg).toHaveAttribute('fill', 'currentColor');
    expect(svg).not.toHaveAttribute('stroke');
    expect(svg).not.toHaveAttribute('stroke-width');
  });

  it('takes the size and the stroke width of the consumer', async () => {
    const { container } = await render('<ui-icon name="plus" [size]="40" [strokeWidth]="5" />', {
      imports: [UiIcon],
    });

    const svg = svgOf(container);

    expect(svg).toHaveAttribute('width', '40');
    expect(svg).toHaveAttribute('stroke-width', '5');
  });

  it('draws circles as well as paths', async () => {
    const { container } = await render('<ui-icon name="search" />', { imports: [UiIcon] });

    expect(container.querySelector('circle')).toHaveAttribute('r', '6.5');
    expect(container.querySelector('path')).toHaveAttribute('d', 'm16 16 4.5 4.5');
  });

  it('draws rects', async () => {
    const { container } = await render('<ui-icon name="list" />', { imports: [UiIcon] });

    expect(container.querySelector('rect')).toHaveAttribute('rx', '2.5');
  });

  it.each<IconName>(ICON_NAMES)('draws at least one shape for %s', async (name) => {
    const { container } = await render('<ui-icon [name]="name" />', {
      imports: [UiIcon],
      componentProperties: { name },
    });

    expect(svgOf(container).querySelectorAll('path, circle, rect').length).toBeGreaterThan(0);
  });

  it('renders nothing for an unknown name', async () => {
    const { container } = await render('<ui-icon [name]="name" />', {
      imports: [UiIcon],
      componentProperties: { name: 'unknown' as IconName },
    });

    expect(container.querySelector('svg')).toBeNull();
  });
});
