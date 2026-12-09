/**
 * Joystick virtuel « flottant » : il apparaît là où le doigt se pose, et suit le doigt s'il s'éloigne trop.
 * Les positions sont exprimées en pixels CSS (comme les évènements tactiles).
 */
class VirtualJoystick {
  /** Crée un joystick inactif. */
  constructor() {
    this.actif = false;
    this.idPointeur = null;            // identifiant du doigt qui pilote le joystick (les autres doigts sont ignorés)
    this.origine = { x: 0, y: 0 };     // centre du joystick (là où le doigt s'est posé)
    this.position = { x: 0, y: 0 };    // position actuelle du doigt
    this.rayon = 60;                   // distance du doigt pour la vitesse maximale
    this.zoneMorte = 0.15;             // en dessous de cette inclinaison (0 à 1), le joueur ne bouge pas
  }

  /**
   * Active le joystick si aucun doigt ne le pilote déjà.
   * @param {number} id - Identifiant du doigt. @param {number} x - X du doigt. @param {number} y - Y du doigt.
   * @returns {boolean} true si ce doigt pilote maintenant le joystick.
   */
  activer(id, x, y) {
    if (this.actif) return false;
    this.actif = true;
    this.idPointeur = id;
    this.origine = { x, y };
    this.position = { x, y };
    return true;
  }

  /**
   * Met à jour la position du doigt ; si le doigt dépasse le rayon, le centre du joystick le suit.
   * @param {number} id - Identifiant du doigt. @param {number} x - X du doigt. @param {number} y - Y du doigt. @returns {void}
   */
  deplacer(id, x, y) {
    if (!this.actif || id !== this.idPointeur) return;
    this.position = { x, y };
    const dx = x - this.origine.x, dy = y - this.origine.y;
    const distance = Math.hypot(dx, dy);
    if (distance > this.rayon) {
      const exces = distance - this.rayon;
      this.origine = { x: this.origine.x + (dx / distance) * exces, y: this.origine.y + (dy / distance) * exces };
    }
  }

  /** Relâche le joystick si c'est bien ce doigt qui se lève. @param {number} id - Identifiant du doigt. @returns {void} */
  relacher(id) {
    if (id === this.idPointeur) this.reinitialiser();
  }

  /** Désactive le joystick. @returns {void} */
  reinitialiser() {
    this.actif = false;
    this.idPointeur = null;
  }

  /**
   * Donne l'axe de déplacement : direction du doigt, longueur = inclinaison (0 à 1, zone morte comprise).
   * @returns {{x: number, y: number}} L'axe (0,0 si le joystick est inactif ou dans la zone morte).
   */
  obtenirAxe() {
    if (!this.actif) return { x: 0, y: 0 };
    const dx = this.position.x - this.origine.x, dy = this.position.y - this.origine.y;
    const distance = Math.hypot(dx, dy);
    const force = Math.min(1, distance / this.rayon);
    if (distance === 0 || force < this.zoneMorte) return { x: 0, y: 0 };
    return { x: (dx / distance) * force, y: (dy / distance) * force };
  }

  /**
   * Dessine le joystick (anneau + bouton) par-dessus le jeu.
   * @param {CanvasRenderingContext2D} ctx - Contexte (en pixels du canvas). @param {number} densite - Pixels du canvas par pixel CSS. @returns {void}
   */
  dessiner(ctx, densite) {
    if (!this.actif) return;
    const axe = this.obtenirAxe();
    const ox = this.origine.x * densite, oy = this.origine.y * densite, r = this.rayon * densite;
    ctx.beginPath(); ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.10)"; ctx.fill();
    ctx.lineWidth = 3 * densite; ctx.strokeStyle = "rgba(255,255,255,0.45)"; ctx.stroke();
    ctx.beginPath(); ctx.arc(ox + axe.x * r, oy + axe.y * r, 26 * densite, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.fill();
    ctx.lineWidth = 2 * densite; ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.stroke();
  }
}
