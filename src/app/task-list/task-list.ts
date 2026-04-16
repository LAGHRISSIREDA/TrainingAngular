import { Component, OnInit, inject } from '@angular/core';
import { TasksService } from '../tasks';
import { TaskItem } from '../task-item/task-item';

@Component({
  selector: 'app-task-list',
  imports: [TaskItem],
  templateUrl: './task-list.html',
  styleUrl: './task-list.css',
})
export class TaskList implements OnInit {
  protected readonly tasksService = inject(TasksService);

  ngOnInit(): void {
    this.tasksService.loadTasks();
  }

  onDelete(id: string): void {
    this.tasksService.deleteTask(id).subscribe();
  }
}
