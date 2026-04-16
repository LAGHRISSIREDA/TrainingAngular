# Guide Angular pour débutants — concepts + exemples (projet Task Manager)

**Objectif :** comprendre **ce qu’est Angular**, **à quoi servent les pièces du puzzle**, et voir **un petit extrait de code** pour chaque idée.  
**Projet fil rouge :** une app de **tâches** (liste, ajout, suppression, terminé), comme dans le support 1kB.

---

# Partie A — Angular, c’est quoi exactement ?

## A1. Framework, pas une simple librairie

- Une **librairie** (ex. une lib pour des graphiques) : vous l’appelez dans *votre* code quand vous voulez.
- Un **framework** comme Angular : il **structure** toute l’application (organisation des fichiers, cycle de vie des écrans, navigation, injection de services). Vous **remplissez** les cases (composants, routes, services) selon ses règles.

**En une phrase :** Angular vous aide à construire une **application web** où l’interface se met à jour **sans recharger la page** à chaque clic, en gardant le code **organisé** et **testable**.

## A2. SPA (Single Page Application)

| Site « classique » (multi-pages) | SPA (Angular, React, Vue…) |
|----------------------------------|-----------------------------|
| Chaque lien charge une **nouvelle page HTML** depuis le serveur. | On charge **une fois** `index.html` + le bundle JavaScript. |
| Le serveur renvoie souvent du HTML **déjà prêt**. | Le serveur renvoie souvent du **JSON** ; le **navigateur** met à jour le DOM. |

**Exemple concret :** dans Gmail ou Google Maps, vous restez sur la même « page » : le contenu change sans flash blanc complet. Angular sert à **fabriquer** ce type d’expérience.

## A3. Pourquoi Angular impose TypeScript

Angular est écrit pour **TypeScript** (JavaScript + types). Les types aident à :

- attraper des erreurs **avant** l’exécution (ex. passer un `string` là où un `number` est attendu) ;
- **autocomplétion** dans l’éditeur ;
- documenter **ce qu’est** une `Task` (titre, date, etc.).

**Petit exemple sans Angular (TypeScript pur) :**

```typescript
type Task = { title: string; done: boolean };

function line(t: Task): string {
  return `${t.title} — ${t.done ? 'fait' : 'à faire'}`;
}
```

Ici, `Task` décrit la **forme** du données. Angular utilise la même idée partout dans l’app.

## A4. Les piliers du framework (vue d’ensemble)

| Pilier | Rôle |
|--------|------|
| **Composants** | Une **brique d’interface** : logique + HTML + CSS. |
| **Templates** | Le HTML qui **parle** à Angular (bindings, boucles, conditions). |
| **Services** | Logique **partagée** (API, état métier) injectée là où besoin. |
| **Routing** | Associer une **URL** (`/add`) à un **composant** (formulaire). |
| **Injection de dépendances** | Angular **crée** et **fournit** les services (vous ne faites pas `new MyService()` partout). |

---

# Partie B — Chaque concept, avec un mini-exemple

## B1. Composant : la brique de base

Un composant = **une classe TypeScript** décorée avec `@Component` + **un template** (HTML) + **optionnellement** du CSS.

**Exemple minimal (standalone, Angular moderne) :**

```typescript
import { Component } from '@angular/core';

@Component({
  selector: 'app-hello',
  standalone: true,
  template: `<p>{{ message }}</p>`,
})
export class Hello {
  message = 'Bonjour Angular';
}
```

**À retenir :**

- `selector: 'app-hello'` → vous placez `<app-hello></app-hello>` dans un autre template.
- `standalone: true` → pas besoin de `NgModule` pour ce composant (démarage courant en v17+).
- `{{ message }}` → **interpolation** : affiche la valeur de `message` dans le HTML.

**Dans le navigateur :** le `<p>` affiche `Bonjour Angular`.

---

## B2. Interpolation `{{ }}`

Affiche une **expression** liée au composant.

```html
{{ title }}
{{ 1 + 1 }}
{{ user().name }}
```

**Règle :** l’expression est évaluée dans le **contexte du composant** (propriétés et méthodes **publiques**).

---

## B3. Binding de propriété `[property]="..."`

Vous **passez une valeur** du TypeScript vers une **propriété** du DOM ou d’un composant enfant.

```html
<!-- Valeur dynamique du placeholder -->
<input [placeholder]="hint" />

<!-- Image dont l'URL vient du composant -->
<img [src]="logoUrl" alt="Logo" />
```

**Sans crochets** : `src="logoUrl"` serait une **chaîne littérale** `"logoUrl"`, pas la variable.

---

