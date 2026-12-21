import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseworkComponent } from './coursework.component';

@Component({
  selector: 'app-foxvalley',
  templateUrl: './foxvalley.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, RouterLink, CourseworkComponent],
})
export class FoxvalleyComponent {}
