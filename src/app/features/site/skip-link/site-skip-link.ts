import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TranslocoPipe } from '@jsverse/transloco';

import { MAIN_ID } from '../main-id';

@Component({
  selector: 'app-site-skip-link',
  imports: [RouterLink, TranslocoPipe],
  templateUrl: './site-skip-link.html',
  styleUrl: './site-skip-link.css',
})
export class SiteSkipLink {
  readonly #document = inject(DOCUMENT);

  protected readonly fragment = MAIN_ID;

  protected focusMain(): void {
    this.#document.getElementById(MAIN_ID)?.focus();
  }
}
