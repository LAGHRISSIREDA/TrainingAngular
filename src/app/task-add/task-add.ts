import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TasksService } from '../tasks';

@Component({
  selector: 'app-task-add',
  imports: [ReactiveFormsModule],
  templateUrl: './task-add.html',
  styleUrl: './task-add.css',
})
export class TaskAdd {
  private readonly tasksService = inject(TasksService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    title: ['New task', Validators.required],
    desc: ['', Validators.required],
    date: ['', Validators.required],
    done: [false],
  });

  addTask(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.tasksService
      .addTask(this.form.getRawValue())
      .subscribe(() => this.router.navigate(['/']));
  }
}