## B4. Binding d’événement `(event)="..."`

Écoute un événement DOM (ou custom) et appelle une **méthode** du composant.

```html
<button type="button" (click)="save()">Enregistrer</button>
```

```typescript
export class Form {
  save(): void {
    console.log('clic enregistrer');
  }
}
```

**`$event`** : contient l’objet événement (ex. `MouseEvent`).

```html
<button (click)="logCoords($event)">Clique</button>
```

```typescript
logCoords(event: MouseEvent): void {
  console.log(event.clientX, event.clientY);
}
```

---

## B5. Référence de template `#nom`

Pour lire la valeur d’un `<input>` sans formulaire réactif au début du cours :

```html
<input #email type="email" />
<button (click)="send(email.value)">Envoyer</button>
```

`#email` = variable **locale au template** qui pointe vers l’élément DOM.

---

## B6. Control flow : `@if`, `@for` (Angular 17+)

Remplacent les anciennes directives `*ngIf` / `*ngFor` (toujours possibles, mais le nouveau flux est plus lisible).

**Condition :**

```html
@if (isLoggedIn()) {
  <p>Bienvenue</p>
} @else {
  <p>Connectez-vous</p>
}
```

**Boucle avec `track` obligatoire :**

```html
<ul>
  @for (item of items(); track item.id) {
    <li>{{ item.label }}</li>
  } @empty {
    <li>Liste vide</li>
  }
</ul>
```

**Pourquoi `track item.id` ?** Angular sait **quelle ligne** correspond à quelle donnée quand la liste change (performances + animations correctes).

---

## B7. Communication parent ↔ enfant : `@Input` / `input()` et `@Output` / `output()`

**Parent** envoie un **input** vers l’enfant :

```typescript
// enfant
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-badge',
  standalone: true,
  template: `<span>{{ label() }}</span>`,
})
export class Badge {
  label = input.required<string>();
}
```

```html
<!-- parent -->
<app-badge [label]="'Urgent'" />
```

**Enfant** envoie un **événement** au parent :

```typescript
// enfant
import { Component, output } from '@angular/core';

@Component({
  selector: 'app-pick',
  standalone: true,
  template: `<button (click)="chosen.emit('A')">Choisir A</button>`,
})
export class Pick {
  chosen = output<string>();
}
```

```html
<!-- parent -->
<app-pick (chosen)="onPick($event)" />
```

---

## B8. Service + injection de dépendances

Un **service** = classe avec `@Injectable`, souvent `providedIn: 'root'` pour **une seule instance** dans toute l’app.

```typescript
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CounterService {
  private count = 0;

  increment(): number {
    this.count += 1;
    return this.count;
  }
}
```

**Utilisation dans un composant (fonction `inject`, moderne) :**

```typescript
import { Component, inject } from '@angular/core';
import { CounterService } from './counter.service';

@Component({
  standalone: true,
  template: `<button (click)="click()">{{ n }}</button>`,
})
export class Ui {
  private counter = inject(CounterService);
  n = 0;

  click(): void {
    this.n = this.counter.increment();
  }
}
```

**Pourquoi ne pas faire `new CounterService()` ?**  
Pour que Angular gère **une** instance, les **tests** puissent remplacer le service par un faux, et les **dépendances** restent explicites.

---

## B9. Routing : URL → composant

**Déclaration des routes** (`app.routes.ts`) :

```typescript
import { Routes } from '@angular/router';
import { Home } from './home/home';
import { About } from './about/about';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'about', component: About },
  { path: '**', redirectTo: '' },
];
```

**Dans le template** : `<router-outlet />` = **emplacement** où Angular affiche le composant de la route active.

**Navigation déclarative :**

```html
<a routerLink="/about">À propos</a>
```

**Navigation programmatique :**

```typescript
import { Router } from '@angular/router';
import { inject } from '@angular/core';

const router = inject(Router);
router.navigate(['/about']);
```

---

## B10. HttpClient et Observables (aperçu)

Les appels HTTP en Angular retournent un **`Observable`** (RxJS) : un **flux** qui peut émettre une valeur puis se terminer.

**Configuration minimale** (`app.config.ts`) :

```typescript
import { provideHttpClient } from '@angular/common/http';

export const appConfig = {
  providers: [provideHttpClient()],
};
```

**Service :**

```typescript
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

type User = { id: number; name: string };

@Injectable({ providedIn: 'root' })
export class UserApi {
  private http = inject(HttpClient);

  getAll(): Observable<User[]> {
    return this.http.get<User[]>('https://api.example.com/users');
  }
}
```

**Composant (souscription simple) :**

