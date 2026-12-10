import { Component, provideZonelessChangeDetection } from '@angular/core';

import { TranslocoService } from '@jsverse/transloco';
import { render } from '@testing-library/angular';

import { getTranslocoTestingModule } from '@shared/testing/transloco-testing';

import { injectHomeTranslate } from './home-translate';

@Component({ selector: 'app-home-translate-probe', template: '<p>{{ label() }}</p>' })
class Probe {
  readonly #translate = injectHomeTranslate();
  protected label(): string {
    return this.#translate('site.home.probe');
  }
}

describe('injectHomeTranslate', () => {
  const renderProbe = (): ReturnType<typeof render<Probe>> =>
    render(Probe, {
      imports: [
        getTranslocoTestingModule({
          langs: { en: { 'site.home.probe': 'Hello' }, fr: { 'site.home.probe': 'Bonjour' } },
        }),
      ],
      providers: [provideZonelessChangeDetection()],
    });

  it('should translate the key in the active language', async () => {
    const { container } = await renderProbe();

    expect(container).toHaveTextContent('Hello');
  });

  it('should translate again when the language changes', async () => {
    const { container, fixture } = await renderProbe();

    const service = fixture.debugElement.injector.get(TranslocoService);
    service.setActiveLang('fr');
    await fixture.whenStable();

    expect(container).toHaveTextContent('Bonjour');
  });
});
