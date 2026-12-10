import { Component, input } from '@angular/core';

import { JrLogoTile } from '@joanroucoux/jr-ui/logo-tile';

import type { Experience } from '../experiences';

@Component({
  selector: 'app-site-home-experience-logo',
  imports: [JrLogoTile],
  templateUrl: './site-home-experience-logo.html',
  styleUrl: './site-home-experience-logo.css',
})
export class SiteHomeExperienceLogo {
  readonly logo = input.required<Experience['logo']>();
  readonly label = input.required<string>();
}
