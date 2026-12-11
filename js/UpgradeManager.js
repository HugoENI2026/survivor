/**
 * Construit les choix proposés : à chaque niveau (armes nouvelles ou améliorées, compétences passives, repas de secours)
 * et à l'ouverture d'un coffre (bonus de projectiles, amélioration du fouet). Chaque choix a un nom, une courte
 * description et des lignes de détail qui indiquent l'effet concret (ex. « Délai : 0,7 s → 0,6 s »).
 */
class UpgradeManager {
  /** Définit les armes obtenables et les compétences passives disponibles. */
  constructor() {
    this.fabriquesArmes = [
      () => new OrbitWeapon(), () => new AuraWeapon(), () => new ThrowingAxe(),
      () => new WhipWeapon(), () => new LightningWeapon(), () => new FireTrail(), () => new Crossbow()
    ];
    this.fabriquesPassives = [
      () => new PassiveSkill("volDeVie", (j) => { j.volDeVie += 0.04; }, (n) => n * 4),
      () => new PassiveSkill("regeneration", (j) => { j.regeneration += 0.5; }, (n) => n * 0.5),
      () => new PassiveSkill("armure", (j) => { j.armure += 1; }, (n) => n),
      () => new PassiveSkill("critique", (j) => { j.chanceCritique += 0.08; }, (n) => n * 8),
      () => new PassiveSkill("puissance", (j) => { j.degats *= 1.15; }, (n) => Math.round((1.15 ** n - 1) * 100)),
      () => new PassiveSkill("agilite", (j) => { j.vitesse *= 1.07; }, (n) => Math.round((1.07 ** n - 1) * 100)),
      () => new PassiveSkill("vitalite", (j) => { j.pvMax += 20; j.soigner(20); }, (n) => 20 * n),
      () => new PassiveSkill("aimant", (j) => { j.rayonAimant *= 1.3; }, (n) => Math.round((1.3 ** n - 1) * 100)),
      () => new PassiveSkill("sagesse", (j) => { j.bonusXp += 0.12; }, (n) => 12 * n)
    ];
  }

  /**
   * Liste toutes les améliorations possibles à la montée de niveau.
   * @param {Player} joueur - Le joueur. @returns {Object[]} Liste {nom, description, details (lignes), appliquer(joueur)}.
   */
  construireChoixPossibles(joueur) {
    const choix = [{ nom: I18n.t("festin.nom"), description: I18n.t("festin.desc"), details: [], appliquer: (j) => j.soigner(50) }];
    for (const arme of joueur.armes) {
      if (!arme.peutEtreAmelioree()) continue;
      choix.push({ nom: I18n.t("niveau.niveauSuivant", { nom: arme.nom, n: arme.niveau + 1 }), description: arme.description,
                   details: arme.decrireAmelioration(), appliquer: () => arme.ameliorer() });
    }
    for (const fabrique of this.fabriquesArmes) {
      const modele = fabrique();
      if (joueur.obtenirArme(modele.id)) continue;
      choix.push({ nom: I18n.t("niveau.nouvelleArme", { nom: modele.nom }), description: modele.description,
                   details: modele.decrireStats(), appliquer: (j) => j.ajouterArme(modele) });
    }
    for (const fabrique of this.fabriquesPassives) {
      const modele = fabrique();
      const possedee = joueur.obtenirPassive(modele.id);
      if (possedee && possedee.peutEtreAmelioree()) {
        choix.push({ nom: I18n.t("niveau.niveauSuivant", { nom: possedee.nom, n: possedee.niveau + 1 }), description: "",
                     details: [possedee.decrireAmelioration()], appliquer: (j) => possedee.monterDeNiveau(j) });
      } else if (!possedee) {
        choix.push({ nom: I18n.t("niveau.nouvelleCompetence", { nom: modele.nom }), description: "",
                     details: [modele.decrireAmelioration()], appliquer: (j) => { j.ajouterPassive(modele); modele.monterDeNiveau(j); } });
      }
    }
    return choix;
  }

  /**
   * Mélange une liste (Fisher-Yates) sans modifier l'original.
   * @param {Array} liste - La liste. @returns {Array} Une copie mélangée.
   */
  melanger(liste) {
    const copie = [...liste];
    for (let i = copie.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copie[i], copie[j]] = [copie[j], copie[i]];
    }
    return copie;
  }

  /**
   * Tire au hasard des choix différents pour la montée de niveau.
   * @param {Player} joueur - Le joueur. @param {number} nombre - Nombre de choix. @returns {Object[]} Les choix.
   */
  tirerChoix(joueur, nombre = 3) {
    return this.melanger(this.construireChoixPossibles(joueur)).slice(0, nombre);
  }

  /**
   * Liste les bonus qu'un coffre peut offrir : perforation, ricochets, rebonds sur les murs (cumulables)
   * et, si le joueur possède le fouet, frappes supplémentaires du fouet (1 = derrière, 2 = derrière + gauche + droite).
   * @param {Player} joueur - Le joueur. @returns {Object[]} Liste {nom, description, details, appliquer(joueur)}.
   */
  construireBonusCoffre(joueur) {
    const bonus = [
      { nom: I18n.t("bonus.perforation.nom"), description: I18n.t("bonus.perforation.desc"),
        details: [I18n.t("bonus.perforation.detail", { a: joueur.perforationBonus, b: joueur.perforationBonus + 1 })], appliquer: (j) => { j.perforationBonus++; } },
      { nom: I18n.t("bonus.ricochet.nom"), description: I18n.t("bonus.ricochet.desc"),
        details: [I18n.t("bonus.ricochet.detail", { a: joueur.ricochets, b: joueur.ricochets + 1 })], appliquer: (j) => { j.ricochets++; } },
      { nom: I18n.t("bonus.rebonds.nom"), description: I18n.t("bonus.rebonds.desc"),
        details: [I18n.t("bonus.rebonds.detail", { a: joueur.rebondsMurs, b: joueur.rebondsMurs + 1 })], appliquer: (j) => { j.rebondsMurs++; } }
    ];
    const fouet = joueur.obtenirArme("fouet");
    if (fouet && joueur.fouetDirections < 2) {
      // Si le fouet frappe déjà derrière (niveau 3), le bonus débloque directement les côtés.
      const cible = (fouet.niveau >= 3 && joueur.fouetDirections === 0) ? 2 : joueur.fouetDirections + 1;
      bonus.push({ nom: I18n.t("bonus.fouet.nom"), description: I18n.t(cible === 1 ? "bonus.fouet.desc1" : "bonus.fouet.desc2"),
                   details: [], appliquer: (j) => { j.fouetDirections = cible; } });
    }
    return bonus;
  }

  /**
   * Tire au hasard les bonus proposés à l'ouverture d'un coffre.
   * @param {Player} joueur - Le joueur. @param {number} nombre - Nombre de choix. @returns {Object[]} Les choix.
   */
  tirerChoixCoffre(joueur, nombre = 3) {
    return this.melanger(this.construireBonusCoffre(joueur)).slice(0, nombre);
  }
}
