/**
 * Traduction : tous les textes du jeu en français (fr), anglais (en) et arabe (ar, écrit de droite à gauche).
 * Usage : I18n.t("cle", {parametre: valeur}). Si une clé manque dans une langue, le français est utilisé.
 */
class I18n {
  /** @returns {string} Langue du navigateur parmi "fr", "en", "ar" (français par défaut). */
  static detecter() {
    const code = ((typeof navigator !== "undefined" && navigator.language) || "fr").slice(0, 2);
    return I18n.LANGUES.includes(code) ? code : "fr";
  }

  /**
   * Change la langue du jeu et adapte la page (attributs lang/dir, textes fixes du HTML).
   * @param {string} code - "fr", "en" ou "ar". @returns {void}
   */
  static definir(code) {
    I18n.langue = I18n.LANGUES.includes(code) ? code : "fr";
    const racine = document.documentElement;
    if (racine) { racine.lang = I18n.langue; racine.dir = I18n.estRtl() ? "rtl" : "ltr"; }
    const rotation = document.getElementById("avis-rotation");
    if (rotation) rotation.innerHTML = `<div>📱 ↻<br><br>${I18n.t("rotation")}</div>`;
    const pause = document.getElementById("btn-pause");
    if (pause && pause.setAttribute) pause.setAttribute("aria-label", I18n.t("pause.aria"));
  }

  /** @returns {boolean} true si la langue actuelle s'écrit de droite à gauche (arabe). */
  static estRtl() {
    return I18n.langue === "ar";
  }

  /**
   * Traduit une clé et remplace les {parametres}.
   * @param {string} cle - Clé du texte. @param {Object} params - Valeurs à insérer, ex. {n: 3}. @returns {string} Le texte traduit.
   */
  static t(cle, params = {}) {
    let texte = I18n.TEXTES[I18n.langue][cle];
    if (texte === undefined) texte = I18n.TEXTES.fr[cle];
    if (texte === undefined) return cle;
    for (const [nom, valeur] of Object.entries(params)) texte = texte.split(`{${nom}}`).join(valeur);
    return texte;
  }

  /**
   * Formate un nombre (arrondi, sans zéros inutiles, virgule en français).
   * @param {number} valeur - Le nombre. @param {number} decimales - Décimales maximales. @returns {string} Le nombre formaté.
   */
  static nombre(valeur, decimales = 2) {
    return Number(valeur).toLocaleString(I18n.langue === "fr" ? "fr-FR" : "en-US", { maximumFractionDigits: decimales });
  }
}

I18n.LANGUES = ["fr", "en", "ar"];
I18n.NOMS = { fr: "Français", en: "English", ar: "العربية" };
I18n.langue = "fr";

