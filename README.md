# MonBudget — Gestionnaire de Finances Personnelles

**MonBudget** est une application web légère de suivi budgétaire personnel, construite avec **Vite**, **Twig (Vituum)**, **Tailwind CSS v4** et **Alpine.js**. Elle fonctionne entièrement côté client (sans base de données distante) avec une persistance locale dans le navigateur (`localStorage`), un **mode sombre**, un support **PWA** (installable sur mobile) et un système complet d'import/export (**JSON**, **YAML**, **CSV**).

---

## Sommaire

1. [Fonctionnalités principales](#1-fonctionnalités-principales)
2. [Stack technique](#2-stack-technique)
3. [Architecture du projet](#3-architecture-du-projet)
4. [Installation et commandes](#4-installation-et-commandes)
5. [Fonctionnement des calculs et du stockage](#5-fonctionnement-des-calculs-et-du-stockage)
6. [Système d'Export](#6-système-dexport)
7. [Système d'Import (JSON & YAML)](#7-système-dimport-json--yaml)
8. [Structure attendue des fichiers de configuration](#8-structure-attendue-des-fichiers-de-configuration)
9. [Déploiement (Netlify) & Installation mobile (PWA)](#9-déploiement-netlify--installation-mobile-pwa)

---

## 1. Fonctionnalités principales

* **Tableau de bord (Accueil)** :
  * Navigation mois par mois (passé, présent, futur) avec bouton de retour rapide au mois en cours.
  * Suivi du **Budget Actuel**, du **Reste à passer** (mensualités non encore échues et non mises en pause) et du **Prévisionnel Fin de Mois**.
  * Ajustement rapide du solde de référence.
  * Aperçu des **5 dernières transactions** du mois affiché.
* **Mensualités automatiques** :
  * Gestion des revenus fixes (`credit`) et dépenses fixes (`debit`) avec jour d'échéance (1 à 31).
  * Comptabilisation automatique dans le solde dès que le jour d'échéance est atteint.
  * **Mise en pause mensuelle** : possibilité de mettre en pause une mensualité uniquement pour le mois en cours (avec badge et picto dédié). Elle est alors exclue du *Reste à passer*, du *Prévisionnel* et des cartes de totaux, et reprend automatiquement son cycle normal le mois suivant.
  * **Passage forcé (anticipé)** : possibilité de forcer une mensualité à passer avant son jour prévu. Son montant est immédiatement appliqué au solde et son affichage bascule en « Passé » sans modifier sa date habituelle pour les mois suivants.
  * Totaux automatiques (Crédits fixes, Dépenses fixes, Solde fixe) recalculés dynamiquement selon les mensualités actives.
* **Transactions** :
  * Ajout, modification et suppression de transactions ponctuelles.
  * **Recherche et filtres cumulables** :
    * **Recherche par libellé** en temps réel, insensible aux majuscules et aux accents.
    * **Filtre par catégorie** (toutes les catégories ou une catégorie spécifique).
    * **Filtre par mois** (mois en cours par défaut, mois précédents ou historique complet).
  * **Recalcul dynamique & réinitialisation** : les cartes récapitulatives (*Total Crédits*, *Total Dépenses*, *Différence*) se mettent à jour automatiquement selon les filtres actifs, avec un compteur de résultats et un bouton **« Réinitialiser les filtres »** (vide la recherche, remet toutes les catégories et revient sur le mois en cours).
  * Bouton d'action flottant (FAB) accessible sur tous les onglets.
* **Répartition par catégorie & Comparaison multi-mois** :
  * **Mode Mensuel (1 mois)** :
    * Analyse visuelle des dépenses par catégorie sur le mois sélectionné (mois en cours par défaut ou mois précédents).
    * **Graphique en anneau (donut)** en CSS pur (`conic-gradient`, sans librairie externe) affichant le total dépensé au centre.
    * **Détail par catégorie** avec barres de progression colorées, libellés complets, montants, pourcentages et nombre d'opérations, triés par montant décroissant.
  * **Mode Comparer (2-3 mois)** :
    * **Raccourcis rapides** (*2 derniers mois* / *3 derniers mois*) et **sélection manuelle libre** de 2 ou 3 mois non consécutifs via des menus déroulants (proposant uniquement les mois contenant des transactions, quelle que soit l'année, sans doublons).
    * **Cartes de synthèse** par mois affichant le total dépensé et le nombre de catégories actives.
    * **Barres comparatives empilées par catégorie** proportionnelles au montant maximal, avec code couleur par mois et légende dédiée.
  * **Options communes** :
    * Case **« Inclure les mensualités fixes »** (décochée par défaut) tenant compte des mensualités mises en pause sur chaque mois analysé.
    * **Navigation rapide** : un clic sur une catégorie (en mode *Mensuel* ou sur une barre spécifique en mode *Comparer*) ouvre directement l'onglet *Transactions* pré-filtré sur cette catégorie et ce mois.
* **Paramètres & Données** :
  * Gestion personnalisée des catégories (nom, couleur, protection des catégories par défaut).
  * Importation de configuration (`.json`, `.yaml`, `.yml`).
  * Exportation de sauvegarde complète (`.json`) ou tableur (`.csv`).
* **Confort & Expérience Mobile** :
  * **Mode Sombre (Dark Mode)** : détection automatique de la préférence système + bouton bascule dans l'en-tête avec mémorisation dans le `localStorage` et script anti-flash au chargement.
  * **PWA (Progressive Web App)** : installable sur l'écran d'accueil Android et iOS comme une application native.

---

## 2. Stack technique

| Outil | Rôle |
| :--- | :--- |
| **Vite** | Bundler et serveur de développement ultra-rapide |
| **Vituum + `@vituum/vite-plugin-twig`** | Compilation des templates Twig en HTML statique |
| **Tailwind CSS v4** | Styles utilitaires, design responsive et mode sombre (`@custom-variant dark`) |
| **Alpine.js** | Réactivité de l'interface, modales et gestion d'état |
| **js-yaml** | Lecture et parsing des fichiers YAML et JSON lors de l'import |
| **Font Awesome 6** | Icônes de l'interface |

---

## 3. Architecture du projet

Le projet suit une approche **Atomic Design** pour les templates Twig et une **architecture modulaire** pour le JavaScript :

```text
monbudget-app/
├── .gitignore                                # Fichiers exclus de Git (node_modules, dist, .idea...)
├── exemple_config.json                       # Exemple de configuration prête à importer (JSON)
├── exemple_config.yml                        # Exemple de configuration prête à importer (YAML)
├── package.json                              # Dépendances et scripts npm
├── vite.config.js                            # Configuration Vite, Vituum, Tailwind et alias Twig
├── README.md                                 # Documentation du projet
├── public/                                   # Fichiers statiques copiés tels quels dans dist/
│   ├── manifest.json                         # Manifeste PWA (nom, couleurs, mode plein écran)
│   ├── icon.svg                              # Icône vectorielle (navigateurs & Android)
│   └── icon-192.png                          # Icône PNG 192x192 (iOS & Android)
└── src/
    ├── js/
    │   ├── app.js                            # Point d'entrée Alpine.js + auto-import des composants
    │   ├── financeApp.js                     # État initial réactif + assemblage des modules
    │   └── finance/
    │       ├── utils.js                      # Constantes (mois), clés mensuelles et formatage (monnaie, dates)
    │       ├── storage.js                    # Persistance localStorage, thème sombre, solde et mensualités échues
    │       ├── importExport.js               # Import JSON/YAML et exports JSON/CSV
    │       ├── calculations.js               # Prévisionnel, mensualités, filtres, répartition et comparaison multi-mois
    │       └── crud.js                       # Modales, pause/passage forcé et opérations Ajout / Édition / Suppression
    ├── styles/
    │   └── app.css                           # Configuration Tailwind v4, tokens, mode sombre et [x-cloak]
    ├── layouts/
    │   └── base.twig                         # Squelette HTML global (PWA, anti-flash dark mode, polices, icônes)
    ├── pages/
    │   └── index.twig                        # Page principale assemblant l'application
    └── components/
        ├── atoms/
        │   └── button/
        │       └── button.twig               # Bouton réutilisable multi-variantes
        ├── molecules/
        │   ├── finance-item/
        │   │   └── finance-item.twig         # Ligne responsive autonome (transaction ou mensualité, actions pause/forcer)
        │   ├── modal/
        │   │   └── modal.twig                # Conteneur de modale réutilisable (header + bouton fermer)
        │   └── stat-card/
        │       └── stat-card.twig            # Carte de résumé (Crédits / Dépenses / Différence)
        └── organisms/
            ├── header/
            │   └── header.twig               # En-tête sticky, navigation (5 onglets) et bascule dark mode
            ├── tabs/
            │   ├── tab-accueil.twig          # Onglet 1 : Tableau de bord
            │   ├── tab-mensualites.twig      # Onglet 2 : Mensualités fixes
            │   ├── tab-transactions.twig     # Onglet 3 : Historique, recherche & filtres
            │   ├── tab-repartition.twig      # Onglet 4 : Répartition (donut & barres) et comparaison multi-mois (2-3 mois)
            │   └── tab-parametres.twig       # Onglet 5 : Configuration, import/export, catégories
            └── modals/
                ├── app-modals.twig           # Point d'entrée incluant les 5 modales
                ├── modal-balance.twig        # Modale d'ajustement du solde de référence
                ├── modal-delete.twig         # Modale de confirmation de suppression
                ├── modal-transaction.twig    # Modale d'ajout / modification de transaction
                ├── modal-mensualite.twig     # Modale d'ajout / modification de mensualité
                └── modal-category.twig       # Modale d'ajout / modification de catégorie
```

---

## 4. Installation et commandes

### Prérequis
* **Node.js** (version 18 ou supérieure recommandée)
* **npm**

### Installation
```bash
npm install
```

### Lancer le serveur de développement
```bash
npm run dev
```
L'application est accessible par défaut sur `http://localhost:5173` avec rechargement à chaud (HMR).

### Compiler pour la production
```bash
npm run build
```
Les fichiers compilés et minifiés sont générés dans le dossier `dist/`.

### Prévisualiser la version compilée (`dist/`)
```bash
npm run preview
```
> **Important :** N'ouvrez pas `dist/index.html` par un double-clic direct (`file://`), car les navigateurs bloquent les modules ES (`<script type="module">`) hors serveur HTTP. Utilisez toujours `npm run preview` ou un serveur web local.
>
> Si vous déployez l'application dans un sous-dossier (ex. `monsite.fr/monbudget/`), ajoutez `base: './'` dans `vite.config.js` avant de lancer `npm run build`.

---

## 5. Fonctionnement des calculs et du stockage

### Persistance locale (`localStorage`)
Toutes les données sont enregistrées automatiquement dans le navigateur sans serveur externe :
* **`finances_data_v2`** : stocke le solde initial, les catégories, les mensualités, les transactions, ainsi que le suivi mensuel des mensualités passées (`processedMensualites`) et mises en pause (`pausedMensualites`).
* **`theme`** : stocke la préférence d'affichage (`"dark"` ou `"light"`).

### Logique du solde et des mensualités
* **Solde de référence (`soldeInitial`)** : représente votre budget actuel réel. Il est mis à jour immédiatement lors de l'ajout, la modification ou la suppression d'une transaction.
* **Passage automatique des mensualités** : à l'ouverture de l'application, chaque mensualité dont le jour (`day`) est inférieur ou égal au jour actuel du mois (et qui n'est pas en pause) est automatiquement appliquée au solde une seule fois, suivie par une clé mensuelle `AAAA-M_id` dans `processedMensualites`.
* **Pause et passage forcé (portée mensuelle)** :
  * Mettre en pause une mensualité enregistre sa clé `AAAA-M_id` dans `pausedMensualites` (et annule son impact sur le solde si elle était déjà passée ce mois-ci).
  * Forcer le passage d'une mensualité applique immédiatement son montant au solde et ajoute sa clé dans `processedMensualites`, sans altérer son jour d'échéance (`day`).
  * Dès le 1er du mois suivant, la clé `AAAA-M_id` change automatiquement : les pauses et passages forcés du mois précédent n'ont plus d'effet.
* **Prévisionnel fin de mois** :
  * Pour le **mois en cours** : `Budget Actuel + Somme nette des mensualités restantes (jour > aujourd'hui, non forcées et non en pause)`.
  * Pour les **mois futurs** : calcul en chaîne en reportant le prévisionnel de fin de mois précédent + total net de toutes les mensualités.

---

## 6. Système d'Export

Dans l'onglet **Paramètres > Sauvegarde & Importation**, deux formats d'exportation sont disponibles :

### 1. Export JSON (`Exporter en JSON`)
* **Fichier généré** : `finances_backup_YYYY-MM-DD.json`
* **Contenu** : sauvegarde complète et réimportable incluant `soldeInitial`, `categories`, `mensualites` et `transactions`.
* **Usage recommandé** : sauvegarder vos données avant de changer d'appareil ou de vider le cache du navigateur.

### 2. Export CSV (`Export CSV`)
* **Fichier généré** : `finances_export_YYYY-MM-DD.csv`
* **Séparateur** : point-virgule (`;`), directement compatible avec Excel et LibreOffice Calc en français.
* **Colonnes** : `Type;Libelle;Montant;Date/Jour;Categorie`
* **Usage recommandé** : analyse dans un tableur ou archivage comptable. *(Note : le format CSV est destiné à la lecture externe et n'est pas réimportable dans l'application.)*

---

## 7. Système d'Import (JSON & YAML)

Dans l'onglet **Paramètres > Sauvegarde & Importation**, cliquez sur **Importer un fichier (.json / .yml)** :

1. Le fichier est lu localement par le navigateur via `FileReader`.
2. Il est analysé par **`js-yaml`** (`jsyaml.load`), qui supporte nativement aussi bien le **YAML** (`.yml`, `.yaml`) que le **JSON** (`.json`).
3. Chaque section présente dans le fichier (`soldeInitial`, `categories`, `mensualites`, `transactions`) remplace la section correspondante dans l'application.
   * *Astuce :* vous pouvez importer un fichier partiel (par exemple uniquement `categories` et `mensualites`) sans écraser les autres données existantes.
4. Les mensualités échues du mois en cours sont vérifiées (`checkPassedMensualites()`) et le tout est immédiatement sauvegardé dans le `localStorage`.

---

## 8. Structure attendue des fichiers de configuration

Les fichiers `.json` et `.yml` partagent exactement la même structure d'objet racine.

### Référence des champs

| Champ racine | Type | Obligatoire | Description |
| :--- | :--- | :---: | :--- |
| `soldeInitial` | `number` | Non | Solde actuel de référence en euros (ex. `1850.50`). |
| `categories` | `array` | Non | Liste des catégories disponibles (doit contenir au moins 1 élément pour écraser l'existant). |
| `mensualites` | `array` | Non | Liste des revenus et dépenses récurrents mensuels. |
| `transactions` | `array` | Non | Liste des transactions ponctuelles. |

#### Objet `categories[]`
| Propriété | Type | Description | Exemple |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Identifiant unique (référencé par `categoryId`) | `"cat-logement"` |
| `name` | `string` | Nom affiché dans l'interface | `"Logement"` |
| `color` | `string` | Code couleur hexadécimal (`#RRGGBB`) | `"#3b82f6"` |
| `isDefault` | `boolean` | Si `true`, empêche la suppression dans l'interface | `false` |

#### Objet `mensualites[]`
| Propriété | Type | Description | Exemple |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Identifiant unique | `"m-loyer"` |
| `label` | `string` | Libellé de la mensualité | `"Loyer Appartement"` |
| `amount` | `number` | Montant positif en euros | `780` |
| `type` | `string` | `"debit"` (dépense) ou `"credit"` (revenu) | `"debit"` |
| `day` | `integer` | Jour du mois d'échéance (de `1` à `31`) | `5` |
| `categoryId` | `string` | Doit correspondre à un `id` de `categories` | `"cat-logement"` |

#### Objet `transactions[]`
| Propriété | Type | Description | Exemple |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Identifiant unique | `"t-courses-1"` |
| `label` | `string` | Libellé de la transaction | `"Courses Supermarché"` |
| `amount` | `number` | Montant positif en euros | `84.5` |
| `type` | `string` | `"debit"` (dépense) ou `"credit"` (revenu) | `"debit"` |
| `date` | `string` | Date au format strict ISO **`YYYY-MM-DD`** | `"2026-11-18"` |
| `categoryId` | `string` | Doit correspondre à un `id` de `categories` | `"cat-alimentation"` |

> **Bonnes pratiques :**
> * Conservez toujours une catégorie avec l'identifiant `"cat-divers"` (`isDefault: true`), utilisée comme catégorie de secours lorsqu'une catégorie personnalisée est supprimée.
> * Les montants (`amount`) doivent toujours être **positifs** : c'est la propriété `type` (`"credit"` ou `"debit"`) qui détermine le signe (`+` ou `-`).

### Fichiers d'exemple prêts à l'emploi
Deux fichiers complets sont fournis à la racine du dépôt :
* **`exemple_config.json`** — exemple au format JSON
* **`exemple_config.yml`** — exemple équivalent au format YAML

---

## 9. Déploiement (Netlify) & Installation mobile (PWA)

### Déploiement automatique sur Netlify
1. Connectez votre dépôt GitHub sur [netlify.com](https://www.netlify.com/) (**Add new site → Import an existing project**).
2. Configurez les paramètres de build :
   * **Branch to deploy** : `main`
   * **Build command** : `npm run build`
   * **Publish directory** : `dist`
3. Chaque `git push` sur la branche `main` déclenchera automatiquement un nouveau déploiement.

### Installer l'application sur téléphone (PWA)
Une fois déployée en HTTPS (via Netlify) :
* **Android (Chrome)** : menu `⋮` en haut à droite → **Installer l'application** (ou **Ajouter à l'écran d'accueil**).
* **iPhone (Safari)** : bouton **Partager** → **Sur l'écran d'accueil**.