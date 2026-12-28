# Bank Complaint Management

**Français** | [English](#english-version)

![Angular](https://img.shields.io/badge/Angular-17.3-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript&logoColor=white)
![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)

## Version française

> Frontend Angular pour la gestion des réclamations bancaires, avec des parcours adaptés aux clients, aux agents et aux administrateurs.

## Présentation

Bank Complaint Management est une application web destinée à centraliser le dépôt, le suivi et le traitement des réclamations bancaires. L'interface propose une expérience différente selon le rôle de l'utilisateur et applique les autorisations directement dans la navigation Angular.

Ce dépôt contient le **frontend Angular**. L'API backend, la base de données et les services d'infrastructure sont externes à ce dépôt.

## Fonctionnalités

### Authentification et sécurité applicative

- Connexion et inscription.
- Gestion du JWT et du refresh token.
- Ajout automatique du bearer token aux requêtes HTTP.
- Renouvellement automatique du token après une réponse `401`.
- Déconnexion via l'API et nettoyage du stockage local.
- Protection des routes par authentification et par rôle.

### Parcours client

- Création d'une réclamation avec un parcours par étapes.
- Consultation des réclamations du client connecté.
- Consultation des détails et de l'historique selon les écrans disponibles.
- Ajout de messages liés à une réclamation, avec pièces jointes si nécessaire.
- Accès au profil et aux notifications.

### Parcours agent

- Consultation des réclamations assignées.
- Consultation du détail d'une réclamation.
- Mise à jour du statut et de la priorité.
- Rejet d'une réclamation avec motif.
- Transfert vers un service.
- Ajout de messages liés à une réclamation, avec pièces jointes si nécessaire.
- Accès au profil et aux notifications.

### Parcours administrateur

- Accès au dashboard administrateur.
- Gestion des utilisateurs.
- Accès aux notifications.

## Architecture fonctionnelle

```mermaid
flowchart TD
    A[Utilisateur] --> B{Authentification}
    B -->|Non authentifie| C[Auth: connexion / inscription]
    B -->|Authentifie| D[Main layout]
    D --> E{Role}
    E -->|Client| F[Creer et suivre ses reclamations]
    E -->|Agent| G[Traiter les reclamations assignees]
    E -->|Admin| H[Dashboard et gestion utilisateurs]
    F --> I[API backend]
    G --> I
    H --> I
    D --> J[Profil et notifications]
    J --> I
```

Le routeur utilise le lazy loading pour charger les fonctionnalités à la demande. `authGuard` protège l'espace connecté et `roleGuard` limite chaque espace aux rôles autorisés.

| Espace | Route | Rôles |
| --- | --- | --- |
| Authentification | `/auth` | Public |
| Réclamations client | `/complaints` | `Client` |
| Gestion des réclamations | `/management/complaints` | `Agent` |
| Dashboard | `/admin/dashboard` | `Admin` |
| Utilisateurs | `/users` | `Admin` |
| Profil | `/profile` | `Client`, `Agent` |

## Technologies

- Angular `17.3.x` et TypeScript `5.4.x`.
- Angular Router, Reactive Forms, HttpClient et RxJS.
- SCSS pour les styles.
- `lucide-angular` pour les icônes.
- Jasmine, Karma et ChromeHeadless pour les tests unitaires.
- Docker et Nginx pour le packaging et le serving du frontend.
- GitHub Actions, GitHub Container Registry et mise à jour Kubernetes côté infrastructure.

## Structure du projet

```text
.
├── .github/
│   └── workflows/
│       └── frontend-ci.yml       # pipeline CI/CD GitHub Actions
├── bank-app/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/              # guards, interceptor, services transverses
│   │   │   ├── features/          # modules métier chargés à la demande
│   │   │   │   ├── auth/           # connexion et inscription
│   │   │   │   ├── complaints/     # parcours client
│   │   │   │   ├── complaint-management/ # traitement des réclamations par l'agent
│   │   │   │   ├── dashboard/      # dashboard administrateur
│   │   │   │   ├── profile/        # profils
│   │   │   │   └── users-management/ # gestion des utilisateurs par l'admin
│   │   │   ├── layout/             # layout, sidebar, topbar, footer
│   │   │   └── shared/             # modèles, enums, mappers, données partagées
│   │   ├── assets/                 # ressources statiques
│   │   └── environments/           # configuration développement / production
│   ├── angular.json                # configuration Angular
│   ├── package.json                # scripts et dépendances
│   ├── server.ts                   # entrée serveur SSR
│   └── Dockerfile                  # build Docker multi-stage
└── README.md
```

## Prérequis

- Node.js 20, utilisé également dans le workflow CI et le `Dockerfile`.
- npm.
- Docker, uniquement pour le build ou l'exécution conteneurisée.
- Une API backend accessible depuis le frontend pour les fonctionnalités connectées.

## Installation et lancement local

```bash
cd bank-app
npm install
ng serve
```

L'application est disponible sur `http://localhost:4200/`. La commande `ng serve` lance le serveur de développement Angular et recharge automatiquement l'application après une modification du code.

Le projet contient aussi le script npm équivalent `npm start`, défini dans `package.json` comme une abréviation de `ng serve`.

Les URLs d'API sont configurées dans les fichiers d'environnement :

- développement : `https://localhost:7075/api` dans [`environment.ts`](bank-app/src/environments/environment.ts) ;
- production : `/api` dans [`environment.prod.ts`](bank-app/src/environments/environment.prod.ts).

## Build et tests

Depuis le dossier `bank-app` :

```bash
# Build Angular de production
ng build

# Tests unitaires
ng test
```

Le build est généré dans `bank-app/dist/`. La commande de test utilisée par la CI est :

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

## Docker

Le `Dockerfile` réalise un build multi-stage : Node.js 20 compile l'application, puis Nginx sert les fichiers générés.

```bash
cd bank-app
docker build -t bank-complaint-management-frontend .
docker run --rm -p 8080:8080 bank-complaint-management-frontend
```

L'application est alors accessible sur `http://localhost:8080/`. L'image expose également un fichier de santé à `/health` et exécute Nginx avec l'utilisateur non privilégié `nginx`.

## CI/CD avec GitHub Actions

Le workflow [`frontend-ci.yml`](.github/workflows/frontend-ci.yml) automatise la validation et la livraison de l'image frontend.

### Déclenchement

- Sur chaque `pull_request` vers `main` : installation des dépendances et tests unitaires.
- Sur chaque `push` vers `main` : validation, construction de l'image, publication et mise à jour de l'infrastructure.

### Pipeline

```mermaid
flowchart TD
    A[Push ou Pull Request vers main] --> B[Checkout du frontend]
    B --> C[Node.js 20 et cache npm]
    C --> D[npm ci]
    D --> E[Tests unitaires ChromeHeadless]
    E --> F{Push vers main ?}
    F -->|Non: Pull Request| G[Fin de la validation]
    F -->|Oui| H[Build de l'image Docker]
    H --> I[Login GitHub Container Registry]
    I --> J[Push tags SHA et latest]
    J --> K[Checkout du dépôt infrastructure]
    K --> L[Mise à jour de l'image Kubernetes]
    L --> M[Commit et push de la configuration]
```

### Publication et déploiement

Sur un `push` vers `main`, le workflow :

1. construit l'image depuis `bank-app/Dockerfile` ;
2. la tague avec le SHA du commit et `latest` ;
3. la publie dans GitHub Container Registry (`ghcr.io`) ;
4. récupère le dépôt d'infrastructure configuré par `INFRA_REPO` ;
5. remplace l'image frontend dans `k8s/frontend/deployment.yaml` par celle du SHA courant ;
6. commit et pousse la modification dans le dépôt d'infrastructure.

Le workflow utilise `GITHUB_TOKEN` pour GHCR et `INFRA_REPO_TOKEN` pour accéder au dépôt d'infrastructure. Ces secrets doivent être configurés dans les paramètres GitHub du dépôt.

---

# English version

<a name="english-version"></a>

> Angular frontend for managing banking complaints, with dedicated workflows for customers, agents and administrators.

## Overview

Bank Complaint Management is a web application designed to centralize the submission, tracking and processing of banking complaints. The interface provides a different experience depending on the user's role and applies permissions directly through Angular navigation.

This repository contains the **Angular frontend**. The backend API, database and infrastructure services are external to this repository.

## Features

### Authentication and application security

- Login and registration.
- JWT and refresh token management.
- Automatic bearer token injection into HTTP requests.
- Automatic token renewal after a `401` response.
- API logout and local storage cleanup.
- Route protection based on authentication and user roles.

### Customer workflow

- Create a complaint through a step-by-step workflow.
- View complaints submitted by the authenticated customer.
- View complaint details and history where supported by the available screens.
- Add messages related to a complaint, with optional attachments.
- Access the profile and notifications.

### Agent workflow

- View assigned complaints.
- View complaint details.
- Update the complaint status and priority.
- Reject a complaint with a reason.
- Transfer a complaint to a service.
- Add messages related to a complaint, with optional attachments.
- Access the profile and notifications.

### Administrator workflow

- Access the administrator dashboard.
- Manage users.
- Access notifications.

## Functional architecture

```mermaid
flowchart TD
    A[User] --> B{Authentication}
    B -->|Not authenticated| C[Auth: login / registration]
    B -->|Authenticated| D[Main layout]
    D --> E{Role}
    E -->|Customer| F[Create and track complaints]
    E -->|Agent| G[Process assigned complaints]
    E -->|Admin| H[Dashboard and user management]
    F --> I[Backend API]
    G --> I
    H --> I
    D --> J[Profile and notifications]
    J --> I
```

The router uses lazy loading to load features on demand. `authGuard` protects the authenticated area, while `roleGuard` limits each area to the authorized roles.

| Area | Route | Roles |
| --- | --- | --- |
| Authentication | `/auth` | Public |
| Customer complaints | `/complaints` | `Client` |
| Complaint management | `/management/complaints` | `Agent` |
| Dashboard | `/admin/dashboard` | `Admin` |
| Users | `/users` | `Admin` |
| Profile | `/profile` | `Client`, `Agent` |

## Technologies

- Angular `17.3.x` and TypeScript `5.4.x`.
- Angular Router, Reactive Forms, HttpClient and RxJS.
- SCSS for styling.
- `lucide-angular` for icons.
- Jasmine, Karma and ChromeHeadless for unit tests.
- Docker and Nginx for frontend packaging and serving.
- GitHub Actions, GitHub Container Registry and Kubernetes image updates through the infrastructure repository.

## Project structure

```text
.
├── .github/
│   └── workflows/
│       └── frontend-ci.yml       # GitHub Actions CI/CD pipeline
├── bank-app/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/              # guards, interceptor and shared services
│   │   │   ├── features/          # lazily loaded business features
│   │   │   │   ├── auth/           # login and registration
│   │   │   │   ├── complaints/     # customer workflow
│   │   │   │   ├── complaint-management/ # complaint processing for agents
│   │   │   │   ├── dashboard/      # administrator dashboard
│   │   │   │   ├── profile/        # profiles
│   │   │   │   └── users-management/ # user management for administrators
│   │   │   ├── layout/             # layout, sidebar, topbar and footer
│   │   │   └── shared/             # models, enums, mappers and shared data
│   │   ├── assets/                 # static resources
│   │   └── environments/           # development / production configuration
│   ├── angular.json                # Angular configuration
│   ├── package.json                # scripts and dependencies
│   ├── server.ts                   # SSR server entry point
│   └── Dockerfile                  # multi-stage Docker build
└── README.md
```

## Prerequisites

- Node.js 20, also used by the CI workflow and the `Dockerfile`.
- npm.
- Docker, only for containerized builds or execution.
- A backend API accessible from the frontend for authenticated features.

## Installation and local development

```bash
cd bank-app
npm install
ng serve
```

The application is available at `http://localhost:4200/`. The `ng serve` command starts the Angular development server and automatically reloads the application after code changes.

The project also provides the equivalent npm script, `npm start`, defined in `package.json` as an alias for `ng serve`.

API URLs are configured in the environment files:

- development: `https://localhost:7075/api` in [`environment.ts`](bank-app/src/environments/environment.ts);
- production: `/api` in [`environment.prod.ts`](bank-app/src/environments/environment.prod.ts).

## Build and tests

From the `bank-app` directory:

```bash
# Angular production build
ng build

# Unit tests
ng test
```

The build output is generated in `bank-app/dist/`. The test command used by CI is:

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

## Docker

The `Dockerfile` performs a multi-stage build: Node.js 20 compiles the application, then Nginx serves the generated files.

```bash
cd bank-app
docker build -t bank-complaint-management-frontend .
docker run --rm -p 8080:8080 bank-complaint-management-frontend
```

The application is then available at `http://localhost:8080/`. The image also exposes a health file at `/health` and runs Nginx with the unprivileged `nginx` user.

## CI/CD with GitHub Actions

The [`frontend-ci.yml`](.github/workflows/frontend-ci.yml) workflow automates frontend validation and image delivery.

### Triggers

- On every `pull_request` targeting `main`: dependency installation and unit tests.
- On every `push` to `main`: validation, image build, publication and infrastructure update.

### Pipeline

```mermaid
flowchart TD
    A[Push or Pull Request to main] --> B[Checkout frontend]
    B --> C[Node.js 20 and npm cache]
    C --> D[npm ci]
    D --> E[ChromeHeadless unit tests]
    E --> F{Push to main?}
    F -->|No: Pull Request| G[Validation complete]
    F -->|Yes| H[Build Docker image]
    H --> I[Login to GitHub Container Registry]
    I --> J[Push SHA and latest tags]
    J --> K[Checkout infrastructure repository]
    K --> L[Update Kubernetes image]
    L --> M[Commit and push configuration]
```

### Publication and deployment

On a `push` to `main`, the workflow:

1. builds the image from `bank-app/Dockerfile`;
2. tags it with the commit SHA and `latest`;
3. publishes it to GitHub Container Registry (`ghcr.io`);
4. checks out the infrastructure repository configured by `INFRA_REPO`;
5. replaces the frontend image in `k8s/frontend/deployment.yaml` with the current SHA image;
6. commits and pushes the infrastructure change.

The workflow uses `GITHUB_TOKEN` for GHCR and `INFRA_REPO_TOKEN` to access the infrastructure repository. These secrets must be configured in the repository's GitHub settings.


