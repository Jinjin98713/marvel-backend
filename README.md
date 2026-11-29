# Marvel: My Universe — Backend

API REST développée dans le cadre de ma formation Développeur Web Full Stack au Réacteur.

Ce backend permet de récupérer les données Marvel, de gérer les comptes utilisateurs, l'authentification, la personnalisation de l'univers et les collections de favoris.

## Liens du projet

- Application : https://glowing-puppy-fbc842.netlify.app/
- API : https://site--marvel-backend--8x9r8cyv4xks.code.run
- Repository Frontend : https://github.com/Jinjin98713/marvel-frontend
- Repository Backend : https://github.com/Jinjin98713/marvel-backend

## Fonctionnalités

### Personnages et comics

- Récupération des personnages Marvel.
- Recherche des personnages par nom.
- Récupération des comics Marvel.
- Recherche des comics par titre.
- Pagination des résultats.
- Consultation des fiches détaillées.
- Récupération des comics associés à un personnage.

### Gestion des utilisateurs

- Création d'un compte utilisateur.
- Connexion avec email et mot de passe.
- Authentification par token.
- Récupération des informations du compte.
- Choix et modification du héros préféré.
- Enregistrement de la préférence newsletter.

### Gestion des favoris

- Ajout de personnages et de comics aux favoris.
- Récupération des favoris de l'utilisateur connecté.
- Suppression des favoris.
- Vérification des doublons.
- Persistance des favoris dans MongoDB.

## Technologies utilisées

- Node.js
- Express
- MongoDB
- Mongoose
- Axios
- bcryptjs
- uid2
- dotenv
- CORS
- Northflank

## Structure du projet

```text
marvel-backend/
├── middleware/
│   └── isAuthenticated.js
├── models/
│   └── User.js
├── routes/
│   ├── characters.js
│   ├── comics.js
│   └── user.js
├── .gitignore
├── index.js
├── package.json
├── package-lock.json
└── README.md
```

## Installation locale

Cloner le repository :

```bash
git clone https://github.com/Jinjin98713/marvel-backend.git
```

Accéder au projet :

```bash
cd marvel-backend
```

Installer les dépendances :

```bash
npm install
```

## Variables d'environnement

