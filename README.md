\# AgriSense – Plateforme intelligente de surveillance de l'irrigation



\## 1. Présentation du projet



AgriSense est une plateforme web de surveillance intelligente destinée à la gestion et au suivi des exploitations agricoles à l'aide de capteurs virtuels et de données de télémétrie synthétiques.



La plateforme permet de centraliser la surveillance des organisations, des exploitations agricoles, des zones, des capteurs, des mesures et des alertes à travers un tableau de bord interactif.



Ce projet a été réalisé dans le cadre d'une évaluation technique pour un stage de fin d'études (PFE).



\## 2. Technologies utilisées



\### Frontend

\- Angular 21

\- TypeScript

\- HTML5 / SCSS

\- RxJS

\- Socket.IO Client



\### Backend

\- NestJS 11

\- TypeScript

\- API REST

\- WebSockets avec Socket.IO

\- Authentification JWT

\- TypeORM



\### Base de données

\- MySQL 8



\### Outils et DevOps

\- Docker

\- Docker Compose

\- Git

\- Node.js



\## 3. Fonctionnalités principales



\- Authentification des utilisateurs avec JWT.

\- Gestion de plusieurs organisations et exploitations agricoles.

\- Gestion des zones agricoles et des capteurs.

\- Surveillance des mesures de télémétrie.

\- Gestion des alertes et de leurs statuts.

\- Mise à jour des données en temps réel via WebSockets.

\- Traçabilité des opérations sensibles (Audit Trail).

\- Consultation des journaux d'audit (Audit Logs).

\- Exportation des journaux d'audit au format CSV.

\- Génération de données synthétiques à travers un simulateur de capteurs.

\- Déploiement de l'application avec Docker Compose.



\## 4. Architecture du système



La plateforme est composée de trois services principaux :



1\. \*\*Frontend Angular :\*\* fournit l'interface utilisateur et le tableau de bord de surveillance.

2\. \*\*Backend NestJS :\*\* gère l'authentification, la logique métier, les requêtes API REST et les événements en temps réel.

3\. \*\*Base de données MySQL :\*\* assure le stockage des utilisateurs, organisations, exploitations, zones, capteurs, mesures, alertes, règles et journaux d'audit.



Un simulateur indépendant développé avec Node.js génère des mesures synthétiques et les transmet au backend via l'API REST.



\## 5. Structure du projet



```text

agrisense/

├── backend/

│   ├── src/

│   │   ├── alerts/

│   │   ├── audit-logs/

│   │   ├── auth/

│   │   ├── database/

│   │   ├── events/

│   │   ├── farms/

│   │   ├── organizations/

│   │   ├── rules/

│   │   ├── sensors/

│   │   ├── telemetry/

│   │   ├── users/

│   │   └── zones/

│   └── Dockerfile

├── frontend/

│   ├── src/

│   ├── Dockerfile

│   └── nginx.conf

├── simulator/

│   └── simulator.js

├── .env.example

├── docker-compose.yml

└── README.md

```



\## 6. Installation et lancement



\### Prérequis



\- Docker Desktop

\- Docker Compose

\- Node.js 22 ou une version compatible (pour exécuter le simulateur localement)



\### Étape 1 : Configuration des variables d'environnement



Créer le fichier `.env` à partir du fichier exemple :



```bash

copy .env.example .env

```



Modifier ensuite les valeurs du fichier `.env` selon l'environnement local.



\*\*Important :\*\* le fichier `.env` contient des informations sensibles et ne doit jamais être partagé ou ajouté au dépôt Git.



\### Étape 2 : Démarrage de l'application



Depuis le répertoire principal du projet, exécuter :



```bash

docker compose up -d --build

```



Vérifier l'état des conteneurs :



```bash

docker compose ps

```



Consulter les journaux :



```bash

docker compose logs -f

```



\### Étape 3 : Accès à l'application



\- Frontend : http://localhost:4200

\- Backend API : http://localhost:3000



\## 7. Simulateur de capteurs



Le simulateur génère des mesures pour 20 capteurs virtuels répartis sur cinq types :



\- Humidité du sol (Soil Moisture)

\- Température de l'air (Air Temperature)

\- Humidité de l'air (Air Humidity)

\- Débit d'eau (Water Flow)

\- Niveau du réservoir (Reservoir Level)



Il génère des valeurs normales et anormales, puis transmet périodiquement les mesures au backend.



\### Configuration du simulateur



Créer un fichier `simulator/.env` contenant :



```env

API\_URL=http://localhost:3000

API\_TOKEN=YOUR\_VALID\_JWT\_TOKEN

```



Remplacer la valeur indicative par un token JWT valide obtenu après authentification.



\### Exécution du simulateur



Depuis le répertoire principal du projet :



```bash

cd simulator

node simulator.js

```



Le simulateur initialise les capteurs virtuels et commence à envoyer les mesures périodiquement.



Pour arrêter le simulateur, utiliser `CTRL+C`.



\*\*Important :\*\* le fichier `simulator/.env` doit rester privé et ne doit jamais être ajouté au dépôt Git.



\## 8. Surveillance en temps réel



Le backend utilise Socket.IO pour transmettre des événements en temps réel aux clients frontend connectés.



Cette fonctionnalité permet au tableau de bord et à l'interface des alertes de recevoir automatiquement les mises à jour sans actualisation manuelle de la page.



\## 9. Traçabilité des opérations (Audit Trail)



La plateforme enregistre les opérations sensibles dans les journaux d'audit, notamment les changements de statut des alertes.



L'administrateur peut consulter ces informations depuis l'interface Audit Logs et exporter les journaux au format CSV.



\## 10. Base de données



MySQL est utilisé pour assurer le stockage persistant des données.



La structure de la base de données est gérée à l'aide des entités TypeORM et des migrations.



Docker Compose utilise un volume persistant afin de conserver les données de la base entre les redémarrages des conteneurs.



\## 11. Remarques techniques



\- Les mesures des capteurs sont synthétiques et générées localement.

\- Aucun équipement IoT physique n'est nécessaire.

\- L'application est conteneurisée avec Docker Compose.

\- Les variables d'environnement permettent de gérer la configuration locale.

\- L'authentification repose sur des tokens JWT.



\## 12. Auteur



\*\*AgriSense – Plateforme intelligente de surveillance de l'irrigation\*\*



Réalisé dans le cadre d'une évaluation technique pour un stage de fin d'études (PFE).

