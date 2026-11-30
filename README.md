# InSensus, à l'intérieur des sens

Installation interactive en trois stations, exposée au Complexe culturel Joseph-Rouleau (Matane) pendant PHOS, du 9 au 14 juin 2026. Le public choisit une station sur une tablette. Son geste, son corps ou sa main transforment ensuite une projection grand format générée en temps réel dans TouchDesigner.

Projet de fin de session en Multimédia 3, programme TIM du Cégep de Matane (hiver 2026).

![Germinal en marche : le tracé du crayon fait pousser une traînée de particules colorées](docs/images/germinal-rendu.png)

*Germinal rendu par le vrai projet de ce dépôt, avec le mode démo (tracé simulé à la place du stylet).*

## Les trois stations

| Station | Le public | Capteur | Ce qui se passe à l'écran |
|---|---|---|---|
| **Germinal** | dessine librement avec un crayon | tablette Wacom | le trait devient une matière vivante faite de milliers de particules, qui pousse et se disperse |
| **Fragmentation** | se déplace dans la salle | Kinect v2 | sa silhouette apparaît en particules ; si la personne bouge vite, sa forme éclate, puis se reforme quand elle ralentit |
| **Particules dansantes** | bouge la main au-dessus du capteur | Leap Motion | les particules suivent la main, explosent dans la direction du geste et réagissent au son de la station |

Les schémas d'interactivité complets sont dans [docs/schemas-interactivite.pdf](docs/schemas-interactivite.pdf).

![Schémas d'interactivité : menu, Germinal, Fragmentation, Particules dansantes](docs/images/schemas-interactivite.png)

## Comment les pièces se parlent

```
Tablette (navigateur)  --WebSocket-->  serveur Node.js  --OSC/UDP:9000-->  TouchDesigner
  interface/*.html                     interface/scripts/bridge.js          touchdesigner/insensus.toe
```

1. La tablette ouvre une page servie par l'ordinateur de l'installation. Elle présente les stations, avec une vidéo qui montre le geste attendu.
2. Le bouton « Commencer l'expérience » envoie le message OSC `/insensus/station` avec le numéro de la station (0 = menu, 1 = Germinal, 2 = Fragmentation, 3 = Particules dansantes).
3. Le serveur `bridge.js` relaie ce message en UDP vers TouchDesigner (port 9000).
4. Dans TouchDesigner, un OSC In CHOP pilote deux Switch : l'un choisit l'image projetée, l'autre la piste sonore de la station.
5. Sans geste pendant une minute, la tablette revient à un écran de veille animé.

## Rouvrir le projet

### Ce qu'il faut

- [TouchDesigner](https://derivative.ca/download) 2025.32460 ou plus récent (la version gratuite suffit pour l'ouvrir).
- [Node.js](https://nodejs.org) 18 ou plus récent, pour l'interface tablette.
- Pour l'installation complète, sous Windows : une tablette Wacom, une Kinect v2 (avec le Kinect for Windows SDK 2.0), un Leap Motion et le plugin VST Neutone. Sans ces appareils, le projet s'ouvre quand même, et Germinal peut tourner en mode démo.

### 1. L'œuvre (TouchDesigner)

Ouvrir `touchdesigner/insensus.toe`. Les pistes sonores (`GERMINAL-FINAL.mp3`, `crystalJazz.mp3`) doivent rester à côté du fichier.

Pour voir Germinal sans tablette Wacom, ouvrir le Textport (Alt+T, ou Option+T sur Mac) et coller :

```python
exec(open(project.folder + '/demo/germinal_sans_tablette.py', encoding='utf-8').read())
```

Un tracé simulé remplace alors le crayon et la station s'affiche sur la sortie principale. Pour revenir au vrai stylet, il suffit de fermer le projet sans l'enregistrer.

La station se lit aussi seule : le réseau `/Germinal` se termine par `out1`, à afficher dans un viewer.

### 2. L'interface tablette

```bash
cd interface
npm install
npm start
```

Le terminal affiche l'adresse à ouvrir sur la tablette, par exemple `http://192.168.1.20:3000`. Sur le même ordinateur, `http://localhost:3000` fonctionne aussi. La tablette et l'ordinateur doivent être sur le même réseau Wi-Fi ; la marche à suivre sans Wi-Fi (point d'accès Windows) est dans [docs/notes-montage.txt](docs/notes-montage.txt).

## Ce que montre le code

- **Temps réel GPU.** Chaque station génère des milliers de particules sur la carte graphique (composant particlesGpu), avec feedback, bloom et flux optique pour que la matière garde la trace du geste.
- **Trois capteurs, une seule sortie.** Wacom, Kinect et Leap Motion arrivent dans un même réseau, et deux Switch choisissent l'image et le son de la station active.
- **Une passerelle web vers OSC.** `bridge.js` sert les pages, diffuse les vidéos par plages (requêtes Range) et convertit les messages WebSocket des tablettes en paquets OSC/UDP, avec les seuls modules de Node.js et `ws`.
- **Pensé pour une exposition.** Retour automatique à la veille, bouton « Recommencer », bouton de départ désactivé tant que la connexion n'est pas établie, consignes en vidéo plutôt qu'en texte.

## Arborescence

```
touchdesigner/
  insensus.toe                  le projet TouchDesigner (version finale de l'exposition)
  GERMINAL-FINAL.mp3            pistes sonores lues par le projet
  crystalJazz.mp3
  touchdesigner_osc.py          réaction aux messages OSC (choix de la station)
  demo/germinal_sans_tablette.py
interface/
  index.html, germinal.html, fragmentation.html, particules.html, veille.html
  scripts/bridge.js             serveur HTTP + WebSocket vers OSC/UDP
  scripts/app.js, station.js    envoi des messages depuis la tablette
  styles/, assets/, lib/osc.min.js
docs/
  schemas-interactivite.pdf     parcours du public, station par station
  notes-montage.txt             démarrage sur place (réseau, ports, valeurs OSC)
```

## Équipe

- Lola Fort
- Madalina Lisnic
- Philippe Verlain : station Germinal et liaison OSC entre la tablette et TouchDesigner.

## Crédits et droits

- Composants particlesGpu et opticalFlow : palette de TouchDesigner (Derivative).
- Bibliothèque [osc-js](https://github.com/adzialocha/osc-js) (licence MIT).
- Le code et les médias de ce dépôt sont publiés pour être consultés. Pour les réutiliser, écrire d'abord à l'équipe.
