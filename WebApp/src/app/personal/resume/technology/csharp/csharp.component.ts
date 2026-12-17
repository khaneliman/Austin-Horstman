import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { professionalCards } from '../../../../projects/catalogue/catalogue';
import { ProjectListComponent } from '../../../../projects/catalogue/project-list.component';

@Component({
  selector: 'app-csharp',
  templateUrl: './csharp.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ProjectListComponent],
})
export class CsharpComponent {
  protected readonly projects = professionalCards.filter((project) => project.technologies.includes('C#'));
}
