import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectListComponent } from '../../../../shared/components/project-list/project-list.component';
import { professionalCards } from '../../../../shared/data/catalogue';

@Component({
  selector: 'app-csharp',
  templateUrl: './csharp.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ProjectListComponent],
})
export class CsharpComponent {
  protected readonly projects = professionalCards.filter((project) => project.technologies.includes('C#'));
}
