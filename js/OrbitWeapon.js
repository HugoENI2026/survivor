/**
 * Épées tournantes : des épées identiques à celle du héros (lame crème à contour sombre, garde dorée)
 * tournent autour de lui, pointe en avant, et blessent les ennemis qu'elles touchent.
 */
class OrbitWeapon extends Weapon {
  /** Crée l'arme (niveau 1 : 2 épées). */
  constructor() {
    super("epees");
    this.angle = 0;
  }

  /** @returns {number} Nombre d'épées. */
  nombreOrbes(niveau = this.niveau) { return niveau + 1; }

  /** @returns {number} Rayon de l'orbite (px). */
  rayonOrbite(niveau = this.niveau) { return 80 + 6 * niveau; }

  /**
   * Calcule la position et l'orientation de chaque épée (la pointe suit le sens de rotation).
   * @param {Player} joueur - Le joueur. @returns {{x:number,y:number,angle:number}[]} Les épées.
   */
  positionsOrbes(joueur) {
    const epees = [];
    for (let i = 0; i < this.nombreOrbes(); i++) {
      const a = this.angle + (i * Math.PI * 2) / this.nombreOrbes();
      epees.push({ x: joueur.x + Math.cos(a) * this.rayonOrbite(), y: joueur.y + Math.sin(a) * this.rayonOrbite(), angle: a + Math.PI / 2 });
    }
    return epees;
  }

  /**
   * Points qui servent à détecter les touches le long de la lame (vers la garde, milieu, vers la pointe).
   * @param {{x:number,y:number,angle:number}} epee - Une épée. @returns {{x:number,y:number}[]} Trois points.
   */
  pointsDeLame(epee) {
    return [-16, 4, 24].map((d) => ({ x: epee.x + Math.cos(epee.angle) * d, y: epee.y + Math.sin(epee.angle) * d }));
  }

  /**
   * Fait tourner les épées et blesse les ennemis touchés.
   * @param {number} dt - Temps écoulé (s). @param {Game} jeu - Le jeu. @returns {void}
   */
  mettreAJour(dt, jeu) {
    this.angle += 3 * dt;
    const degats = jeu.joueur.degats * 0.7;
    for (const epee of this.positionsOrbes(jeu.joueur)) {
      const points = this.pointsDeLame(epee);
      for (const ennemi of jeu.ennemis) {
        if (!ennemi.vivant || !ennemi.peutEtreTouche()) continue;
        if (points.some((p) => MathUtils.distance(p.x, p.y, ennemi.x, ennemi.y) < 10 + ennemi.rayon)) {
          ennemi.marquerTouche(0.4);
          jeu.infligerDegats(ennemi, degats);
        }
      }
    }
  }

  /**
   * Dessine les épées (sprite de l'épée du héros, agrandi) avec une légère traînée derrière chaque lame.
   * @param {CanvasRenderingContext2D} ctx - Contexte. @param {Player} joueur - Le joueur. @returns {void}
   */
  dessiner(ctx, joueur) {
    for (let traine = 2; traine >= 0; traine--) {
      ctx.globalAlpha = traine === 0 ? 1 : 0.22 / traine;
      const decalage = this.angle - traine * 0.14;
      for (let i = 0; i < this.nombreOrbes(); i++) {
        const a = decalage + (i * Math.PI * 2) / this.nombreOrbes();
        SpriteLibrary.dessinerAvecRotation(ctx, "epee", joueur.x + Math.cos(a) * this.rayonOrbite(), joueur.y + Math.sin(a) * this.rayonOrbite(), a + Math.PI / 2);
      }
    }
    ctx.globalAlpha = 1;
  }
  /**
   * Caractéristiques chiffrées pour la description des améliorations.
   * @param {number} niveau - Niveau à décrire. @returns {{cle: string, valeur: string|number}[]} Liste de caractéristiques.
   */
  caracteristiques(niveau) {
    return [{ cle: "epees", valeur: this.nombreOrbes(niveau) }, { cle: "rayon", valeur: `${this.rayonOrbite(niveau)} px` }];
  }
}
