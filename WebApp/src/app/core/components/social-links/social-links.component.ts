import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { bootstrapLinkedin } from '@ng-icons/bootstrap-icons';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { simpleFacebook, simpleGithub, simpleGitlab, simpleInstagram, simpleX } from '@ng-icons/simple-icons';
import { SocialLinksService } from '../../services/social-links.service';

@Component({
  imports: [NgIconComponent],
  selector: 'app-social-links',
  templateUrl: './social-links.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideIcons({
      simpleFacebook,
      simpleX,
      simpleInstagram,
      simpleGithub,
      simpleGitlab,
      bootstrapLinkedin,
    }),
  ],
})
export class SocialLinksComponent {
  readonly location = input.required<'nav' | 'footer'>();
  private readonly service = inject(SocialLinksService);
  protected readonly links = computed(() =>
    this.location() === 'nav' ? this.service.getNavSocialLinks() : this.service.getSocialLinks()
  );
}
