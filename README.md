# Le Jasmin — Café & Salon de Thé (Application Full Stack)

Application web complète pour un café / salon de thé conforme au **Cahier des charges — Café & Salon de Thé** (mobile-first, commande par QR Code, Click & Collect, livraison locale, fidélité et back-office temps réel).

Stack : **Angular 21** (Front-End) + **Spring Boot 3.5 / Java 21** (API REST, JWT) + **PostgreSQL** (base de données, Flyway).

> Ports par défaut : **8080** (API) et **4200** (site Angular). Surchargeables via `SERVER_PORT` et `ng serve --port`.

## Structure du projet

```text
cafe-salon-the/
├── .vscode/                  # Workspace VS Code, tâches, débogage, extensions recommandées
├── backend/                  # API REST Spring Boot (Maven Wrapper inclus)
│   ├── .mvn/wrapper/
│   ├── mvnw / mvnw.cmd
│   ├── pom.xml
│   └── src/main/resources/
│       ├── application.yml   # DB, JWT, CORS, QR, Swagger
│       └── db/migration/     # Flyway : V1__init_schema.sql, V2__seed_data.sql
├── frontend/                 # Application Angular (standalone components, signaux)
│   ├── public/icon.svg
│   ├── proxy.conf.json       # /api -> http://localhost:8080
│   └── src/app/
│       ├── core/             # config, models, services (API, auth, cart, SEO), guards, interceptor
│       ├── shared/components/# navbar, footer, bouton WhatsApp, modale de personnalisation
│       └── pages/            # public/, auth/, admin/
├── database/                 # create_database.sql + schema.sql (référence)
├── setup-database.ps1        # Création du rôle et de la base PostgreSQL
└── README.md
```

## Fonctionnalités couvertes

### Site public (Front-Office, mobile-first)
- Accueil : visuel, présentation, suggestions du barista, accès rapide à la carte et aux 3 modes de commande
- Carte digitale interactive : catégories, recherche, filtres, badges « Épuisé » / « Formule » / « Suggestion »
- Personnalisation produit : taille S/M/L, type de lait, sucre, suppléments, quantité, note (calcul du prix en direct)
- 3 modes de commande :
  - **Sur place (QR Code de table)** → `/carte?table=1`
  - **Click & Collect / À emporter** avec heure de retrait
  - **Livraison locale** avec zones tarifées et délais estimés
- Règlement : à la caisse / à la livraison ou paiement en ligne sécurisé (activable dans les paramètres)
- Programme de fidélité : **9 cafés/thés achetés = le 10e offert**, historique des points et favoris (identification par téléphone ou e-mail)
- À propos, galerie photo, horaires, contact, Google Maps, réseaux sociaux, bouton WhatsApp flottant
- SEO de base : balises meta dynamiques par page, Open Graph, favicon, URLs propres

### Espace d'administration (Back-Office)
- Connexion **JWT** + RBAC : `GERANT` (accès complet) / `SERVEUR` (commandes, carte, QR)
- File des commandes en temps réel (poll 5 s) avec **alerte sonore (Web Audio)** et visuelle sur nouvelle commande
- Changement de statut en un clic : `NOUVELLE → EN_PREPARATION → PRETE → LIVREE_PAYEE` (ou `ANNULEE`)
- Gestion de la carte : CRUD produits / catégories / suppléments, bascule « Épuisé » / « Disponible » en un clic
- QR Codes : aperçu, téléchargement PNG par table ou ZIP de toutes les tables, création/suppression de tables
- Tableau de bord : CA du jour / semaine / mois, nombre de commandes par mode, top ventes, panier moyen
- Paramètres du café : identité, coordonnées, WhatsApp, horaires, seuil fidélité, livraison, paiement en ligne, zones tarifées, galerie
- Comptes employés (création / désactivation de comptes `SERVEUR` par le gérant)

### Sécurité
- Mots de passe hachés **BCrypt**, JWT signé, contrôle d'accès par rôle (`@PreAuthorize` + guards Angular)
- Validation des entrées, gestion centralisée des erreurs, CORS configuré
- Pour la production : activer HTTPS derrière un reverse proxy, remplacer `JWT_SECRET`, configurer la passerelle de paiement et planifier des sauvegardes `pg_dump`

## Prérequis

- **JDK 21** (Maven Wrapper `mvnw.cmd` inclus : Maven n'a pas besoin d'être installé)
- **Node.js 18+** et **npm**
- **PostgreSQL 14+** (service démarré)

## 1) Base de données (PostgreSQL)

```powershell
cd cafe-salon-the
.\setup-database.ps1 -DbPassword "<mot_de_passe_postgres>"
```

