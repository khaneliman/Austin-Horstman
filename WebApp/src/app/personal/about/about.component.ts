import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { getPersonalProfile } from '../../shared/data/profile';

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss',
  imports: [NgOptimizedImage, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutComponent {
  protected readonly profile = getPersonalProfile();
  protected readonly principles = [
    {
      title: 'Make migrations measurable',
      description:
        'I care about preserving behavior, reducing licensing or operational drag, and making progress visible enough for stakeholders to trust the path.',
    },
    {
      title: 'Choose durable architecture',
      description:
        'The best system is usually the one a team can understand, test, deploy, and safely change after the initial implementation is over.',
    },
    {
      title: 'Improve the developer loop',
      description:
        'Open-source maintenance, reproducible environments, and AI-assisted workflows all point at the same goal: less friction between intent and shipped work.',
    },
  ];
}
