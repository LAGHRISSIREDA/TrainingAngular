import { DatePipe, TitleCasePipe } from '@angular/common';
import { Component, inject, input, output } from '@angular/core';
import type { Task } from '../models/task.model';
import { TasksService } from '../tasks';

@Component({
  selector: 'app-task-item',
  imports: [DatePipe, TitleCasePipe],
  templateUrl: './task-item.html',
  styleUrl: './task-item.css',
})
export class TaskItem {
  private readonly tasksService = inject(TasksService);

  task = input.required<Task>();
  deleteTask = output<string>();

  toggleDone(): void {
    this.tasksService.toggleTaskDone(this.task().id);
  }

  emitDelete(): void {
    this.deleteTask.emit(this.task().id);
  }
}
