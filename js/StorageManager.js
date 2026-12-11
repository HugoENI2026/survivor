/**
 * Gère la sauvegarde et le chargement de la progression dans le localStorage.
 */
class StorageManager {
  /**
   * @param {string} cle - Clé utilisée dans le localStorage.
   */
  constructor(cle) {
    this.cle = cle;
  }

  /**
   * Retourne la sauvegarde par défaut (nouvelle partie).
   * @returns {{meilleurScore: number, meilleurNiveau: number, pieces: number, ameliorations: Object}}
   */
  donneesParDefaut() {
    return { meilleurScore: 0, meilleurNiveau: 1, pieces: 0, ameliorations: {}, langue: null };
  }

  /**
   * Charge la progression depuis le localStorage (valeurs par défaut si absente ou corrompue).
   * @returns {Object} Les données de progression.
   */
  charger() {
    try {
      const texte = localStorage.getItem(this.cle);
      if (!texte) return this.donneesParDefaut();
      return { ...this.donneesParDefaut(), ...JSON.parse(texte) };
    } catch (erreur) {
      console.warn("Sauvegarde illisible, réinitialisation.", erreur);
      return this.donneesParDefaut();
    }
  }

  /**
   * Écrit la progression dans le localStorage.
   * @param {Object} donnees - Données à sauvegarder.
   * @returns {void}
   */
  sauvegarder(donnees) {
    try {
      localStorage.setItem(this.cle, JSON.stringify(donnees));
    } catch (erreur) {
      console.warn("Sauvegarde impossible.", erreur);
    }
  }

  /**
   * Enregistre le résultat d'une partie : met à jour le record et cumule les pièces.
   * @param {number} score - Score de la partie.
   * @param {number} niveau - Niveau atteint.
   * @param {number} piecesGagnees - Pièces gagnées pendant la partie.
   * @returns {{donnees: Object, nouveauRecord: boolean}} Données à jour et indicateur de record battu.
   */
  enregistrerPartie(score, niveau, piecesGagnees) {
    const donnees = this.charger();
    const nouveauRecord = score > donnees.meilleurScore;
    if (nouveauRecord) donnees.meilleurScore = score;
    donnees.meilleurNiveau = Math.max(donnees.meilleurNiveau, niveau);
    donnees.pieces += piecesGagnees;
    this.sauvegarder(donnees);
    return { donnees, nouveauRecord };
  }
  /**
   * Mémorise la langue choisie par le joueur.
   * @param {string} code - "fr", "en" ou "ar". @returns {void}
   */
  definirLangue(code) {
    const donnees = this.charger();
    donnees.langue = code;
    this.sauvegarder(donnees);
  }
}
