# Résumé pédagogique — Angular (projet Task Manager)

**Public :** débutant  
**Projet :** application de gestion de tâches (liste, ajout, suppression, marquer terminé)  
**Stack :** Angular 21, TypeScript, standalone components, signals, HttpClient, routing

---

## 1. Qu’est-ce qu’Angular ?

Angular est un **framework** pour construire des **SPA** (Single Page Applications) : une seule page HTML est chargée, puis le JavaScript met à jour l’écran sans recharger toute la page.

**Idées clés :**

| Concept | Rôle |
|--------|------|
| **Composant** | Une brique UI = classe TypeScript + template HTML + styles |
| **Service** | Logique réutilisable (données, appels HTTP), injecté où besoin |
| **Binding** | Lier données (TypeScript) et vue (HTML) : `{{ }}`, `[prop]`, `(event)` |
| **Routing** | Associer une URL à un composant (`/`, `/add`) |
| **Injection de dépendances** | Angular fournit les services automatiquement (`inject()` ou constructeur) |

**Exemple minimal de composant (standalone) :**

```typescript
import { Component } from '@angular/core';

@Component({
  selector: 'app-exemple',
  standalone: true,
  template: `<p>{{ message }}</p>`,
})
export class Exemple {
  message = 'Bonjour';
}
```

---

## 2. Installation et création du projet (équivalent TP 1–2)

1. **Node.js** installé (`node -v`, `npm -v`).
2. **Angular CLI** : `npm install -g @angular/cli` (ou `npx @angular/cli`).
3. **Créer l’app** : `ng new angular-training` — CSS, sans SSR si le support le demande.
4. **Lancer** : `npm run start` → navigateur sur `http://localhost:4200`.

**Fichiers importants :**

- `src/index.html` : contient `<app-root></app-root>` (point d’ancrage).
- `src/main.ts` : démarre l’application (`bootstrapApplication`).
- `src/app/app.config.ts` : configuration globale (`provideRouter`, `provideHttpClient`, etc.).
- `angular.json` : build, assets, styles.

---

## 3. Structure de notre application

```
src/app/
  models/task.model.ts    → type Task + createTaskId()
  tasks.ts                  → TasksService (données + HTTP)
  app.ts / app.html         → racine : layout
  app.routes.ts             → définition des routes
  header/                   → titre + menu
  layout/                   → en-tête + zone des pages
  task-list/                → liste des tâches
  task-add/                 → formulaire d’ajout
  task-item/                → une ligne / carte tâche
```

**Flux utilisateur :**

1. L’utilisateur arrive sur `/` → `TaskList` affiche les tâches.
2. Clic sur « Ajouter » → `/add` → `TaskAdd` avec formulaire.
3. Après ajout → navigation vers `/` avec liste mise à jour.

---

## 4. Modèle de données : `Task` et l’identifiant `id`

**Pourquoi un `id` en `string` ?**

- En **local**, on génère un identifiant unique avec le navigateur : `crypto.randomUUID()` (format UUID).
- Avec une **API** (Mockoon, TP 17), le serveur renvoie souvent un **UUID** sous forme de chaîne.

**Exemple de type :**

```typescript
export type Task = {
  id: string;
  title: string;
  desc: string;
  date: string;
  done: boolean;
};

export function createTaskId(): string {
  return crypto.randomUUID();
}
```

**Règle :** on repère une tâche par **`task.id`**, pas par sa position dans le tableau (plus fiable après ajout/suppression ou sync API).

---

## 5. Composants créés (équivalent TP 3–4, 13)

### 5.1 Header (`app-header`)

- Affiche le **titre** (« Task manager »).
- Contient la **navigation** avec `routerLink` vers `/` et `/add`.

**Exemple de lien de navigation :**

```html
<a routerLink="/" routerLinkActive="active-link">Liste</a>
```

### 5.2 Layout (`app-layout`)

- Encadre la page : header + `<router-outlet />` où Angular insère le composant de la route active.

### 5.3 TaskList, TaskAdd, TaskItem

- **TaskList** : charge les données via le service, boucle `@for` sur les tâches.
- **TaskAdd** : champs titre / description / date, bouton qui appelle le service puis `router.navigate(['/'])`.
- **TaskItem** : reçoit une **tâche** en **input** ; boutons terminer / supprimer.

**Communication parent → enfant (input) :**

```typescript
task = input.required<Task>();
```

**Enfant → parent (output) :**

```typescript
deleteTask = output<string>();
```

```html
<app-task-item [task]="task" (deleteTask)="onDelete($event)" />
```

---

## 6. Binding (rappel cours)

