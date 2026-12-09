/**
 * Construit les choix proposés à chaque niveau : nouvelles armes, armes améliorées,
 * compétences passives (nouvelles ou améliorées) et repas de secours.
 */
class UpgradeManager {
  /** Définit les armes obtenables et les compétences passives disponibles. */
  constructor() {
    this.fabriquesArmes = [
      () => new OrbitWeapon(), () => new AuraWeapon(), () => new ThrowingAxe(),
      () => new WhipWeapon(), () => new LightningWeapon(), () => new FireTrail()
    ];
    this.fabriquesPassives = [
      () => new PassiveSkill("volDeVie", "Vol de vie", "+4 % des dégâts rendus en PV par niveau", (j) => { j.volDeVie += 0.04; }),
      () => new PassiveSkill("regeneration", "Régénération", "+0,5 PV par seconde par niveau", (j) => { j.regeneration += 0.5; }),
      () => new PassiveSkill("armure", "Armure", "-1 dégât reçu par niveau", (j) => { j.armure += 1; }),
      () => new PassiveSkill("critique", "Coup critique", "+8 % de chances de dégâts doublés", (j) => { j.chanceCritique += 0.08; }),
      () => new PassiveSkill("puissance", "Puissance", "+15 % de dégâts par niveau", (j) => { j.degats *= 1.15; }),
      () => new PassiveSkill("agilite", "Agilité", "+7 % de vitesse par niveau", (j) => { j.vitesse *= 1.07; }),
      () => new PassiveSkill("vitalite", "Vitalité", "+20 PV max (et +20 PV) par niveau", (j) => { j.pvMax += 20; j.soigner(20); }),
      () => new PassiveSkill("aimant", "Aimant", "+30 % de portée de ramassage", (j) => { j.rayonAimant *= 1.3; }),
      () => new PassiveSkill("sagesse", "Sagesse", "+12 % d'XP gagnée par niveau", (j) => { j.bonusXp += 0.12; })
    ];
  }

  /**
   * Liste toutes les améliorations possibles pour l'état actuel du joueur.
   * @param {Player} joueur - Le joueur. @returns {Object[]} Liste {nom, description, appliquer(joueur)}.
   */
  construireChoixPossibles(joueur) {
    const choix = [{ nom: "Festin", description: "Récupère 50 PV", appliquer: (j) => j.soigner(50) }];
    for (const arme of joueur.armes) {
      if (arme.peutEtreAmelioree()) {
        choix.push({ nom: `${arme.nom} → niv. ${arme.niveau + 1}`, description: "Améliore l'arme", appliquer: () => arme.ameliorer() });
      }
    }
    for (const fabrique of this.fabriquesArmes) {
      const modele = fabrique();
      if (joueur.obtenirArme(modele.id)) continue;
      choix.push({ nom: `Nouvelle arme : ${modele.nom}`, description: modele.description, appliquer: (j) => j.ajouterArme(modele) });
    }
    for (const fabrique of this.fabriquesPassives) {
      const modele = fabrique();
      const possedee = joueur.obtenirPassive(modele.id);
      if (possedee && possedee.peutEtreAmelioree()) {
        choix.push({ nom: `${possedee.nom} → niv. ${possedee.niveau + 1}`, description: possedee.description,
                     appliquer: (j) => possedee.monterDeNiveau(j) });
      } else if (!possedee) {
        choix.push({ nom: `Compétence : ${modele.nom}`, description: modele.description,
                     appliquer: (j) => { j.ajouterPassive(modele); modele.monterDeNiveau(j); } });
      }
    }
    return choix;
  }

  /**
   * Tire au hasard des choix différents (mélange de Fisher-Yates).
   * @param {Player} joueur - Le joueur. @param {number} nombre - Nombre de choix. @returns {Object[]} Les choix.
   */
  tirerChoix(joueur, nombre = 3) {
    const copie = this.construireChoixPossibles(joueur);
    for (let i = copie.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copie[i], copie[j]] = [copie[j], copie[i]];
    }
    return copie.slice(0, nombre);
  }

  /**
   * Tire au hasard l'amélioration offerte par un coffre (elles se cumulent).
   * @returns {{nom: string, description: string, appliquer: Function}} Le bonus (appliquer(joueur) l'active).
   */
  tirerBonusCoffre() {
    const bonus = [
      { nom: "Projectiles perforants", description: "Les projectiles traversent 1 ennemi de plus", appliquer: (j) => { j.perforationBonus++; } },
      { nom: "Projectiles ricochants", description: "Les projectiles ricochent sur un autre ennemi", appliquer: (j) => { j.ricochets++; } },
      { nom: "Projectiles rebondissants", description: "Les projectiles rebondissent sur les murs", appliquer: (j) => { j.rebondsMurs++; } }
    ];
    return bonus[Math.floor(Math.random() * bonus.length)];
  }
}
