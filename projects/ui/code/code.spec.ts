import { render, screen } from '@testing-library/angular';

import { UiCode } from './code';

describe('UiCode', () => {
  it('shows the code on the mark fill, selectable in one tap', async () => {
    await render('<code ui-code value="4F7K-2QMD-9XLT"></code>', { imports: [UiCode] });

    const code = screen.getByText('4F7K-2QMD-9XLT');

    expect(code.localName).toBe('code');
    expect(code).toHaveClass('bg-(--mark)', 'text-(--mark-ink)', 'type-title-s', 'select-all');
    expect(code).not.toHaveClass('slap');
  });

  it('slaps in when fresh', async () => {
    await render('<code ui-code value="4F7K-2QMD-9XLT" [fresh]="true"></code>', { imports: [UiCode] });

    expect(screen.getByText('4F7K-2QMD-9XLT')).toHaveClass('slap');
  });
});
