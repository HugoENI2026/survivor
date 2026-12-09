# Survivors — v11

> Jeu **survivor / bullet heaven** en JavaScript pur, rendu sur Canvas HTML5. Déplacez le héros, collectez de l'expérience, choisissez des améliorations et tentez de survivre jusqu'au boss final.

![Type](https://img.shields.io/badge/type-jeu%20HTML5%20Canvas-4e342e)
![Langage](https://img.shields.io/badge/langage-JavaScript%20ES6-f7df1e)
![Dépendances](https://img.shields.io/badge/dépendances-aucune-brightgreen)
![Stockage](https://img.shields.io/badge/sauvegarde-localStorage-blue)

## Aperçu

- Monde vaste de **5200 × 3600 unités** avec carte, décor et mini-carte
- Combat automatique : les armes attaquent sans commande directe
- Système de vagues avec ennemis de plus en plus nombreux et puissants
- Quatre types d'ennemis de base, versions évoluées et boss final
- XP directe et gemmes à ramasser
- Choix aléatoires d'améliorations à chaque montée de niveau
- Coffres donnant des bonus aux projectiles
- Boutique permanente sauvegardée dans le navigateur
- Interface adaptée clavier, souris/tactile, smartphone et tablette
- Sprite sheet du héros, sprites procéduraux et décors en atlas

## 🎮 Jouer en ligne

[Ouvrir Survivors sur GitHub Pages](https://hugoeni2026.github.io/survivor/)

### Lancer le jeu localement

Il n'y a ni serveur Node.js, ni gestionnaire de paquets, ni compilation.

Depuis un terminal placé à la racine du projet :

```powershell
python -m http.server 8080
```

Puis ouvrir <http://localhost:8080>.

Le jeu peut aussi être ouvert directement via `index.html`, mais un serveur local est recommandé pour éviter les restrictions éventuelles du navigateur autour des assets.

### Contrôles

| Action | Ordinateur | Tactile |
|---|---|---|
| Se déplacer | `ZQSD`, `WASD` ou flèches | Joystick flottant sous le doigt |
| Pause | `Échap` | Bouton `⏸` |
| Choisir une amélioration | Touches `1`, `2`, `3` ou clic | Clic/toucher sur une carte |
| Plein écran | Bouton du menu | Bouton du menu |

Sur un appareil en mode portrait, un écran invite à basculer en mode paysage.

## Boucle de jeu

1. Le joueur apparaît au centre de la carte avec une **Lame de vent**.
2. Les ennemis arrivent depuis les zones hors écran.
3. Les armes attaquent automatiquement.
4. Les ennemis vaincus donnent de l'XP.
5. À chaque niveau, le jeu propose trois améliorations aléatoires : arme nouvelle/améliorée, compétence passive ou soin.
6. Les gemmes dispersées sur la carte peuvent aussi être ramassées pour progresser.
7. Les coffres rares offrent des perforations, ricochets ou rebonds de projectiles.
8. Après 15 minutes, le **Seigneur des Ombres** apparaît.
9. La partie prend fin sur la victoire, la mort ou l'abandon.

## Armes

| Arme | Comportement |
|---|---|
| Lame de vent | Tire des lames vers la cible visible la plus proche |
| Épées tournantes | Fait tourner plusieurs lames autour du joueur |
| Flammes sacrées | Émet une zone brûlante autour du joueur |
| Hache de lancer | Lance des haches lourdes avec trajectoire en arc |
| Fouet | Frappe devant puis derrière le joueur |
| Foudre | Frappe plusieurs ennemis visibles aléatoirement |
| Traînée de feu | Laisse des zones incendiaires sur le passage du joueur |

Toutes les armes peuvent monter jusqu'au niveau 5. Leur puissance et leur comportement évoluent selon leur implémentation respective.

## Compétences passives

Le menu d'amélioration peut proposer :

- Vol de vie
- Régénération
- Armure
- Coup critique
- Puissance
- Agilité
- Vitalité
- Aimant
- Sagesse / bonus d'XP

Chaque compétence peut être améliorée jusqu'au niveau 5 lorsque son implémentation le permet.

## Ennemis

Types de base débloqués progressivement :

| Type | Particularité |
|---|---|
| Basique | Ennemi standard, disponible dès le début |
| Rapide | Plus petit, rapide et faible en vie |
| Sinueux | Variante intermédiaire disponible après 2 minutes |
| Tank | Gros ennemi résistant disponible après 3 minutes |

À 5 minutes puis 10 minutes, les ennemis basiques reçoivent des paliers plus puissants avec davantage de PV, de dégâts, d'XP et une apparence teinte et agrandie.

La difficulté augmente continuellement : cadence d'apparition, nombre d'ennemis simultanés, PV, vitesse et variété des types.

### Boss

Le **Seigneur des Ombres** apparaît à 15 minutes. Il possède :

- 8000 PV
- Une poursuite constante du joueur
- Des anneaux de projectiles
- Une phase enragée sous 50 % de vie, avec tirs plus fréquents et plus nombreux
- Une victoire immédiate de la partie lorsqu'il est vaincu

## Progression permanente

Les pièces gagnées à la fin d'une partie peuvent acheter des améliorations permanentes dans la boutique :

- Vitalité : PV maximum
- Puissance : dégâts
- Vitesse : vitesse de déplacement
- Aimant : rayon de collecte
- Sagesse : bonus d'XP

Chaque amélioration possède cinq niveaux. Son prochain prix augmente avec son niveau actuel.

### Sauvegarde

Les données sont enregistrées dans `localStorage` sous la clé `survivors_mvp_save`.

Structure principale :

```js
{
  meilleurScore: 0,
  meilleurNiveau: 1,
  pieces: 0,
  ameliorations: {}
}
```

Une sauvegarde absente ou illisible revient automatiquement aux valeurs par défaut.

## Structure du projet

```text
survivors-v11/
├── index.html              # Chargement des scripts et structure de la page
├── css/
│   └── style.css           # Interface, overlays, menus et responsive
├── js/
│   ├── config.js           # Configuration globale, équilibrage et assets
│   ├── main.js             # Chargement des images et démarrage du jeu
│   ├── Game.js             # Boucle principale, états et collisions
│   ├── Player.js           # Joueur, vie, XP, animation et statistiques
│   ├── Enemy.js / Boss.js  # Intelligence et rendu des ennemis
│   ├── WaveManager.js      # Apparition progressive des ennemis
│   ├── UpgradeManager.js   # Choix d'amélioration et coffres
│   ├── ShopManager.js      # Boutique permanente
│   ├── StorageManager.js   # Sauvegarde locale
│   ├── UIManager.js        # Menu, pause, boutique et game over
│   ├── InputHandler.js     # Clavier et touche
│   ├── VirtualJoystick.js  # Joystick mobile flottant
│   ├── Display.js          # Responsive, zoom, plein écran et HUD
│   ├── GameMap.js          # Monde, sol et décors
│   ├── Camera.js           # Suivi du joueur
│   ├── Weapon*.js          # Armes et comportements spécifiques
│   └── *Projectile.js      # Projections du joueur et du boss
└── assets/
    ├── swordsman/          # Feuilles d'animation du héros
    └── decors/             # Atlas des décors
```

Les fichiers JavaScript sont chargés dans un ordre explicite dans `index.html`. Ils communiquent via des classes globales sans `import/export` ni bundler.

## Architecture technique

### Boucle principale

`main.js` charge les assets puis instancie `Game`. La boucle `requestAnimationFrame` limite le delta temporel à 50 ms afin d'éviter les accélérations après une interruption.

Les états principaux sont :

- `MENU`
- `JEU`
- `PAUSE`
- `AMELIORATION`
- `MORT`
- `GAME_OVER`

### Rendu

Le jeu utilise un seul élément `<canvas>` avec mise à l'échelle dynamique :

- Caméra centrée sur le joueur
- Monde limité à une carte fixe
- Sprites en pixels nets
- Interface indépendante du zoom du monde
- Limitation de la densité de pixels à 2 pour préserver les performances
- Mini-carte reprenant joueur, gemmes, coffres, boss et zone visible

### Détection des collisions

Les collisions utilisent principalement des distances circulaires entre positions et rayons d'entités. Les projectiles peuvent gérer perforation, ricochet, rebonds sur les murs et durée de vie.

### Assets

`config.js` décrit les spritesheets du héros et les animations ligne par ligne. Les ennemis, gemmes, coffres et effets sont surtout générés en Canvas ou via des sprites bitmap procéduraux.

## Points d'entrée utiles

| Besoin | Fichier |
|---|---|
| Modifier les constantes | `js/config.js` |
| Modifier les vagues | `js/WaveManager.js` |
| Modifier les améliorations permanentes | `js/ShopManager.js` |
| Modifier les améliorations de partie | `js/UpgradeManager.js` |
| Ajouter ou ajuster une arme | dossier `js/`, puis charger le script dans `index.html` |
| Modifier le menu ou le HUD | `js/UIManager.js` / `js/Game.js` |
| Modifier les apparences | `js/SpritesEnnemis.js`, `js/SpritesDerives.js`, `assets/` |
| Modifier les styles | `css/style.css` |

## Personnalisation rapide

Les réglages les plus courants sont centralisés dans `js/config.js` :

- Taille de l'écran Canvas et dimensions du monde
- PV, vitesse et dégâts du joueur
- Types d'ennemis et paliers
- Cadence des vagues
- Valeurs et apparitions des gemmes
- Durée avant l'apparition du boss
- Nombre maximum d'ennemis
- Limites des niveaux d'armes et passives

## Compatibilité

Le jeu est conçu pour les navigateurs modernes supportant :

- Canvas 2D
- `requestAnimationFrame`
- Pointer Events
- `localStorage`
- Plein écran optionnel
- CSS viewport et safe areas

## Tests

Aucun framework de test ni build automatique n'est actuellement inclus. Pour une vérification manuelle :

1. Ouvrir la console développeur du navigateur.
2. Vérifier qu'aucune image asset ne produit d'erreur 404.
3. Tester les déplacements clavier en paysage.
4. Tester les menus, la pause, les montées de niveau et la sauvegarde.
5. Tester sur un smartphone en mode paysage avec le joystick.
6. Vérifier les redimensionnements et les changements d'orientation.

## Origine du projet

Le code semble avoir été réalisé dans une démarche de développement assisté par **vibe coding**, avec **Claude** comme copilote de programmation. Le projet privilégie une architecture lisible en JavaScript vanilla, des commentaires explicatifs et des constantes faciles à ajuster plutôt qu'une chaîne de build ou un framework.

## Licence

Aucune licence logicielle explicite n'est actuellement fournie dans le dépôt. Avant toute redistribution publique ou utilisation commerciale, il convient de définir une licence et de vérifier les droits associés aux sprites, polices et assets présents dans `assets/`.
