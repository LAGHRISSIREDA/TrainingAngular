import { Routes } from '@angular/router';
import { TaskAdd } from './task-add/task-add';
import { TaskList } from './task-list/task-list';

export const routes: Routes = [
  { path: '', component: TaskList },
  { path: 'add', component: TaskAdd },
  { path: '**', redirectTo: '' },
];
