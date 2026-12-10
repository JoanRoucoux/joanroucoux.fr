import { techItems } from './tech-items';

describe('techItems', () => {
  const translate = (key: string): string => `translated:${key}`;

  it('should keep the label and the icon of a tech that has them', () => {
    expect(techItems(['angular'], translate)).toEqual([
      { id: 'angular', label: 'Angular', icon: 'angular', core: true },
    ]);
  });

  it('should translate the label of a tech without one and leave its icon out', () => {
    expect(techItems(['hexagonal'], translate)).toEqual([
      { id: 'hexagonal', label: 'translated:site.home.tech.hexagonal', icon: undefined, core: false },
    ]);
  });

  it('should flag the core stack only', () => {
    expect(techItems(['angular', 'react', 'java', 'springBoot', 'kafka'], translate).map((item) => item.core)).toEqual([
      true,
      false,
      true,
      true,
      true,
    ]);
  });
});