Créer un fichier `.env` à la racine du projet :

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
MARVEL_API_KEY=your_marvel_api_key
```

La clé API Marvel doit être obtenue auprès du Réacteur.

Les variables d'environnement permettent de conserver les informations sensibles côté serveur.

Le fichier `.env` est exclu du repository grâce au fichier `.gitignore`.

## Démarrage du serveur

```bash
npm start
```

Le serveur est accessible par défaut à l'adresse :

```text
http://localhost:3000
```

## Routes API

### Serveur

| Méthode | Route | Description                               | Authentification |
| ------- | ----- | ----------------------------------------- | ---------------- |
| GET     | `/`   | Vérification du fonctionnement du serveur | Non              |

### Personnages

| Méthode | Route                   | Description                     | Authentification |
| ------- | ----------------------- | ------------------------------- | ---------------- |
| GET     | `/characters`           | Liste des personnages           | Non              |
| GET     | `/character/:id`        | Détail d'un personnage          | Non              |
| GET     | `/comics/character/:id` | Comics associés à un personnage | Non              |

Paramètres de recherche :

- `name` : nom du personnage recherché.
- `page` : numéro de la page.

Exemple :

```text
GET /characters?name=spider&page=1
```

### Comics

| Méthode | Route        | Description       | Authentification |
| ------- | ------------ | ----------------- | ---------------- |
| GET     | `/comics`    | Liste des comics  | Non              |
| GET     | `/comic/:id` | Détail d'un comic | Non              |

Paramètres de recherche :

- `title` : titre du comic recherché.
- `page` : numéro de la page.

Exemple :

```text
GET /comics?title=avengers&page=1
```

### Utilisateurs

| Méthode | Route          | Description                   | Authentification |
| ------- | -------------- | ----------------------------- | ---------------- |
| POST    | `/user/signup` | Création d'un compte          | Non              |
| POST    | `/user/login`  | Connexion                     | Non              |
| GET     | `/user/me`     | Informations du compte        | Oui              |
| PUT     | `/user/hero`   | Modification du héros préféré | Oui              |

### Favoris

| Méthode | Route                 | Description              | Authentification |
| ------- | --------------------- | ------------------------ | ---------------- |
| GET     | `/user/favorites`     | Récupération des favoris | Oui              |
| POST    | `/user/favorites`     | Ajout d'un favori        | Oui              |
| DELETE  | `/user/favorites/:id` | Suppression d'un favori  | Oui              |

## Pagination

Les catalogues de personnages et de comics utilisent une limite de 100 résultats par page.

Le nombre de résultats à ignorer est calculé à partir du numéro de page :

```js
skip = (page - 1) * limit;
```

## Authentification

Lors de l'inscription, le mot de passe est haché avec bcryptjs et un token est généré avec uid2.

Le mot de passe n'est pas enregistré en clair dans la base de données.

Les routes privées sont protégées par le middleware `isAuthenticated.js`.

Pour accéder à une route privée, le frontend transmet le token dans le header de la requête :

```http
Authorization: Bearer YOUR_TOKEN
```

Le middleware vérifie que le token correspond à un utilisateur enregistré dans MongoDB.

Si le token est invalide ou absent, le serveur renvoie une erreur 401.

## Comptes de démonstration

Ce projet étant réalisé dans un cadre pédagogique, les inscriptions sont limitées aux adresses respectant le format suivant :

```text
pseudo+test@example.com
```

Il n'est donc pas nécessaire d'utiliser une adresse email personnelle.

Exemple de body pour l'inscription :

```json
{
  "email": "avenger+test@example.com",
  "username": "Avenger",
  "password": "VotreMotDePasse",
  "favoriteHero": "ID_DU_PERSONNAGE_MARVEL",
  "newsletter": false
}
```

## Base de données

Les informations des utilisateurs sont enregistrées dans MongoDB à l'aide de Mongoose.

Le modèle User contient :

| Propriété      | Description                  |
| -------------- | ---------------------------- |
| `email`        | Adresse email unique         |
| `username`     | Pseudo de l'utilisateur      |
| `newsletter`   | Préférence newsletter        |
| `token`        | Token d'authentification     |
| `hash`         | Mot de passe haché           |
| `favoriteHero` | Identifiant du héros préféré |
| `favorites`    | Tableau des favoris          |

Les favoris sont directement associés au document de l'utilisateur.

Chaque favori contient :

- `itemId` : identifiant Marvel.
- `itemType` : character ou comic.
- `title` : nom du personnage ou titre du comic.
- `image` : URL de l'image.

Exemple de body pour ajouter un favori :

```json
{
  "itemId": "ID_DU_PERSONNAGE_MARVEL",
  "itemType": "character",
  "title": "Spider-Man",
  "image": "URL_DE_L_IMAGE"
}
```

La suppression d'un favori utilise son identifiant MongoDB `_id` et non son identifiant Marvel `itemId`.

## Gestion des erreurs

L'API utilise différents codes HTTP selon le résultat des requêtes.

| Code | Description                                                           |
| ---- | --------------------------------------------------------------------- |
| 200  | Requête réussie                                                       |
| 201  | Ressource créée                                                       |
| 400  | Données invalides                                                     |
| 401  | Authentification requise ou invalide                                  |
| 404  | Route ou favori introuvable                                           |
| 409  | Ressource déjà existante                                              |
| 500  | Erreur serveur                                                        |
| 502  | Erreur lors de la vérification d'un personnage auprès de l'API Marvel |

## Déploiement

Le backend est hébergé sur Northflank.

Les variables d'environnement sont configurées directement sur la plateforme d'hébergement.

Le frontend est hébergé sur Netlify et communique avec le backend pour accéder aux données Marvel et gérer les comptes utilisateurs.

## Limitations

Ce projet est une application pédagogique.

- Les données Marvel dépendent de la disponibilité de l'API fournie par Le Réacteur.
- Les comptes sont réservés aux adresses de démonstration.
- La préférence newsletter est enregistrée, mais aucun service d'envoi d'emails n'est implémenté.
- Aucun système de réinitialisation de mot de passe n'est implémenté.
- Aucun test automatisé n'est actuellement configuré.

## Crédits

- Marvel : personnages, comics et univers Marvel.
- Le Réacteur : formation et API Marvel.

## Auteur

Tevai Sallaberry

Projet réalisé dans le cadre de ma formation Développeur Web Full Stack au Réacteur — 2026.