```typescript
ngOnInit(): void {
  this.userApi.getAll().subscribe((users) => {
    console.log(users);
  });
}
```

**Astuce débutant :** dans les templates, le **pipe `async`** peut souscrire pour vous (et se désabonne à la destruction). Avec les **signals** mis à jour dans le service, on peut aussi exposer `tasks()` directement dans le template.

---

## B11. Signals (réactivité simple)

Un **signal** est une valeur **réactive** : quand elle change, Angular peut mettre à jour le template.

```typescript
import { Component, signal, computed } from '@angular/core';

@Component({
  standalone: true,
  template: `
    <p>Compteur : {{ count() }}</p>
    <button (click)="increment()">+1</button>
  `,
})
export class Counter {
  count = signal(0);

  increment(): void {
    this.count.update((v) => v + 1);
  }
}
```

**Double** : `count()` pour **lire** (dans le template ou en TS). `set` / `update` pour **écrire**.

**Pourquoi c’est important en Angular récent (zoneless) :** sans Zone.js, la mise à jour de l’écran doit passer par des mécanismes **connus** d’Angular (signals, événements, async pipe, etc.).

---

## B12. Pipes (formatage dans le template)

Un **pipe** transforme une valeur pour l’affichage.

```html
{{ 'hello world' | titlecase }}
{{ prix | currency: 'EUR' }}
{{ dateIso | date: 'dd/MM/yyyy' }}
```

**Important :** en standalone, importez le pipe (ex. `DatePipe`, `TitleCasePipe`) dans le `imports` du composant.

---

# Partie C — Comment notre projet Task Manager utilise tout ça

## C1. Modèle `Task`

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

- **`id`** : identifiant **stable** (UUID navigateur ou renvoyé par l’API Mockoon).
- **Ne pas** se fier à l’**index** dans le tableau après suppressions ou sync serveur.

## C2. Découpage des composants

| Composant | Rôle |
|-----------|------|
| `App` | Racine : contient le `Layout`. |
| `Layout` | Header + `<router-outlet />` pour les pages. |
| `Header` | Titre + liens `routerLink` vers `/` et `/add`. |
| `TaskList` | Charge les tâches, boucle `@for` sur `tasksService.tasks()`. |
| `TaskAdd` | Formulaire `addTask` + `router.navigate(['/'])` après ajout. |
| `TaskItem` | `input` `task`, boutons terminé / supprimer, `output` `deleteTask`. |

## C3. Service `TasksService`

- **HttpClient** pour `GET/POST/DELETE` sur `http://localhost:3000/tasks`.
- **Signal** `tasks` pour la liste : la vue se met à jour quand le signal change.
- **`catchError`** : si l’API n’est pas lancée, données de secours pour continuer à apprendre sans Mockoon.

## C4. Fichiers de démarrage utiles à connaître

| Fichier | Rôle |
|---------|------|
| `index.html` | `<app-root>` : montage de l’app. |
| `main.ts` | `bootstrapApplication(App, appConfig)`. |
| `app.config.ts` | `provideRouter`, `provideHttpClient`, etc. |
| `app.routes.ts` | Tableau `Routes`. |

---

# Partie D — Commandes CLI utiles

| Besoin | Commande |
|--------|----------|
| Installer les paquets | `npm install` |
| Lancer le serveur de dev | `npm run start` |
| Créer un composant | `ng generate component nom` |
| Créer un service | `ng generate service nom` |
| Build de production | `npm run build` |

---

# Partie E — Pièges fréquents (débutants)

1. **Oublier `imports`** dans `@Component` (standalone) : le template ne reconnaît pas `*`, `RouterLink`, `DatePipe`, etc.
2. **Oublier `track`** dans `@for` → erreur de compilation.
3. **Penser que `Observable` = `Promise`** : HTTP est **lazy** ; sans `subscribe` (ou pipe async / opérateurs), la requête **ne part pas** (selon le cas).
4. **Mettre à jour un simple tableau** sans signal / sans détection adaptée en zoneless → l’écran ne se rafraîchit pas toujours.

---

# Synthèse en une page

**Angular** = framework pour **SPAs** structurées en **composants**, avec **services** injectables, **routing** par URL, **HTTP** typé, et **réactivité** moderne (**signals** + templates).  
**Votre projet** applique ces idées avec : **types TypeScript** (`Task`), **UI découpée** (liste / formulaire / ligne), **navigation** (`/`, `/add`), **état** via **service + signal**, et **API** optionnelle (Mockoon).

---

*Document d’accompagnement — projet « angular-training » — Task Manager. À combiner avec la doc officielle : [angular.dev](https://angular.dev).*
