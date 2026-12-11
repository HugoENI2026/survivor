/**
 * Chef d'orchestre : boucle, états, caméra, armes, collisions, XP, coffres, boss, pause, boutique, HUD et fin de partie.
 * États : "MENU", "JEU", "PAUSE", "AMELIORATION", "MORT", "GAME_OVER".
 */
class Game {
  /**
   * @param {HTMLCanvasElement} canvas - Canvas de rendu. @param {HTMLElement} overlay - Conteneur des écrans HTML.
   */
  constructor(canvas, overlay) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.input = new InputHandler(canvas);
    this.storage = new StorageManager(CONFIG.CLE_SAUVEGARDE);
    this.shop = new ShopManager(this.storage);
    this.ui = new UIManager(overlay);
    this.upgradeManager = new UpgradeManager();
    this.affichage = new Display(canvas);
    this.camera = new Camera(this.affichage.largeurMonde(), this.affichage.hauteurMonde());
    this.etat = "MENU";
    this.dernierTemps = 0;
    this.tempsGlobal = 0;
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") this.basculerPause(); });
    window.addEventListener("resize", () => this.adapterAffichage());
    this.boutonPauseVisible = false;
    this.brancherBoutonPause();
    this.reinitialiserPartie();
  }

  /**
   * Prépare une nouvelle partie : carte du thème, joueur (avec bonus de boutique), listes, vagues et gemmes au sol.
   * @returns {void}
   */
  reinitialiserPartie() {
    this.carte = new GameMap(CONFIG.MONDE.LARGEUR, CONFIG.MONDE.HAUTEUR);
    this.particules = new ParticleSystem();
    this.joueur = new Player(this.carte.largeur / 2, this.carte.hauteur / 2);
    this.joueur.ajouterArme(new WindBlade());
    this.shop.appliquerAuJoueur(this.joueur);
    this.ennemis = [];
    this.projectiles = [];
    this.projectilesEnnemis = [];
    this.gemmes = [];
    this.coffres = [];
    this.potions = [];
    this.vagues = new WaveManager();
    this.boss = null;
    this.bossApparu = false;
    this.message = null;
    this.ennemisTues = 0;
    this.niveauxEnAttente = 0;
    this.coffresEnAttente = 0;
    this.minuteurGemmes = 0;
    this.semerGemmes(CONFIG.GEMMES.INITIALES);
    this.camera.suivre(this.joueur, this.carte);
    this.input.reinitialiser();
  }

  /** Affiche le menu et lance la boucle de rendu. @returns {void} */
  demarrer() {
    this.ouvrirMenu();
    requestAnimationFrame((t) => this.boucle(t));
  }

  /** Affiche l'écran d'accueil. @returns {void} */
  ouvrirMenu() {
    this.etat = "MENU";
    this.ui.afficherMenu(this.storage.charger(), () => this.lancerPartie(), () => this.ouvrirBoutique(),
      (code) => this.changerLangue(code, () => this.ouvrirMenu()));
  }

  /** Affiche la boutique (se réaffiche après chaque achat). @returns {void} */
  ouvrirBoutique() {
    const donnees = this.storage.charger();
    this.ui.afficherBoutique(donnees, this.shop.listerArticles(donnees),
      (id) => { this.shop.acheter(id); this.ouvrirBoutique(); }, () => this.ouvrirMenu());
  }

  /** Démarre une partie. @returns {void} */
  lancerPartie() {
    this.reinitialiserPartie();
    this.ui.cacher();
    this.etat = "JEU";
  }

  /**
   * Touche Échap : met la partie en pause (menu pause) ou la reprend.
   * @returns {void}
   */
  basculerPause() {
    if (this.etat === "JEU") {
      this.etat = "PAUSE";
      this.afficherMenuPause();
    } else if (this.etat === "PAUSE") {
      this.reprendre();
    }
  }

  /** Affiche le menu de pause (reprendre, plein écran, langue, abandonner). @returns {void} */
  afficherMenuPause() {
    this.ui.afficherPause(() => this.reprendre(), () => this.abandonner(),
      (code) => this.changerLangue(code, () => this.afficherMenuPause()));
  }

  /**
   * Change la langue du jeu, la mémorise et réaffiche le menu en cours.
   * @param {string} code - "fr", "en" ou "ar". @param {Function} reafficher - Fonction qui redessine le menu (pour qu'il soit traduit). @returns {void}
   */
  changerLangue(code, reafficher) {
    I18n.definir(code);
    this.storage.definirLangue(code);
    reafficher();
  }

  /** Reprend la partie après une pause. @returns {void} */
  reprendre() {
    this.ui.cacher();
    this.input.oublierTouches();
    this.etat = "JEU";
  }

  /** Abandonne la partie en cours (la progression est tout de même enregistrée). @returns {void} */
  abandonner() {
    this.terminerPartie("abandon");
  }

  /**
   * Adapte le jeu à la nouvelle taille de l'écran (redimensionnement, rotation) ; en portrait sur tactile, met la partie en pause.
   * @returns {void}
   */
  adapterAffichage() {
    this.affichage.recalculer();
    this.camera.redimensionner(this.affichage.largeurMonde(), this.affichage.hauteurMonde());
    if (this.affichage.enPortraitTactile() && this.etat === "JEU") this.basculerPause();
  }

  /** Branche le bouton ⏸ (écran tactile) sur la pause. @returns {void} */
  brancherBoutonPause() {
    const bouton = document.getElementById("btn-pause");
    if (bouton) bouton.addEventListener("click", () => this.basculerPause());
  }

  /** Affiche le bouton ⏸ seulement sur tactile et pendant la partie. @returns {void} */
  mettreAJourBoutonPause() {
    const visible = this.affichage.tactile && this.etat === "JEU";
    if (visible === this.boutonPauseVisible) return;
    this.boutonPauseVisible = visible;
    const bouton = document.getElementById("btn-pause");
    if (bouton) bouton.classList[visible ? "add" : "remove"]("visible");
  }

  /** Boucle principale. @param {number} temps - Horodatage du navigateur (ms). @returns {void} */
  boucle(temps) {
    const dt = Math.min((temps - this.dernierTemps) / 1000, 0.05);
    this.dernierTemps = temps;
    if (this.etat === "JEU") this.mettreAJour(dt);
    else if (this.etat === "MORT") this.mettreAJourMort(dt);
    this.mettreAJourBoutonPause();
    this.dessiner();
    requestAnimationFrame((t) => this.boucle(t));
  }

  /** Met à jour toute la logique d'une image. @param {number} dt - Temps écoulé (s). @returns {void} */
  mettreAJour(dt) {
    this.tempsGlobal += dt;
    this.particules.mettreAJour(dt);
    this.joueur.mettreAJour(dt, this.input.obtenirAxe(), this.carte);
    this.camera.suivre(this.joueur, this.carte);
    this.faireApparaitreEnnemis(dt);
    this.verifierApparitionBoss();
    this.ennemis.forEach((e) => e.mettreAJour(dt, this.joueur, this));
    this.joueur.armes.forEach((arme) => arme.mettreAJour(dt, this));
    this.projectiles.forEach((p) => p.mettreAJour(dt));
    this.projectilesEnnemis.forEach((p) => p.mettreAJour(dt));
    this.gemmes.forEach((g) => g.mettreAJour(dt, this.joueur));
    this.coffres.forEach((c) => c.mettreAJour(dt));
    this.potions.forEach((p) => p.mettreAJour(dt));
    this.gererApparitionGemmesAuSol(dt);
    this.gererRebondsMurs();
    this.gererCollisionsProjectiles();
    this.gererContactsEnnemis();
    this.gererProjectilesEnnemis();
    this.gererRamassages();
    if (this.message) { this.message.duree -= dt; if (this.message.duree <= 0) this.message = null; }
    this.nettoyerEntitesMortes();
    this.verifierEtatPartie();
  }

  /** Ajoute les ennemis demandés par les vagues (dans la limite du plafond croissant). @param {number} dt - Temps écoulé (s). @returns {void} */
  faireApparaitreEnnemis(dt) {
    const nouveaux = this.vagues.mettreAJour(dt, this.joueur, this.carte, this.camera);
    if (this.ennemis.length < this.vagues.calculerMaxEnnemis()) this.ennemis.push(...nouveaux);
  }

  /** Fait apparaître le boss quand la durée de 15 minutes est atteinte. @returns {void} */
  verifierApparitionBoss() {
    if (this.bossApparu || this.vagues.tempsEcoule < CONFIG.DUREE_BOSS) return;
    this.bossApparu = true;
    const point = this.vagues.choisirPointApparition(this.joueur, this.carte, this.camera)
      || { x: this.joueur.x, y: MathUtils.borner(this.joueur.y - 800, 100, this.carte.hauteur - 100) };
    this.boss = new Boss(point.x, point.y);
    this.ennemis.push(this.boss);
    this.afficherMessage(I18n.t("msg.boss", { boss: I18n.t("boss.nom") }), 5);
  }

  /** Crée une gemme d'XP à un endroit aléatoire (parfois une grosse). @returns {XpGem} La gemme. */
  creerGemmeAuSol() {
    const point = this.carte.pointAleatoire(40);
    const grosse = Math.random() < CONFIG.GEMMES.PROBA_GROSSE;
    return new XpGem(point.x, point.y, grosse ? CONFIG.GEMMES.VALEUR_GROSSE : 1);
  }

  /** Sème des gemmes sur la carte. @param {number} nombre - Nombre de gemmes. @returns {void} */
  semerGemmes(nombre) {
    for (let i = 0; i < nombre; i++) this.gemmes.push(this.creerGemmeAuSol());
  }

  /** Fait réapparaître régulièrement des gemmes au sol. @param {number} dt - Temps écoulé (s). @returns {void} */
  gererApparitionGemmesAuSol(dt) {
    this.minuteurGemmes -= dt;
    if (this.minuteurGemmes > 0) return;
    this.minuteurGemmes = CONFIG.GEMMES.INTERVALLE_APPARITION;
    if (this.gemmes.length < CONFIG.GEMMES.MAX_AU_SOL) this.semerGemmes(1);
  }

  /** Trouve l'ennemi visible le plus proche du joueur. @returns {Enemy|null} L'ennemi, ou null. */
  trouverEnnemiLePlusProche() {
    let plusProche = null;
    let distanceMin = Infinity;
    for (const ennemi of this.ennemis) {
      if (!ennemi.vivant || !this.camera.estVisible(ennemi.x, ennemi.y)) continue;
      const distance = this.joueur.distanceVers(ennemi);
      if (distance < distanceMin) { distanceMin = distance; plusProche = ennemi; }
    }
    return plusProche;
  }

  /**
   * Fabrique un projectile du joueur en y appliquant les bonus des coffres (perforation, ricochets, rebonds).
   * @param {number} x - X. @param {number} y - Y. @param {number} angle - Direction. @param {number} degats - Dégâts.
   * @param {number} perforationArme - Perforation propre à l'arme. @param {string} apparence - "lame" (lame de vent) ou "fleche" (arbalète).
   * @returns {Projectile} Le projectile (à ajouter à this.projectiles par l'arme).
   */
  creerProjectile(x, y, angle, degats, perforationArme = 0, apparence = "lame") {
    const projectile = new Projectile(x, y, angle, degats, perforationArme + this.joueur.perforationBonus);
    projectile.ricochets = this.joueur.ricochets;
    projectile.rebondsMurs = this.joueur.rebondsMurs;
    projectile.apparence = apparence;
    return projectile;
  }

  /**
   * Inflige des dégâts à un ennemi : coup critique possible, vol de vie, puis gestion de la mort.
   * @param {Enemy} ennemi - La cible. @param {number} montant - Dégâts de base. @returns {void}
   */
  infligerDegats(ennemi, montant) {
    if (!ennemi.vivant) return;
    const critique = Math.random() < this.joueur.chanceCritique;
    const degatsFinaux = critique ? montant * 2 : montant;
    this.joueur.soigner(degatsFinaux * this.joueur.volDeVie);
    this.particules.emettre(ennemi.x, ennemi.y, ["#ffd54f", "#ffffff"], 3, 90, 4);
    if (ennemi.prendreDegats(degatsFinaux)) this.surMortEnnemi(ennemi);
  }

  /** Gère les impacts projectile/ennemi (perforation, ricochet). @returns {void} */
  gererCollisionsProjectiles() {
    for (const projectile of this.projectiles) {
      for (const ennemi of this.ennemis) {
        if (!ennemi.vivant || !projectile.vivant || !projectile.peutToucher(ennemi) || !projectile.touche(ennemi)) continue;
        const suite = projectile.enregistrerImpact(ennemi);
        this.infligerDegats(ennemi, projectile.degats);
        if (suite === "ricochet") this.faireRicocher(projectile);
      }
    }
  }

  /**
   * Redirige un projectile vers l'ennemi le plus proche qu'il n'a pas encore touché (bonus « ricochet »).
   * @param {Projectile} projectile - Le projectile à rediriger. @returns {void}
   */
  faireRicocher(projectile) {
    let cible = null;
    let distanceMin = 450;
    for (const ennemi of this.ennemis) {
      if (!ennemi.vivant || !projectile.peutToucher(ennemi)) continue;
      const distance = MathUtils.distance(projectile.x, projectile.y, ennemi.x, ennemi.y);
      if (distance < distanceMin) { distanceMin = distance; cible = ennemi; }
    }
    if (!cible) { projectile.vivant = false; return; }
    projectile.ricochets--;
    projectile.orienter(Math.atan2(cible.y - projectile.y, cible.x - projectile.x));
    projectile.dureeVie = Math.max(projectile.dureeVie, 0.9);
  }

  /** Fait rebondir sur les murs de la carte les projectiles ayant le bonus « rebond ». @returns {void} */
  gererRebondsMurs() {
    for (const p of this.projectiles) {
      if (p.rebondsMurs <= 0) continue;
      let rebond = false;
      if (p.x < 0 || p.x > this.carte.largeur) { p.vx = -p.vx; p.x = MathUtils.borner(p.x, 0, this.carte.largeur); rebond = true; }
      if (p.y < 0 || p.y > this.carte.hauteur) { p.vy = -p.vy; p.y = MathUtils.borner(p.y, 0, this.carte.hauteur); rebond = true; }
      if (rebond) {
        p.rebondsMurs--;
        p.angle = Math.atan2(p.vy, p.vx);
        p.dureeVie = Math.max(p.dureeVie, 1);
      }
    }
  }

  /**
   * Réaction à la mort d'un ennemi : le joueur gagne directement l'XP, 0,5 % de chance de coffre ; mort du boss = victoire.
   * @param {Enemy} ennemi - L'ennemi tué. @returns {void}
   */
  surMortEnnemi(ennemi) {
    this.ennemisTues++;
    this.particules.emettre(ennemi.x, ennemi.y, ["#eceff1", "#b0bec5", "#8d6e63"], 12, 150, 5);
    if (ennemi === this.boss) {
      this.ennemis.forEach((e) => { e.vivant = false; });
      this.projectilesEnnemis.forEach((p) => { p.vivant = false; });
      this.terminerPartie("victoire");
      return;
    }
    this.niveauxEnAttente += this.joueur.gagnerXp(ennemi.valeurXp);
    if (Math.random() < CONFIG.COFFRE.CHANCE) this.coffres.push(new Chest(ennemi.x, ennemi.y));
    if (Math.random() < CONFIG.POTION.CHANCE) this.potions.push(new Potion(ennemi.x, ennemi.y));
  }

  /**
   * Met le jeu en pause et propose de choisir un bonus parmi plusieurs (ouverture d'un coffre).
   * @returns {void}
   */
  proposerCoffre() {
    this.coffresEnAttente--;
    this.etat = "AMELIORATION";
    const choix = this.upgradeManager.tirerChoixCoffre(this.joueur, 3);
    this.ui.afficherChoixCoffre(choix, (bonus) => {
      bonus.appliquer(this.joueur);
      this.afficherMessage(I18n.t("msg.coffre", { nom: bonus.nom }), 3.5);
      this.ui.cacher();
      this.input.oublierTouches();
      this.etat = "JEU";
    });
  }

  /** Les ennemis blessent le joueur au contact (il est ensuite invulnérable un court instant). @returns {void} */
  gererContactsEnnemis() {
    if (this.joueur.invulnerabilite > 0) return;
    for (const ennemi of this.ennemis) {
      if (!ennemi.vivant || !ennemi.touche(this.joueur)) continue;
      this.joueur.prendreDegats(ennemi.degatsContact);
      this.particules.emettre(this.joueur.x, this.joueur.y, ["#ff5252", "#ffffff"], 5, 130, 4);
      break;
    }
  }

  /** Les projectiles du boss blessent le joueur. @returns {void} */
  gererProjectilesEnnemis() {
    for (const p of this.projectilesEnnemis) {
      if (p.vivant && p.touche(this.joueur)) {
        this.joueur.prendreDegats(p.degats);
        p.vivant = false;
      }
    }
  }

  /** Ramasse les gemmes (XP) et les coffres (bonus) touchés. @returns {void} */
  gererRamassages() {
    for (const gemme of this.gemmes) {
      if (!gemme.touche(this.joueur)) continue;
      gemme.vivant = false;
      this.niveauxEnAttente += this.joueur.gagnerXp(gemme.valeur);
    }
    for (const coffre of this.coffres) {
      if (!coffre.touche(this.joueur)) continue;
      coffre.vivant = false;
      this.coffresEnAttente++;
      this.particules.emettre(coffre.x, coffre.y, ["#ffd740", "#fff59d", "#ffffff"], 18, 200, 5);
    }
    for (const potion of this.potions) {
      if (!potion.touche(this.joueur)) continue;
      potion.vivant = false;
      this.joueur.soigner(CONFIG.POTION.SOIN);      // soigner() respecte le plafond de PV max
      this.afficherMessage(I18n.t("msg.potion", { pv: CONFIG.POTION.SOIN }), 2);
      this.particules.emettre(potion.x, potion.y, ["#ff5252", "#ff8a80", "#ffffff"], 14, 160, 4);
    }
  }

  /** Retire des tableaux toutes les entités mortes. @returns {void} */
  nettoyerEntitesMortes() {
    this.ennemis = this.ennemis.filter((e) => e.vivant);
    this.projectiles = this.projectiles.filter((p) => p.vivant);
    this.projectilesEnnemis = this.projectilesEnnemis.filter((p) => p.vivant);
    this.gemmes = this.gemmes.filter((g) => g.vivant);
    this.coffres = this.coffres.filter((c) => c.vivant);
    this.potions = this.potions.filter((p) => p.vivant);
  }

  /** Vérifie la mort du joueur, puis les montées de niveau en attente. @returns {void} */
  verifierEtatPartie() {
    if (this.etat !== "JEU") return;
    if (!this.joueur.vivant) this.commencerMort();
    else if (this.niveauxEnAttente > 0) this.proposerAmelioration();
    else if (this.coffresEnAttente > 0) this.proposerCoffre();
  }

  /** Lance l'animation de mort du héros avant l'écran de fin. @returns {void} */
  commencerMort() {
    this.etat = "MORT";
    this.minuteurMort = 1.4;
    this.joueur.jouerMort();
    this.input.reinitialiser();
  }

  /**
   * Pendant l'animation de mort : seuls le héros et les particules continuent de s'animer.
   * @param {number} dt - Temps écoulé (s). @returns {void}
   */
  mettreAJourMort(dt) {
    this.particules.mettreAJour(dt);
    this.joueur.mettreAJourAnimation(dt);
    this.minuteurMort -= dt;
    if (this.minuteurMort <= 0) this.terminerPartie("mort");
  }

  /** Met le jeu en pause et affiche le choix d'amélioration. @returns {void} */
  proposerAmelioration() {
    this.niveauxEnAttente--;
    this.etat = "AMELIORATION";
    const choix = this.upgradeManager.tirerChoix(this.joueur, 3);
    this.ui.afficherChoixAmelioration(this.joueur.niveau, choix, (amelioration) => {
      amelioration.appliquer(this.joueur);
      this.ui.cacher();
      this.input.oublierTouches();
      this.etat = "JEU";
    });
  }

  /** Affiche un message temporaire en haut de l'écran. @param {string} texte - Message. @param {number} duree - Durée (s). @returns {void} */
  afficherMessage(texte, duree) {
    this.message = { texte, duree };
  }

  /**
   * Calcule le score (10 points par ennemi + 1 par seconde survécue, + 5000 si victoire).
   * @param {boolean} victoire - true si le boss a été vaincu. @returns {number} Le score.
   */
  calculerScore(victoire = false) {
    return this.ennemisTues * 10 + Math.floor(this.vagues.tempsEcoule) + (victoire ? 5000 : 0);
  }

  /**
   * Termine la partie : sauvegarde le résultat et affiche l'écran de fin.
   * @param {string} raison - "mort", "abandon" ou "victoire". @returns {void}
   */
  terminerPartie(raison = "mort") {
    if (this.etat === "GAME_OVER") return;
    this.etat = "GAME_OVER";
    const titres = { mort: I18n.t("fin.mort"), abandon: I18n.t("fin.abandon"), victoire: I18n.t("fin.victoire") };
    const score = this.calculerScore(raison === "victoire");
    const bilan = { titre: titres[raison], score, niveau: this.joueur.niveau, ennemisTues: this.ennemisTues,
                    duree: this.vagues.tempsEcoule, piecesGagnees: Math.floor(score / 15) };
    const { donnees, nouveauRecord } = this.storage.enregistrerPartie(bilan.score, bilan.niveau, bilan.piecesGagnees);
    this.ui.afficherGameOver(bilan, donnees, nouveauRecord, () => this.lancerPartie(), () => this.ouvrirBoutique());
  }

  /** @returns {number} Largeur de l'écran en unités de l'interface (l'interface est mise à l'échelle séparément du monde). */
  largeurHud() {
    return this.affichage.largeur / this.affichage.echelleHud;
  }

  /** @returns {number} Hauteur de l'écran en unités de l'interface. */
  hauteurHud() {
    return this.affichage.hauteur / this.affichage.echelleHud;
  }

  /** Dessine une image : monde (zoomé et décalé par la caméra), vignette, interface puis joystick. @returns {void} */
  dessiner() {
    const ctx = this.ctx, a = this.affichage;
    ctx.imageSmoothingEnabled = false;          // garde des pixels nets pour les sprites
    ctx.clearRect(0, 0, a.largeur, a.hauteur);
    ctx.save();
    ctx.scale(a.zoom, a.zoom);
    ctx.translate(-Math.round(this.camera.x * a.zoom) / a.zoom, -Math.round(this.camera.y * a.zoom) / a.zoom);
    this.carte.dessiner(ctx, this.camera, this.tempsGlobal);
    this.gemmes.forEach((g) => g.dessiner(ctx));
    this.coffres.forEach((c) => c.dessiner(ctx));
    this.potions.forEach((p) => p.dessiner(ctx));
    this.joueur.armes.forEach((arme) => arme.dessinerSol(ctx, this.joueur));
    this.ennemis.forEach((e) => e.dessiner(ctx));
    this.joueur.armes.forEach((arme) => arme.dessiner(ctx, this.joueur));
    this.projectiles.forEach((p) => p.dessiner(ctx));
    this.projectilesEnnemis.forEach((p) => p.dessiner(ctx));
    this.joueur.dessiner(ctx);
    this.particules.dessiner(ctx);
    ctx.restore();
    this.dessinerVignette();
    ctx.save();
    ctx.scale(a.echelleHud, a.echelleHud);
    this.dessinerHud();
    this.dessinerMinicarte();
    ctx.restore();
    this.input.joystick.dessiner(ctx, a.densite);
  }

  /** Assombrit très légèrement les bords de l'écran (effet de profondeur). @returns {void} */
  dessinerVignette() {
    const ctx = this.ctx, l = this.affichage.largeur, h = this.affichage.hauteur;
    const degrade = ctx.createRadialGradient(l / 2, h / 2, h * 0.55, l / 2, h / 2, l * 0.7);
    degrade.addColorStop(0, "rgba(0,0,0,0)");
    degrade.addColorStop(1, "rgba(0,0,0,0.25)");
    ctx.fillStyle = degrade;
    ctx.fillRect(0, 0, l, h);
  }

  /**
   * Écrit un texte avec une ombre portée (lisible sur tous les fonds).
   * @param {string} texte - Texte. @param {number} x - X. @param {number} y - Y.
   * @param {string} alignement - "left", "center" ou "right". @param {number} taille - Taille de police (unités de l'interface). @param {string} couleur - Couleur. @returns {void}
   */
  ecrireTexte(texte, x, y, alignement = "left", taille = 12, couleur = "#ffffff") {
    const ctx = this.ctx;
    // Arabe : police système (la police pixel n'a pas ces lettres) et sens de lecture de droite à gauche
    ctx.font = I18n.estRtl() ? `${taille + 2}px Tahoma, "Segoe UI", Arial, sans-serif` : `${taille}px "Press Start 2P", "Courier New", monospace`;
    ctx.direction = I18n.estRtl() ? "rtl" : "ltr";
    ctx.textAlign = alignement;
    ctx.fillStyle = "#000"; ctx.fillText(texte, x + 2, y + 2);
    ctx.fillStyle = couleur; ctx.fillText(texte, x, y);
  }

  /** Dessine un panneau sombre semi-transparent derrière du texte. @param {number} x - X. @param {number} y - Y. @param {number} largeur - Largeur. @param {number} hauteur - Hauteur. @returns {void} */
  dessinerPanneau(x, y, largeur, hauteur) {
    this.ctx.fillStyle = "rgba(10,10,20,0.65)";
    this.ctx.fillRect(x, y, largeur, hauteur);
    this.ctx.strokeStyle = "rgba(255,255,255,0.3)";
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(x + 1, y + 1, largeur - 2, hauteur - 2);
  }

  /**
   * Dessine une barre de progression encadrée.
   * @param {number} x - X. @param {number} y - Y. @param {number} largeur - Largeur. @param {number} hauteur - Hauteur.
   * @param {number} ratio - Remplissage (0 à 1). @param {string} couleur - Couleur de remplissage. @returns {void}
   */
  dessinerBarre(x, y, largeur, hauteur, ratio, couleur) {
    const ctx = this.ctx;
    ctx.fillStyle = "#000"; ctx.fillRect(x - 2, y - 2, largeur + 4, hauteur + 4);
    ctx.fillStyle = "#3a3a4a"; ctx.fillRect(x, y, largeur, hauteur);
    const rempli = largeur * MathUtils.borner(ratio, 0, 1);
    ctx.fillStyle = couleur; ctx.fillRect(x, y, rempli, hauteur);
    ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillRect(x, y, rempli, 3);
  }

  /** @param {number} secondes - Durée. @returns {string} Durée au format m:ss. */
  formaterTemps(secondes) {
    const s = Math.max(0, Math.floor(secondes));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  /**
   * Dessine l'interface (XP, PV, chrono, boss, score, armes, compétences, coffres).
   * Sur smartphone, l'interface est « compacte » : panneaux plus petits, listes résumées, place laissée au bouton ⏸.
   * @returns {void}
   */
  dessinerHud() {
    const j = this.joueur, A = this.affichage, L = this.largeurHud(), H = this.hauteurHud(), c = A.compact;
    const mg = Math.max(c ? 8 : 10, A.margeGauche);                              // marge gauche (encoche comprise)
    const md = Math.max(c ? 8 : 10, A.margeDroite) + (A.tactile ? 56 : 0);       // marge droite (bouton ⏸ compris)
    this.dessinerBarre(4, 4, L - 8, c ? 8 : 10, j.xp / j.xpPourNiveauSuivant, "#69f0ae");
    // Vie et niveau
    const lp = c ? 210 : 340, hp = c ? 50 : 70, hb = c ? 16 : 22;
    this.dessinerPanneau(mg, 20, lp, hp);
    this.dessinerBarre(mg + 10, 28, lp - 20, hb, j.pv / j.pvMax, "#d32f2f");
    this.ecrireTexte(`${I18n.t("hud.pv")} ${Math.ceil(j.pv)}/${Math.round(j.pvMax)}`, mg + lp / 2, 28 + hb - (c ? 4 : 5), "center", c ? 11 : 13);
    this.ecrireTexte(`${I18n.t("hud.niveau")} ${j.niveau}`, mg + 10, 20 + hp - 8, "left", c ? 11 : 13, "#ffd54f");
    // Chrono et compte à rebours du boss
    const lc = c ? 150 : 280, hc = c ? 44 : 56;
    this.dessinerPanneau(L / 2 - lc / 2, 20, lc, hc);
    this.ecrireTexte(this.formaterTemps(this.vagues.tempsEcoule), L / 2, 20 + (c ? 24 : 34), "center", c ? 16 : 20);
    const restant = CONFIG.DUREE_BOSS - this.vagues.tempsEcoule;
    this.ecrireTexte(restant > 0 ? I18n.t("hud.boss", { t: this.formaterTemps(restant) }) : I18n.t("hud.bossEnCours"), L / 2, 20 + hc - 7, "center", c ? 8 : 11, "#ff80ab");
    // Score
    const ls = c ? 170 : 280, hs = c ? 50 : 70, xs = L - md - ls;
    this.dessinerPanneau(xs, 20, ls, hs);
    this.ecrireTexte(`${I18n.t("hud.score")} ${this.calculerScore()}`, xs + ls - 10, 20 + (c ? 22 : 34), "right", c ? 11 : 13);
    this.ecrireTexte(`${I18n.t(c ? "hud.tuesCourt" : "hud.tues")} ${this.ennemisTues}`, xs + ls - 10, 20 + hs - 9, "right", c ? 8 : 11, "#cfd8dc");
    // Barre de vie du boss
    const bas = 20 + Math.max(hp, hc, hs) + 8;
    if (this.boss && this.boss.vivant) {
      const lb = Math.min(540, L - 2 * mg - 20), hbb = c ? 44 : 52;
      this.dessinerPanneau(L / 2 - lb / 2, bas, lb, hbb);
      this.ecrireTexte(I18n.t("boss.nom"), L / 2, bas + (c ? 17 : 22), "center", c ? 10 : 12, "#ff80ab");
      this.dessinerBarre(L / 2 - lb / 2 + 14, bas + (c ? 25 : 30), lb - 28, c ? 12 : 14, this.boss.pv / this.boss.pvMax, "#e91e63");
    }
    // Armes, compétences et bonus de coffres (résumés sur smartphone)
    const lignes = j.armes.map((a) => ({ texte: `⚔ ${a.nom} ${a.niveau}`, couleur: "#ffffff" }));
    const totalBonus = j.perforationBonus + j.ricochets + j.rebondsMurs + j.fouetDirections;
    if (c) {
      if (j.passives.length > 0) lignes.push({ texte: I18n.t("hud.competences", { n: j.passives.length }), couleur: "#b3e5fc" });
      if (totalBonus > 0) lignes.push({ texte: I18n.t("hud.bonus", { n: totalBonus }), couleur: "#ffd740" });
    } else {
      j.passives.forEach((p) => lignes.push({ texte: `✦ ${p.nom} ${p.niveau}`, couleur: "#b3e5fc" }));
      if (j.perforationBonus > 0) lignes.push({ texte: I18n.t("hud.perforation", { n: j.perforationBonus }), couleur: "#ffd740" });
      if (j.ricochets > 0) lignes.push({ texte: I18n.t("hud.ricochets", { n: j.ricochets }), couleur: "#ffd740" });
      if (j.rebondsMurs > 0) lignes.push({ texte: I18n.t("hud.rebonds", { n: j.rebondsMurs }), couleur: "#ffd740" });
      if (j.fouetDirections > 0) lignes.push({ texte: I18n.t("hud.fouet", { n: j.fouetDirections }), couleur: "#ffd740" });
    }
    const taille = c ? 9 : 11, pas = c ? 14 : 20, hauteurListe = lignes.length * pas + 12;
    const hautListe = H - hauteurListe - 10;
    this.dessinerPanneau(mg, hautListe, c ? 205 : 330, hauteurListe);
    lignes.forEach((l, i) => this.ecrireTexte(l.texte, mg + 10, hautListe + 6 + taille + i * pas, "left", taille, l.couleur));
    // Message temporaire (coffre, boss…)
    if (this.message) {
      const lm = Math.min(600, L - 40), ym = H * 0.24;
      this.dessinerPanneau(L / 2 - lm / 2, ym, lm, c ? 34 : 46);
      this.ecrireTexte(this.message.texte, L / 2, ym + (c ? 22 : 30), "center", c ? 10 : 14, "#ffd740");
    }
  }

  /** Dessine la mini-carte (gemmes, coffres, boss, joueur, zone visible) en bas à droite. @returns {void} */
  dessinerMinicarte() {
    const ctx = this.ctx, c = this.carte, A = this.affichage, L = this.largeurHud(), H = this.hauteurHud();
    const largeur = A.compact ? 130 : 200, hauteur = largeur * c.hauteur / c.largeur;
    const x0 = L - largeur - Math.max(14, A.margeDroite) - 4, y0 = H - hauteur - 14, echelle = largeur / c.largeur;
    this.dessinerPanneau(x0 - 4, y0 - 4, largeur + 8, hauteur + 8);
    this.gemmes.forEach((g) => {
      ctx.fillStyle = g.valeur >= CONFIG.GEMMES.VALEUR_GROSSE ? CONFIG.GEMMES.COULEUR_GROSSE : CONFIG.GEMMES.COULEUR_PETITE;
      ctx.fillRect(x0 + g.x * echelle, y0 + g.y * echelle, 2, 2);
    });
    ctx.fillStyle = "#ffd740";
    this.coffres.forEach((k) => ctx.fillRect(x0 + k.x * echelle - 2, y0 + k.y * echelle - 2, 5, 5));
    if (this.boss && this.boss.vivant) { ctx.fillStyle = "#ff2fd0"; ctx.fillRect(x0 + this.boss.x * echelle - 3, y0 + this.boss.y * echelle - 3, 7, 7); }
    ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 1;
    ctx.strokeRect(x0 + this.camera.x * echelle, y0 + this.camera.y * echelle, this.camera.largeur * echelle, this.camera.hauteur * echelle);
    ctx.fillStyle = "#4fc3f7";
    ctx.fillRect(x0 + this.joueur.x * echelle - 2, y0 + this.joueur.y * echelle - 2, 5, 5);
  }
}
