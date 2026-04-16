import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TasksService } from '../tasks';

@Component({
  selector: 'app-task-add',
  imports: [],
  templateUrl: './task-add.html',
  styleUrl: './task-add.css',
})
export class TaskAdd {
  private readonly tasksService = inject(TasksService);
  private readonly router = inject(Router);

  readonly defaultTitle = 'New task';

  addTask(title: string, desc: string, date: string): void {
    this.tasksService
      .addTask({ title, desc, date, done: false })
      .subscribe(() => this.router.navigate(['/']));
  }
}
