/**
 * Boutique : améliorations permanentes achetées avec les pièces et appliquées à chaque nouvelle partie.
 */
class ShopManager {
  /**
   * @param {StorageManager} storage - Gestionnaire de sauvegarde.
   */
  constructor(storage) {
    this.storage = storage;
    this.articles = [
      { id: "vitalite", nom: "Vitalité", description: "+15 PV max par niveau", coutBase: 25, niveauMax: 5,
        appliquer: (j, n) => { j.pvMax += 15 * n; j.pv = j.pvMax; } },
      { id: "puissance", nom: "Puissance", description: "+10 % de dégâts par niveau", coutBase: 30, niveauMax: 5,
        appliquer: (j, n) => { j.degats *= 1 + 0.1 * n; } },
      { id: "vitesse", nom: "Vitesse", description: "+5 % de vitesse par niveau", coutBase: 20, niveauMax: 5,
        appliquer: (j, n) => { j.vitesse *= 1 + 0.05 * n; } },
      { id: "aimant", nom: "Aimant", description: "+20 % de portée de ramassage par niveau", coutBase: 15, niveauMax: 5,
        appliquer: (j, n) => { j.rayonAimant *= 1 + 0.2 * n; } },
      { id: "sagesse", nom: "Sagesse", description: "+10 % d'XP gagnée par niveau", coutBase: 35, niveauMax: 5,
        appliquer: (j, n) => { j.bonusXp += 0.1 * n; } }
    ];
  }

  /**
   * @param {Object} donnees - Sauvegarde. @param {string} id - Article. @returns {number} Niveau acheté (0 si jamais acheté).
   */
  obtenirNiveau(donnees, id) {
    return donnees.ameliorations[id] || 0;
  }

  /**
   * @param {Object} article - Article. @param {number} niveau - Niveau actuel. @returns {number} Prix du niveau suivant.
   */
  calculerCout(article, niveau) {
    return article.coutBase * (niveau + 1);
  }

  /**
   * Prépare les articles pour l'affichage. @param {Object} donnees - Sauvegarde.
   * @returns {Object[]} Liste {id, nom, description, niveau, niveauMax, cout, maximum, achetable}.
   */
  listerArticles(donnees) {
    return this.articles.map((a) => {
      const niveau = this.obtenirNiveau(donnees, a.id);
      const cout = this.calculerCout(a, niveau);
      const maximum = niveau >= a.niveauMax;
      return { id: a.id, nom: a.nom, description: a.description, niveau, niveauMax: a.niveauMax,
               cout, maximum, achetable: !maximum && donnees.pieces >= cout };
    });
  }

  /**
   * Achète le niveau suivant d'un article (si assez de pièces) et sauvegarde.
   * @param {string} id - Article. @returns {boolean} true si l'achat a eu lieu.
   */
  acheter(id) {
    const donnees = this.storage.charger();
    const article = this.articles.find((a) => a.id === id);
    if (!article) return false;
    const niveau = this.obtenirNiveau(donnees, id);
    const cout = this.calculerCout(article, niveau);
    if (niveau >= article.niveauMax || donnees.pieces < cout) return false;
    donnees.pieces -= cout;
    donnees.ameliorations[id] = niveau + 1;
    this.storage.sauvegarder(donnees);
    return true;
  }

  /**
   * Applique au joueur toutes les améliorations achetées.
   * @param {Player} joueur - Le joueur. @returns {void}
   */
  appliquerAuJoueur(joueur) {
    const donnees = this.storage.charger();
    for (const article of this.articles) {
      const niveau = this.obtenirNiveau(donnees, article.id);
      if (niveau > 0) article.appliquer(joueur, niveau);
    }
  }
}
