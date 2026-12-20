import { render, screen } from '@testing-library/angular';

import { UiCourseBanner } from './course-banner';

describe('UiCourseBanner', () => {
  it('is a status with the default text', async () => {
    await render('<ui-course-banner></ui-course-banner>', { imports: [UiCourseBanner] });

    expect(screen.getByRole('status')).toHaveTextContent('En course');
    expect(screen.getByRole('status')).toHaveClass('bg-(--mark)', 'shadow-(--lift)');
  });

  it('says since when', async () => {
    await render('<ui-course-banner since="12 min"></ui-course-banner>', { imports: [UiCourseBanner] });

    expect(screen.getByRole('status')).toHaveTextContent('En course depuis 12 min');
  });

  it('lets the label replace the whole text', async () => {
    await render('<ui-course-banner since="12 min" label="Courses terminées"></ui-course-banner>', {
      imports: [UiCourseBanner],
    });

    expect(screen.getByRole('status')).toHaveTextContent('Courses terminées');
    expect(screen.getByRole('status')).not.toHaveTextContent('12 min');
  });

  it('shows no avatar without a shopper', async () => {
    await render('<ui-course-banner></ui-course-banner>', { imports: [UiCourseBanner] });

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('names the shopper at the store', async () => {
    await render('<ui-course-banner shopper="Sam"></ui-course-banner>', { imports: [UiCourseBanner] });

    expect(screen.getByRole('img', { name: 'Sam est au magasin' })).toHaveClass('bg-(--paper-2)');
  });

  it('takes the shopper tone and label', async () => {
    await render(
      '<ui-course-banner shopper="Alex" shopperTone="self" shopperLabel="Alex fait les courses"></ui-course-banner>',
      { imports: [UiCourseBanner] },
    );

    expect(screen.getByRole('img', { name: 'Alex fait les courses' })).toHaveClass('bg-(--ink)');
  });
});
