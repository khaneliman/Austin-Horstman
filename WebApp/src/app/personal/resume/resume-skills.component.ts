import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowRight } from '@ng-icons/heroicons/outline';
import {
  getAllTechnologyNames,
  getInterestedTechnologies,
  getLearnedTechnologies,
  getProficientTechnologies,
  type TechnologySkill,
} from '../../shared/data/technologies';
import { counts } from './technology/stack-trace';

const byProficiency = (a: TechnologySkill, b: TechnologySkill) => (b.skillLevel ?? 0) - (a.skillLevel ?? 0);

@Component({
  selector: 'app-resume-skills',
  templateUrl: './resume-skills.component.html',
  styleUrl: './resume-skills.component.scss',
  imports: [RouterLink, NgIcon],
  providers: [provideIcons({ heroArrowRight })],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumeSkillsComponent {
  protected readonly technologyCount = getAllTechnologyNames().length;
  protected readonly projectCounts = counts;
  protected readonly levels = [1, 2, 3, 4, 5] as const;
  protected readonly skillGroups = [
    { title: 'Proficient', skills: getProficientTechnologies().sort(byProficiency) },
    { title: 'Learned', skills: getLearnedTechnologies().sort(byProficiency) },
    { title: 'Interested', skills: getInterestedTechnologies() },
  ];
}