I18n.TEXTES = {
  fr: {
    "menu.accroche": "Survis aux hordes de la nuit !",
    "aide.clavier": "Déplacement : ZQSD ou flèches — armes automatiques — Échap : pause",
    "aide.tactile": "Glisse le doigt pour te déplacer — armes automatiques — bouton ⏸ : pause",
    "menu.record": "Record", "menu.pieces": "Pièces",
    "bouton.jouer": "Jouer", "bouton.boutique": "🛒 Boutique", "bouton.pleinEcran": "⛶ Plein écran", "bouton.retour": "Retour",
    "bouton.rejouer": "Rejouer", "bouton.reprendre": "▶ Reprendre", "bouton.abandonner": "🏳 Abandonner", "bouton.confirmerAbandon": "Sûr ? Clique encore",
    "langue.titre": "Langue",
    "pause.titre": "⏸ Pause", "pause.aideClavier": "Appuie sur Échap pour reprendre", "pause.aideTactile": "Touche « Reprendre » pour continuer",
    "pause.pleinEcranIndisponible": "Plein écran indisponible sur cet appareil. Sur iPhone : Partager → Sur l'écran d'accueil.", "pause.aria": "Pause",
    "boutique.titre": "🛒 Boutique", "boutique.pieces": "🪙 Pièces", "boutique.niveau": "Niveau {n}/{max}", "boutique.max": "MAX",
    "boutique.vitalite.nom": "Vitalité", "boutique.vitalite.desc": "+15 PV max par niveau",
    "boutique.puissance.nom": "Puissance", "boutique.puissance.desc": "+10 % de dégâts par niveau",
    "boutique.vitesse.nom": "Vitesse", "boutique.vitesse.desc": "+5 % de vitesse par niveau",
    "boutique.aimant.nom": "Aimant", "boutique.aimant.desc": "+20 % de portée de ramassage par niveau",
    "boutique.sagesse.nom": "Sagesse", "boutique.sagesse.desc": "+10 % d'XP gagnée par niveau",
    "niveau.titre": "⬆️ Niveau {n} !", "niveau.invite": "Choisis une amélioration", "coffre.titre": "🎁 Coffre !", "coffre.invite": "Choisis un bonus",
    "niveau.nouvelleArme": "Nouvelle arme : {nom}", "niveau.nouvelleCompetence": "Compétence : {nom}", "niveau.niveauSuivant": "{nom} → niv. {n}",
    "festin.nom": "Festin", "festin.desc": "Soigne 50 PV (sans dépasser le maximum)",
    "fin.mort": "💀 Game Over", "fin.abandon": "🏳 Partie abandonnée", "fin.victoire": "🏆 Victoire !", "fin.record": "🎉 Nouveau record !",
    "fin.score": "Score : {score} — 🏆 Record : {record}", "fin.details": "Niveau {niveau} · {ennemis} ennemis · {duree} s", "fin.pieces": "🪙 +{gain} pièces (total : {total})",
    "hud.pv": "PV", "hud.niveau": "Niveau", "hud.score": "Score", "hud.tues": "Ennemis tués", "hud.tuesCourt": "Tués",
    "hud.boss": "Boss dans {t}", "hud.bossEnCours": "BOSS EN COURS", "hud.competences": "✦ {n} compétences", "hud.bonus": "◆ Bonus coffres {n}",
    "hud.perforation": "◆ Perforation +{n}", "hud.ricochets": "◆ Ricochets +{n}", "hud.rebonds": "◆ Rebonds +{n}", "hud.fouet": "◆ Fouet : directions +{n}",
    "msg.coffre": "Coffre : {nom}", "msg.potion": "Potion : +{pv} PV", "msg.boss": "⚠ {boss} APPARAÎT !", "boss.nom": "SEIGNEUR DES OMBRES",
    "chargement": "Chargement des images…", "erreur.titre": "Erreur", "erreur.image": "Image introuvable : {chemin}",
    "erreur.aide": "Vérifie que le dossier assets/ est à côté de index.html.", "rotation": "Tourne ton téléphone en mode paysage",
    "sep.fleche": " → ", "sep.deuxPoints": " : ",
    "arme.lameVent.nom": "Lame de vent", "arme.lameVent.desc": "Projette une lame de vent depuis l'épée",
    "arme.epees.nom": "Épées tournantes", "arme.epees.desc": "Des épées comme la tienne tournent autour de toi",
    "arme.flammes.nom": "Flammes sacrées", "arme.flammes.desc": "Brûle les ennemis autour de toi",
    "arme.hache.nom": "Hache de lancer", "arme.hache.desc": "Haches lourdes qui retombent en perforant",
    "arme.fouet.nom": "Fouet", "arme.fouet.desc": "Frappe devant (puis derrière) toi",
    "arme.foudre.nom": "Foudre", "arme.foudre.desc": "Frappe des ennemis au hasard",
    "arme.braises.nom": "Traînée de feu", "arme.braises.desc": "Le sol brûle derrière toi et enflamme les ennemis 3 s",
    "arme.arbalete.nom": "Arbalète", "arme.arbalete.desc": "Tire des flèches dans des directions aléatoires",
    "stat.delai": "Délai", "stat.lames": "Lames par coup", "stat.fleches": "Flèches par tir", "stat.epees": "Épées", "stat.rayon": "Rayon",
    "stat.degats": "Dégâts", "stat.portee": "Portée", "stat.eclairs": "Éclairs par orage", "stat.haches": "Haches par lancer",
    "stat.duree": "Durée des flammes", "stat.brulure": "Brûlure par seconde", "stat.perfore": "Ennemis traversés", "stat.directions": "Directions de frappe",
    "passive.volDeVie.nom": "Vol de vie", "passive.volDeVie.desc": "Dégâts rendus en PV : {a} % → {b} %",
    "passive.regeneration.nom": "Régénération", "passive.regeneration.desc": "Soins : {a} → {b} PV/s",
    "passive.armure.nom": "Armure", "passive.armure.desc": "Dégâts reçus : -{a} → -{b} par coup",
    "passive.critique.nom": "Coup critique", "passive.critique.desc": "Chance de dégâts doublés : {a} % → {b} %",
    "passive.puissance.nom": "Puissance", "passive.puissance.desc": "Dégâts : +{a} % → +{b} %",
    "passive.agilite.nom": "Agilité", "passive.agilite.desc": "Vitesse de déplacement : +{a} % → +{b} %",
    "passive.vitalite.nom": "Vitalité", "passive.vitalite.desc": "PV max : +{a} → +{b} (et soigne 20 PV)",
    "passive.aimant.nom": "Aimant", "passive.aimant.desc": "Portée de ramassage : +{a} % → +{b} %",
    "passive.sagesse.nom": "Sagesse", "passive.sagesse.desc": "XP gagnée : +{a} % → +{b} %",
    "bonus.perforation.nom": "Projectiles perforants", "bonus.perforation.desc": "Les projectiles traversent un ennemi de plus", "bonus.perforation.detail": "Ennemis traversés en plus : {a} → {b}",
    "bonus.ricochet.nom": "Projectiles ricochants", "bonus.ricochet.desc": "Les projectiles ricochent sur un autre ennemi", "bonus.ricochet.detail": "Ricochets : {a} → {b}",
    "bonus.rebonds.nom": "Projectiles rebondissants", "bonus.rebonds.desc": "Les projectiles rebondissent sur les murs", "bonus.rebonds.detail": "Rebonds sur les murs : {a} → {b}",
    "bonus.fouet.nom": "Fouet multidirectionnel", "bonus.fouet.desc1": "Le fouet frappe aussi derrière toi", "bonus.fouet.desc2": "Le fouet frappe aussi derrière, à gauche et à droite"
  },
  en: {
    "menu.accroche": "Survive the hordes of the night!",
    "aide.clavier": "Move: WASD or arrows — weapons fire automatically — Esc: pause",
    "aide.tactile": "Drag your finger to move — weapons fire automatically — ⏸ button: pause",
    "menu.record": "Best", "menu.pieces": "Coins",
    "bouton.jouer": "Play", "bouton.boutique": "🛒 Shop", "bouton.pleinEcran": "⛶ Fullscreen", "bouton.retour": "Back",
    "bouton.rejouer": "Play again", "bouton.reprendre": "▶ Resume", "bouton.abandonner": "🏳 Give up", "bouton.confirmerAbandon": "Sure? Tap again",
    "langue.titre": "Language",
    "pause.titre": "⏸ Pause", "pause.aideClavier": "Press Esc to resume", "pause.aideTactile": "Tap “Resume” to continue",
    "pause.pleinEcranIndisponible": "Fullscreen is not available on this device. On iPhone: Share → Add to Home Screen.", "pause.aria": "Pause",
    "boutique.titre": "🛒 Shop", "boutique.pieces": "🪙 Coins", "boutique.niveau": "Level {n}/{max}", "boutique.max": "MAX",
    "boutique.vitalite.nom": "Vitality", "boutique.vitalite.desc": "+15 max HP per level",
    "boutique.puissance.nom": "Power", "boutique.puissance.desc": "+10% damage per level",
    "boutique.vitesse.nom": "Speed", "boutique.vitesse.desc": "+5% speed per level",
    "boutique.aimant.nom": "Magnet", "boutique.aimant.desc": "+20% pickup range per level",
    "boutique.sagesse.nom": "Wisdom", "boutique.sagesse.desc": "+10% XP gained per level",
    "niveau.titre": "⬆️ Level {n}!", "niveau.invite": "Choose an upgrade", "coffre.titre": "🎁 Chest!", "coffre.invite": "Choose a bonus",
    "niveau.nouvelleArme": "New weapon: {nom}", "niveau.nouvelleCompetence": "Skill: {nom}", "niveau.niveauSuivant": "{nom} → lvl {n}",
    "festin.nom": "Feast", "festin.desc": "Heals 50 HP (up to your maximum)",
    "fin.mort": "💀 Game Over", "fin.abandon": "🏳 Run abandoned", "fin.victoire": "🏆 Victory!", "fin.record": "🎉 New record!",
    "fin.score": "Score: {score} — 🏆 Best: {record}", "fin.details": "Level {niveau} · {ennemis} enemies · {duree} s", "fin.pieces": "🪙 +{gain} coins (total: {total})",
    "hud.pv": "HP", "hud.niveau": "Level", "hud.score": "Score", "hud.tues": "Enemies killed", "hud.tuesCourt": "Kills",
    "hud.boss": "Boss in {t}", "hud.bossEnCours": "BOSS FIGHT", "hud.competences": "✦ {n} skills", "hud.bonus": "◆ Chest bonuses {n}",
    "hud.perforation": "◆ Piercing +{n}", "hud.ricochets": "◆ Ricochets +{n}", "hud.rebonds": "◆ Wall bounces +{n}", "hud.fouet": "◆ Whip: directions +{n}",
    "msg.coffre": "Chest: {nom}", "msg.potion": "Potion: +{pv} HP", "msg.boss": "⚠ {boss} APPEARS!", "boss.nom": "LORD OF SHADOWS",
    "chargement": "Loading images…", "erreur.titre": "Error", "erreur.image": "Image not found: {chemin}",
    "erreur.aide": "Make sure the assets/ folder is next to index.html.", "rotation": "Turn your phone to landscape",
    "sep.fleche": " → ", "sep.deuxPoints": ": ",
    "arme.lameVent.nom": "Wind Blade", "arme.lameVent.desc": "Launches a wind blade from the sword",
    "arme.epees.nom": "Spinning Swords", "arme.epees.desc": "Swords like yours spin around you",
    "arme.flammes.nom": "Sacred Flames", "arme.flammes.desc": "Burns the enemies around you",
    "arme.hache.nom": "Throwing Axe", "arme.hache.desc": "Heavy axes that fall back down, piercing",
    "arme.fouet.nom": "Whip", "arme.fouet.desc": "Strikes in front of you (then behind)",
    "arme.foudre.nom": "Lightning", "arme.foudre.desc": "Strikes random enemies",
    "arme.braises.nom": "Fire Trail", "arme.braises.desc": "The ground burns behind you and sets enemies on fire for 3 s",
    "arme.arbalete.nom": "Crossbow", "arme.arbalete.desc": "Fires arrows in random directions",
    "stat.delai": "Delay", "stat.lames": "Blades per strike", "stat.fleches": "Arrows per volley", "stat.epees": "Swords", "stat.rayon": "Radius",
    "stat.degats": "Damage", "stat.portee": "Range", "stat.eclairs": "Bolts per storm", "stat.haches": "Axes per throw",
    "stat.duree": "Flame duration", "stat.brulure": "Burn per second", "stat.perfore": "Enemies pierced", "stat.directions": "Strike directions",
    "passive.volDeVie.nom": "Life Steal", "passive.volDeVie.desc": "Damage returned as HP: {a}% → {b}%",
    "passive.regeneration.nom": "Regeneration", "passive.regeneration.desc": "Healing: {a} → {b} HP/s",
    "passive.armure.nom": "Armor", "passive.armure.desc": "Damage taken: -{a} → -{b} per hit",
    "passive.critique.nom": "Critical Hit", "passive.critique.desc": "Double-damage chance: {a}% → {b}%",
    "passive.puissance.nom": "Power", "passive.puissance.desc": "Damage: +{a}% → +{b}%",
    "passive.agilite.nom": "Agility", "passive.agilite.desc": "Move speed: +{a}% → +{b}%",
    "passive.vitalite.nom": "Vitality", "passive.vitalite.desc": "Max HP: +{a} → +{b} (and heals 20 HP)",
    "passive.aimant.nom": "Magnet", "passive.aimant.desc": "Pickup range: +{a}% → +{b}%",
    "passive.sagesse.nom": "Wisdom", "passive.sagesse.desc": "XP gained: +{a}% → +{b}%",
    "bonus.perforation.nom": "Piercing Shots", "bonus.perforation.desc": "Projectiles pierce one more enemy", "bonus.perforation.detail": "Extra enemies pierced: {a} → {b}",
    "bonus.ricochet.nom": "Ricochet Shots", "bonus.ricochet.desc": "Projectiles ricochet to another enemy", "bonus.ricochet.detail": "Ricochets: {a} → {b}",
    "bonus.rebonds.nom": "Bouncing Shots", "bonus.rebonds.desc": "Projectiles bounce off the walls", "bonus.rebonds.detail": "Wall bounces: {a} → {b}",
    "bonus.fouet.nom": "Multi-direction Whip", "bonus.fouet.desc1": "The whip also strikes behind you", "bonus.fouet.desc2": "The whip also strikes behind, left and right"
  },
  ar: {
    "menu.accroche": "انجُ من جحافل الليل!",
    "aide.clavier": "الحركة: الأسهم أو WASD — الأسلحة تعمل تلقائيًا — Esc: إيقاف مؤقت",
    "aide.tactile": "حرّك إصبعك للتنقل — الأسلحة تعمل تلقائيًا — زر ⏸: إيقاف مؤقت",
    "menu.record": "الرقم القياسي", "menu.pieces": "العملات",
    "bouton.jouer": "العب", "bouton.boutique": "🛒 المتجر", "bouton.pleinEcran": "⛶ ملء الشاشة", "bouton.retour": "رجوع",
    "bouton.rejouer": "أعد اللعب", "bouton.reprendre": "▶ استئناف", "bouton.abandonner": "🏳 استسلام", "bouton.confirmerAbandon": "متأكد؟ اضغط مرة أخرى",
    "langue.titre": "اللغة",
    "pause.titre": "⏸ إيقاف مؤقت", "pause.aideClavier": "اضغط Esc للاستئناف", "pause.aideTactile": "اضغط «استئناف» للمتابعة",
    "pause.pleinEcranIndisponible": "وضع ملء الشاشة غير متاح على هذا الجهاز. على iPhone: مشاركة ← إضافة إلى الشاشة الرئيسية.", "pause.aria": "إيقاف مؤقت",
    "boutique.titre": "🛒 المتجر", "boutique.pieces": "🪙 العملات", "boutique.niveau": "المستوى {n}/{max}", "boutique.max": "الحد الأقصى",
    "boutique.vitalite.nom": "الحيوية", "boutique.vitalite.desc": "+15 صحة قصوى لكل مستوى",
    "boutique.puissance.nom": "القوة", "boutique.puissance.desc": "+10 % ضرر لكل مستوى",
    "boutique.vitesse.nom": "السرعة", "boutique.vitesse.desc": "+5 % سرعة لكل مستوى",
    "boutique.aimant.nom": "المغناطيس", "boutique.aimant.desc": "+20 % من مدى الالتقاط لكل مستوى",
    "boutique.sagesse.nom": "الحكمة", "boutique.sagesse.desc": "+10 % خبرة مكتسبة لكل مستوى",
    "niveau.titre": "⬆️ المستوى {n}!", "niveau.invite": "اختر تحسينًا", "coffre.titre": "🎁 صندوق!", "coffre.invite": "اختر مكافأة",
    "niveau.nouvelleArme": "سلاح جديد: {nom}", "niveau.nouvelleCompetence": "مهارة: {nom}", "niveau.niveauSuivant": "{nom} ← المستوى {n}",
    "festin.nom": "وليمة", "festin.desc": "يعالج 50 نقطة صحة (دون تجاوز الحد الأقصى)",
    "fin.mort": "💀 انتهت اللعبة", "fin.abandon": "🏳 تم الاستسلام", "fin.victoire": "🏆 انتصار!", "fin.record": "🎉 رقم قياسي جديد!",
    "fin.score": "النتيجة: {score} — 🏆 الأفضل: {record}", "fin.details": "المستوى {niveau} · {ennemis} أعداء · {duree} ث", "fin.pieces": "🪙 +{gain} عملة (المجموع: {total})",
    "hud.pv": "الصحة", "hud.niveau": "المستوى", "hud.score": "النتيجة", "hud.tues": "الأعداء المقتولون", "hud.tuesCourt": "القتلى",
    "hud.boss": "الزعيم بعد {t}", "hud.bossEnCours": "معركة الزعيم", "hud.competences": "✦ {n} مهارات", "hud.bonus": "◆ مكافآت الصناديق {n}",
    "hud.perforation": "◆ اختراق +{n}", "hud.ricochets": "◆ ارتدادات +{n}", "hud.rebonds": "◆ ارتداد عن الجدران +{n}", "hud.fouet": "◆ السوط: اتجاهات +{n}",
    "msg.coffre": "صندوق: {nom}", "msg.potion": "جرعة: +{pv} صحة", "msg.boss": "⚠ {boss} يظهر!", "boss.nom": "سيد الظلال",
    "chargement": "جارٍ تحميل الصور…", "erreur.titre": "خطأ", "erreur.image": "الصورة غير موجودة: {chemin}",
    "erreur.aide": "تأكد من وجود مجلد assets/ بجانب index.html.", "rotation": "أدر هاتفك إلى الوضع الأفقي",
    "sep.fleche": " ← ", "sep.deuxPoints": ": ",
    "arme.lameVent.nom": "شفرة الريح", "arme.lameVent.desc": "تطلق شفرة ريح من السيف",
    "arme.epees.nom": "السيوف الدوّارة", "arme.epees.desc": "سيوف مثل سيفك تدور حولك",
    "arme.flammes.nom": "اللهب المقدس", "arme.flammes.desc": "يحرق الأعداء من حولك",
    "arme.hache.nom": "فأس الرمي", "arme.hache.desc": "فؤوس ثقيلة تسقط وتخترق الأعداء",
    "arme.fouet.nom": "السوط", "arme.fouet.desc": "يضرب أمامك (ثم خلفك)",
    "arme.foudre.nom": "الصاعقة", "arme.foudre.desc": "تضرب أعداء عشوائيين",
    "arme.braises.nom": "أثر النار", "arme.braises.desc": "تحترق الأرض خلفك وتشعل الأعداء 3 ثوانٍ",
    "arme.arbalete.nom": "النشّابة", "arme.arbalete.desc": "تطلق سهامًا في اتجاهات عشوائية",
    "stat.delai": "الفاصل", "stat.lames": "الشفرات لكل ضربة", "stat.fleches": "السهام لكل طلقة", "stat.epees": "السيوف", "stat.rayon": "نصف القطر",
    "stat.degats": "الضرر", "stat.portee": "المدى", "stat.eclairs": "الصواعق لكل عاصفة", "stat.haches": "الفؤوس لكل رمية",
    "stat.duree": "مدة اللهب", "stat.brulure": "الحرق في الثانية", "stat.perfore": "الأعداء المخترَقون", "stat.directions": "اتجاهات الضرب",
    "passive.volDeVie.nom": "سرقة الحياة", "passive.volDeVie.desc": "النسبة المستعادة من الضرر: {a} % ← {b} %",
    "passive.regeneration.nom": "التجدد", "passive.regeneration.desc": "الشفاء: {a} ← {b} صحة/ث",
    "passive.armure.nom": "الدرع", "passive.armure.desc": "الضرر المتلقى: -{a} ← -{b} لكل ضربة",
    "passive.critique.nom": "ضربة حاسمة", "passive.critique.desc": "فرصة الضرر المضاعف: {a} % ← {b} %",
    "passive.puissance.nom": "القوة", "passive.puissance.desc": "الضرر: +{a} % ← +{b} %",
    "passive.agilite.nom": "الرشاقة", "passive.agilite.desc": "سرعة الحركة: +{a} % ← +{b} %",
    "passive.vitalite.nom": "الحيوية", "passive.vitalite.desc": "الصحة القصوى: +{a} ← +{b} (ويعالج 20)",
    "passive.aimant.nom": "المغناطيس", "passive.aimant.desc": "مدى الالتقاط: +{a} % ← +{b} %",
    "passive.sagesse.nom": "الحكمة", "passive.sagesse.desc": "الخبرة المكتسبة: +{a} % ← +{b} %",
    "bonus.perforation.nom": "مقذوفات مخترقة", "bonus.perforation.desc": "المقذوفات تخترق عدوًا إضافيًا", "bonus.perforation.detail": "أعداء إضافيون يتم اختراقهم: {a} ← {b}",
    "bonus.ricochet.nom": "مقذوفات مرتدة", "bonus.ricochet.desc": "المقذوفات ترتد إلى عدو آخر", "bonus.ricochet.detail": "الارتدادات: {a} ← {b}",
    "bonus.rebonds.nom": "مقذوفات ترتد عن الجدران", "bonus.rebonds.desc": "المقذوفات ترتد عن جدران الخريطة", "bonus.rebonds.detail": "الارتدادات عن الجدران: {a} ← {b}",
    "bonus.fouet.nom": "السوط متعدد الاتجاهات", "bonus.fouet.desc1": "السوط يضرب أيضًا خلفك", "bonus.fouet.desc2": "السوط يضرب أيضًا خلفك ويمينك ويسارك"
  }
};
