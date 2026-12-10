import { inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';

import { TranslocoService } from '@jsverse/transloco';
import { filter, merge } from 'rxjs';

export const injectHomeTranslate = (): ((key: string) => string) => {
  const transloco = inject(TranslocoService);
  const revision = toSignal(
    merge(transloco.langChanges$, transloco.events$.pipe(filter((event) => event.type === 'translationLoadSuccess'))),
    { initialValue: null },
  );

  return (key) => {
    revision();
    return transloco.translate(key);
  };
};
