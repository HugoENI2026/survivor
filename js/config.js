/**
 * Constantes d'équilibrage du jeu (modifier ici pour ajuster la difficulté).
 */
const CONFIG = {
  LARGEUR: 1280, HAUTEUR: 720,                // taille de l'écran (canvas)
  MONDE: { LARGEUR: 5200, HAUTEUR: 3600 },    // taille de la carte
  CLE_SAUVEGARDE: "survivors_mvp_save",
  DUREE_BOSS: 900,                            // apparition du boss : 15 minutes

  // Images importées : spritesheets du héros (cases de 64x64 pixels) et atlas des décors.
  ASSETS: {
    idle: "assets/swordsman/Swordsman_lvl2_Idle_with_shadow.png",
    run: "assets/swordsman/Swordsman_lvl2_Run_with_shadow.png",
    attack: "assets/swordsman/Swordsman_lvl2_attack_with_shadow.png",
    runAttack: "assets/swordsman/Swordsman_lvl2_Run_Attack_with_shadow.png",
    hurt: "assets/swordsman/Swordsman_lvl2_Hurt_with_shadow.png",
    death: "assets/swordsman/Swordsman_lvl2_Death_with_shadow.png",
    coupEpee: "assets/swordsman/Swordsman_lvl2_attack_slash_fx.png",   // arcs de coup d'épée extraits de l'animation d'attaque (animation du fouet)
    decors: "assets/decors/decors.png"      // atlas des décors (arbres, rochers, ruines, buissons)
  },
  // Animations du héros : "frames" = nombre d'images par direction (ou une liste [bas, gauche, droite, haut]).
  // Les lignes de chaque image sont, dans l'ordre : 0 = bas, 1 = gauche, 2 = droite, 3 = haut.
  HERO: {
    TAILLE_FRAME: 64, ECHELLE: 2,             // chaque case est agrandie x2 (pixels nets)
    ANCRAGE_X: 29, ANCRAGE_Y: 31,             // point de la case posé sur la position du joueur
    DUREE_ATTAQUE: 0.4, DUREE_BLESSE: 0.36,   // durées (s) des animations d'attaque et de coup reçu
    ANIMATIONS: {
      idle:          { asset: "idle",      frames: [12, 12, 12, 4], fps: 8,  boucle: true },
      course:        { asset: "run",       frames: 8,               fps: 14, boucle: true },
      attaque:       { asset: "attack",    frames: 8,               fps: 20, boucle: false },
      attaqueCourse: { asset: "runAttack", frames: 8,               fps: 20, boucle: false },
      blesse:        { asset: "hurt",      frames: 5,               fps: 14, boucle: false },
      mort:          { asset: "death",     frames: 7,               fps: 8,  boucle: false }
    }
  },

  JOUEUR: { RAYON: 16, VITESSE: 210, PV_MAX: 120, DEGATS: 10, RAYON_AIMANT: 90, INVULNERABILITE: 0.1 },
  PROJECTILE: { RAYON: 12, VITESSE: 460, DUREE_VIE: 1.5 },
  ARMES: { NIVEAU_MAX: 5 },
  PASSIVES: { NIVEAU_MAX: 5 },
  // Ennemis de niveau 1 ("tempsMin" = seconde d'apparition, "poids" = fréquence relative)
  ENNEMIS_BASE: {
    basique: { rayon: 14, pv: 16, vitesse: 48, degats: 8,  xp: 1, tempsMin: 0,   poids: 10 },
    rapide:  { rayon: 11, pv: 10, vitesse: 85, degats: 6,  xp: 1, tempsMin: 60,  poids: 4 },
    sinueux: { rayon: 13, pv: 14, vitesse: 60, degats: 7,  xp: 2, tempsMin: 120, poids: 3 },
    tank:    { rayon: 24, pv: 70, vitesse: 28, degats: 14, xp: 4, tempsMin: 180, poids: 2 }
  },
  // Paliers : versions plus fortes (et plus grosses, d'une autre couleur) des ennemis de base
  PALIERS: [
    { numero: 2, debut: 300, pv: 2.5, degats: 1.5, xp: 2.5, rayon: 4, teinte: 40,  echelle: 1 },
    { numero: 3, debut: 600, pv: 6,   degats: 2.2, xp: 6,   rayon: 8, teinte: 200, echelle: 2 }
  ],
  ENNEMIS: {},                                // rempli ci-dessous (ennemis de base + paliers)
  BOSS: { RAYON: 60, PV: 8000, VITESSE: 55, DEGATS: 20, DEGATS_PROJECTILE: 12 },
  COFFRE: { CHANCE: 0.005, RAYON: 22 },       // 0,5 % de chance à la mort d'un ennemi
  POTION: { CHANCE: 0.005, SOIN: 50, RAYON: 18 },   // 0,5 % de chance à la mort d'un ennemi ; soigne 50 PV
  GEMMES: { RAYON: 8, VITESSE_ATTRACTION: 340, INITIALES: 160, MAX_AU_SOL: 200,
            INTERVALLE_APPARITION: 1.2, PROBA_GROSSE: 0.12, VALEUR_GROSSE: 5,
            COULEUR_PETITE: "#42a5f5", COULEUR_GROSSE: "#e066ff" },   // petites gemmes : bleu ; grosses : violet/rose
  XP: { SEUIL_NIVEAU_1: 5, FACTEUR: 1.3 },
  // Difficulté : plus le temps passe, plus il y a d'ennemis, ils apparaissent plus vite et sont plus résistants
  VAGUES: { INTERVALLE_DEPART: 1.7, INTERVALLE_MIN: 0.4, REDUCTION_PAR_SECONDE: 0.0015,
            SECONDES_PAR_ENNEMI_SUPP: 150, DIVISEUR_PV: 300, VITESSE_MAX: 1.5, SECONDES_POUR_VITESSE: 600,
            MAX_ENNEMIS_DEPART: 100, MAX_ENNEMIS_PAR_SECONDE: 0.2 }
};

// Génère CONFIG.ENNEMIS : chaque ennemi de base + ses versions des paliers 2 et 3 (ex. "basique", "basique2", "basique3")
(() => {
  for (const [nom, base] of Object.entries(CONFIG.ENNEMIS_BASE)) {
    CONFIG.ENNEMIS[nom] = { ...base, palier: 1, base: nom };
    for (const p of CONFIG.PALIERS) {
      CONFIG.ENNEMIS[nom + p.numero] = {
        base: nom, palier: p.numero, teinte: p.teinte, echelle: p.echelle,
        rayon: base.rayon + p.rayon, pv: Math.round(base.pv * p.pv), vitesse: base.vitesse,
        degats: Math.round(base.degats * p.degats), xp: Math.round(base.xp * p.xp),
        tempsMin: Math.max(base.tempsMin, p.debut), poids: base.poids
      };
    }
  }
})();