Ou exécuter manuellement `database/create_database.sql` puis `database/schema.sql` via `psql` / pgAdmin.

Le script crée le rôle `cafe` (mot de passe `cafe`) et la base `cafe_salon_the`.
**Flyway applique automatiquement** `V1__init_schema.sql` et `V2__seed_data.sql` au premier démarrage du backend (schéma complet + carte de démonstration + comptes).

### Comptes de démonstration

| Rôle | Identifiant | Mot de passe |
|------|-------------|--------------|
| Gérant (`GERANT`) | gerant@lejasmin.tn | Admin123! |
| Serveur / Barista (`SERVEUR`) | serveur@lejasmin.tn | Serveur123! |
| Client fidélité (`CLIENT`) | client@example.com | Client123! |

Le compte client de démonstration possède des points et des favoris pour tester la page `/fidelite`.

## 2) Back-End (Spring Boot)

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

- API : `http://localhost:8080`
- Swagger UI : `http://localhost:8080/swagger-ui.html`
- Configuration (`backend/src/main/resources/application.yml`) :
  - `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` (défaut : `cafe_salon_the` / `cafe` / `cafe`)
  - `SERVER_PORT` (8080), `JWT_SECRET`, `JWT_EXPIRATION_MS`, `CORS_ALLOWED_ORIGINS`, `QR_BASE_URL`

### Endpoints principaux

- `POST /api/auth/login`, `POST /api/auth/register` — authentification & inscription client
- `GET /api/public/home`, `GET /api/public/settings`, `GET /api/public/gallery`
- `GET /api/public/categories`, `GET /api/public/products`, `GET /api/public/supplements`
- `GET /api/public/tables`, `GET /api/public/tables/{number}`, `GET /api/public/delivery-zones`
- `POST /api/public/orders`, `GET /api/public/orders/{number}`
- `POST /api/public/loyalty/lookup`, `POST /api/public/favorites/toggle`
- `GET /api/admin/dashboard`, `GET/PATCH /api/admin/orders`
- `GET/POST/PUT/PATCH/DELETE /api/admin/products`, `/categories`, `/supplements`, `/delivery-zones`, `/gallery`
- `GET/POST/DELETE /api/admin/tables`, `GET /api/admin/tables/{number}/qr`, `GET /api/admin/tables/qr/all`
- `GET/PUT /api/admin/settings`, `GET/POST/DELETE /api/admin/staff`, `GET /api/admin/loyalty`

## 3) Front-End (Angular)

```powershell
cd frontend
npm install
npm start
```

- Site public : `http://localhost:4200`
- Back-office : `http://localhost:4200/admin/connexion`
- Le proxy de développement (`proxy.conf.json`, activé par `npm start`) redirige `/api` vers `http://localhost:8080`.
- Build de production : `npm run build` (résultat dans `frontend/dist/`)

## 4) Ouvrir et lancer dans Visual Studio Code

1. Ouvrir `cafe-salon-the/.vscode/cafe-salon-the.code-workspace` (ou le dossier `cafe-salon-the`) dans VS Code.
2. Installer les extensions recommandées (*Extension Pack for Java*, *Spring Boot Tools*, *Angular Language Service*, *SQL Tools*).
3. Tâches (`Ctrl+Shift+P` → **Tasks: Run Task**) :
   - `DB : créer cafe_salon_the`
   - `Backend : démarrer Spring Boot` / `Backend : compiler`
   - `Frontend : démarrer Angular (ng serve)` / `Frontend : build de production`
   - `Tout démarrer (Backend + Frontend)`
4. Débogueur : **« Café Salon de Thé Backend (Spring Boot) »** ou **« Café Salon de Thé Frontend (Angular :4200) »**.

## Dépannage

- **`password authentication failed for user "postgres"`** : fournir le mot de passe superuser via `.\setup-database.ps1 -DbPassword "..."`.
- **Port 8080 / 4200 occupé** : changer `SERVER_PORT` pour l'API et `npm start -- --port 4201` (ajuster `CORS_ALLOWED_ORIGINS` et `QR_BASE_URL`).
- **QR Codes pointent vers la mauvaise URL** : renseigner `QR_BASE_URL` (backend) et le champ « URL de base des QR Codes » dans `/admin/parametres`.

## Notes de production

- Terminer l'intégration du prestataire de paiement en ligne (`EN_LIGNE`) : actuellement le statut de paiement reste `EN_ATTENTE` jusqu'à validation manuelle au comptoir.
- Activer HTTPS (TLS), remplacer `JWT_SECRET`, restreindre `CORS_ALLOWED_ORIGINS` et automatiser les sauvegardes PostgreSQL.
