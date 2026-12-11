/**
 * Foudre : frappe plusieurs ennemis visibles tirés au hasard (un éclair par niveau).
 */
class LightningWeapon extends Weapon {
  /** Crée l'arme (niveau 1). */
  constructor() {
    super("foudre");
    this.minuteur = 1;
    this.eclairs = [];      // éclairs à dessiner : {points, duree}
  }

  /** @returns {number} Délai entre deux orages (s). */
  calculerDelai(niveau = this.niveau) { return Math.max(1.2, 2.2 - 0.2 * (niveau - 1)); }

  /** @returns {number} Nombre d'éclairs par orage. */
  nombreEclairs(niveau = this.niveau) { return niveau; }

  /**
   * Fabrique le tracé en zigzag d'un éclair tombant du ciel jusqu'à la cible.
   * @param {number} x - X de la cible. @param {number} y - Y de la cible. @returns {{points: {x:number,y:number}[], duree: number}} L'éclair.
   */
  creerEclair(x, y) {
    const segments = 6, points = [];
    for (let i = 0; i <= segments; i++) {
      points.push({ x: x + (i === segments ? 0 : MathUtils.aleatoire(-18, 18)), y: y - 320 + (i / segments) * 320 });
    }
    return { points, duree: 0.25 };
  }

  /**
   * Fait vivre les éclairs et déclenche un nouvel orage quand le délai est écoulé.
   * @param {number} dt - Temps écoulé (s). @param {Game} jeu - Le jeu. @returns {void}
   */
  mettreAJour(dt, jeu) {
    this.eclairs.forEach((e) => { e.duree -= dt; });
    this.eclairs = this.eclairs.filter((e) => e.duree > 0);
    this.minuteur -= dt;
    if (this.minuteur > 0) return;
    const candidats = jeu.ennemis.filter((e) => e.vivant && jeu.camera.estVisible(e.x, e.y));
    if (candidats.length === 0) return;
    this.minuteur = this.calculerDelai();
    const degats = jeu.joueur.degats * 1.8;
    for (let i = 0; i < this.nombreEclairs() && candidats.length > 0; i++) {
      const cible = candidats.splice(Math.floor(Math.random() * candidats.length), 1)[0];
      jeu.infligerDegats(cible, degats);
      this.eclairs.push(this.creerEclair(cible.x, cible.y));
    }
  }

  /**
   * Dessine les éclairs (trait jaune avec cœur blanc).
   * @param {CanvasRenderingContext2D} ctx - Contexte. @returns {void}
   */
  dessiner(ctx) {
    for (const eclair of this.eclairs) {
      ctx.beginPath();
      eclair.points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.lineWidth = 6; ctx.strokeStyle = "#fff176"; ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    }
  }
  /**
   * Caractéristiques chiffrées pour la description des améliorations.
   * @param {number} niveau - Niveau à décrire. @returns {{cle: string, valeur: string|number}[]} Liste de caractéristiques.
   */
  caracteristiques(niveau) {
    return [{ cle: "delai", valeur: `${I18n.nombre(this.calculerDelai(niveau))} s` }, { cle: "eclairs", valeur: this.nombreEclairs(niveau) }];
  }
}
