import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PERSONAL_PROFILE } from '../../../shared/data/profile';
import { ShortcutsHelpService } from '../../../shared/services/shortcuts-help.service';
import { SocialLinksComponent } from '../social-links/social-links.component';

@Component({
  imports: [RouterLink, SocialLinksComponent],
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  protected readonly name = PERSONAL_PROFILE.name;
  protected readonly shortcuts = inject(ShortcutsHelpService);
  protected readonly currentYear = new Date().getFullYear();
}