| Syntaxe | Nom | Exemple |
|---------|-----|---------|
| `{{ expr }}` | Interpolation | `{{ title }}` |
| `[prop]="expr"` | Propriété | `[value]="defaultTitle"` |
| `(event)="handler()"` | Événement | `(click)="addTask(...)"` |
| `#ref` | Référence template | `#taskTitle` puis `taskTitle.value` |

---

## 7. Control flow dans les templates (Angular 17+)

Remplacement recommandé de `*ngFor` / `*ngIf` :

```html
@for (task of tasksService.tasks(); track task.id) {
  <app-task-item [task]="task" />
} @empty {
  <li>Aucune tâche.</li>
}
```

**`track task.id`** : aide Angular à identifier chaque ligne pour des mises à jour efficaces.

---

## 8. Service `TasksService` (équivalent TP 15 + 17)

**Rôles :**

- Centraliser les **tâches** (ici un **signal** `tasks` pour la réactivité, adapté à Angular **sans Zone.js**).
- Exposer **GET / POST / DELETE** vers `http://localhost:3000/tasks` quand l’API tourne.
- En cas d’**erreur réseau**, comportement de **secours** (liste locale ou données initiales).

**Injection :**

```typescript
private readonly http = inject(HttpClient);
private readonly tasksWritable = signal<Task[]>([]);
readonly tasks = this.tasksWritable.asReadonly();
```

**Pourquoi un signal ?**  
En zoneless, mettre à jour une simple variable dans un `subscribe()` ne rafraîchit pas toujours la vue. Un **signal** mis à jour notifie Angular correctement.

**Exemple d’appel HTTP typique :**

```typescript
this.http.get<Task[]>(API_URL).pipe(
  tap((list) => this.tasksWritable.set(list)),
  catchError(() => { /* secours */ return of([]); }),
);
```

---

## 9. Routing (équivalent TP 16)

**`app.routes.ts` :**

```typescript
export const routes: Routes = [
  { path: '', component: TaskList },
  { path: 'add', component: TaskAdd },
  { path: '**', redirectTo: '' },
];
```

- **`path: ''`** : page d’accueil.
- **`router-outlet`** dans le layout : affiche `TaskList` ou `TaskAdd` selon l’URL.

---

## 10. HttpClient (TP 17)

1. **`provideHttpClient()`** dans `app.config.ts`.
2. **`HttpClient`** injecté dans le service.
3. **`get` / `post` / `delete`** retournent des **Observables** → on souscrit dans les composants ou on enchaîne avec `pipe` (`tap`, `switchMap`, `catchError`).

**Mock API (support cours) :**

```bash
npm i -D @mockoon/cli
npx mockoon-cli start -d https://raw.githubusercontent.com/255kb/trainings/refs/heads/main/angular-mock.json
```

API sur `http://localhost:3000/tasks`.

---

## 11. Pipes (TP 12)

Transformation dans le template :

```html
{{ task().title | titlecase }}
{{ task().date | date: 'dd MMM yyyy' }}
```

Les pipes `DatePipe` et `TitleCasePipe` sont importés dans le composant qui les utilise (standalone).

---

## 12. Styles (cartes, navigation, titre)

- **Variables CSS** globales (`:root`) : couleurs, ombres, rayons.
- **Header** : titre **centré**, **ombre portée** sur le texte, **carte** blanche avec ombre.
- **Navigation** : liens en **pilules**, état actif avec dégradé.
- **Listes / formulaire / tâches** : aspect **carte** (fond blanc, `border-radius`, `box-shadow`).

---

## 13. Récapitulatif des commandes utiles

| Action | Commande |
|--------|----------|
| Installer les dépendances | `npm install` |
| Serveur de dev | `npm run start` |
| Build production | `npm run build` |
| Générer un composant | `ng generate component nom` |
| Générer un service | `ng generate service nom` |

---

## 14. Ce que vous avez appris concrètement

1. Créer et structurer une **app Angular moderne** (standalone).
2. Définir un **modèle TypeScript** et des **ids** stables (`string` + UUID).
3. **Composer** l’UI avec plusieurs composants et **passer des données** (input/output).
4. Utiliser un **service** + **injection** pour la logique métier et HTTP.
5. Configurer le **routeur** et la **navigation**.
6. Lier **template** et **logique** (binding, `@for`, pipes).
7. Gérer l’**état réactif** avec des **signals** dans un contexte zoneless.
8. Appliquer une **mise en forme** cohérente (cartes, navigation).

---

*Document généré pour accompagner le projet « angular-training » — Task Manager.*
