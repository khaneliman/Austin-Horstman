import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PERSONAL_PROFILE } from '../../../shared/data/profile';
import { DialogService } from '../../../shared/services/dialog.service';
import { SocialLinksComponent } from '../social-links/social-links.component';

@Component({
  imports: [RouterLink, SocialLinksComponent],
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  protected readonly dialogs = inject(DialogService);
  protected readonly name = PERSONAL_PROFILE.name;
  protected readonly currentYear = new Date().getFullYear();
}
