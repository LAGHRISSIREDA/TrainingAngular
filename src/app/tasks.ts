import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, of, switchMap, tap } from 'rxjs';
import { Task, createTaskId } from './models/task.model';

const API_URL = 'http://localhost:3000/tasks';

function seedTasks(): Task[] {
  return [
    {
      id: createTaskId(),
      title: 'Première tâche',
      desc: 'Exemple du support',
      date: new Date().toISOString().slice(0, 10),
      done: false,
    },
  ];
}

@Injectable({
  providedIn: 'root',
})
export class TasksService {
  private readonly http = inject(HttpClient);

  private readonly tasksWritable = signal<Task[]>([]);
  readonly tasks = this.tasksWritable.asReadonly();

  /** GET puis mise à jour du signal (secours local si l’API est coupée). */
  loadTasks(): void {
    this.getTasks$().subscribe();
  }

  getTasks$(): Observable<Task[]> {
    return this.http.get<Task[]>(API_URL).pipe(
      tap((list) => this.tasksWritable.set(list)),
      catchError(() => {
        this.tasksWritable.set(seedTasks());
        return of(this.tasksWritable());
      }),
    );
  }

  /**
   * POST puis re-GET pour refléter l’état serveur.
   * Sans API : on ajoute la tâche avec un id aléatoire.
   */
  addTask(partial: Omit<Task, 'id'> & { id?: string }): Observable<Task[]> {
    const body: Task = {
      id: partial.id ?? createTaskId(),
      title: partial.title,
      desc: partial.desc,
      date: partial.date,
      done: partial.done ?? false,
    };
    return this.http.post<Task>(API_URL, body).pipe(
      switchMap(() => this.http.get<Task[]>(API_URL)),
      tap((list) => this.tasksWritable.set(list)),
      catchError(() => {
        this.tasksWritable.update((current) => [...current, body]);
        return of(this.tasksWritable());
      }),
    );
  }

  deleteTask(id: string): Observable<Task[]> {
    return this.http.delete(`${API_URL}/${id}`).pipe(
      switchMap(() => this.http.get<Task[]>(API_URL)),
      tap((list) => this.tasksWritable.set(list)),
      catchError(() => {
        this.tasksWritable.update((current) => current.filter((t) => t.id !== id));
        return of(this.tasksWritable());
      }),
    );
  }

  toggleTaskDone(id: string): void {
    this.tasksWritable.update((current) =>
      current.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );
  }
}
