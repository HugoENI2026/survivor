/**
 * Fabrique de sprites pixel art : création, variantes d'animation, silhouettes et teintes.
 */
class SpriteFactory {
  /**
   * Dessine une matrice de caractères dans un canvas, chaque caractère étant un « gros pixel ».
   * @param {string[]} lignes - Lignes de même longueur ("." = transparent).
   * @param {Object} palette - Table {caractère: couleur CSS}. @param {number} echelle - Taille d'un pixel de la matrice, en pixels écran.
   * @returns {HTMLCanvasElement} L'image générée.
   */
  static creer(lignes, palette, echelle) {
    const canvas = document.createElement("canvas");
    canvas.width = lignes[0].length * echelle;
    canvas.height = lignes.length * echelle;
    const ctx = canvas.getContext("2d");
    lignes.forEach((ligne, y) => {
      [...ligne].forEach((caractere, x) => {
        if (caractere === ".") return;
        ctx.fillStyle = palette[caractere];
        ctx.fillRect(x * echelle, y * echelle, echelle, echelle);
      });
    });
    return canvas;
  }

  /**
   * Crée une image d'animation en remplaçant quelques lignes d'une image de base.
   * @param {string[]} base - Lignes de l'image de base. @param {Object} remplacements - Table {indexDeLigne: nouvelleLigne}.
   * @returns {string[]} Nouvelle matrice (la base n'est pas modifiée).
   */
  static variante(base, remplacements) {
    const copie = [...base];
    for (const [index, ligne] of Object.entries(remplacements)) copie[Number(index)] = ligne;
    return copie;
  }

  /**
   * Crée la silhouette d'un sprite (tous les pixels visibles d'une seule couleur) : sert à l'éclair blanc quand on touche un ennemi.
   * @param {HTMLCanvasElement} sprite - Image source. @param {string} couleur - Couleur de la silhouette. @returns {HTMLCanvasElement} La silhouette.
   */
  static silhouette(sprite, couleur) {
    const canvas = document.createElement("canvas");
    canvas.width = sprite.width; canvas.height = sprite.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(sprite, 0, 0);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = couleur;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    return canvas;
  }

  /**
   * Décale la teinte d'une couleur hexadécimale (et la sature) pour créer une variante.
   * @param {string} hex - Couleur "#rrggbb". @param {number} decalage - Décalage de teinte en degrés. @returns {string} Couleur CSS "hsl(...)".
   */
  static teinterCouleur(hex, decalage) {
    const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    let h = 0, s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return `hsl(${(h + decalage) % 360}, ${Math.max(s, 0.45) * 100}%, ${l * 100}%)`;
  }

  /**
   * Applique un décalage de teinte à toute une palette.
   * @param {Object} palette - Table {caractère: "#rrggbb"}. @param {number} decalage - Décalage de teinte (degrés). @returns {Object} Nouvelle palette.
   */
  static teinterPalette(palette, decalage) {
    const resultat = {};
    for (const [caractere, hex] of Object.entries(palette)) resultat[caractere] = SpriteFactory.teinterCouleur(hex, decalage);
    return resultat;
  }
}

/**
 * Bibliothèque de sprites animés : crée chaque image une seule fois (cache) et choisit l'image selon le temps.
 * Chaque entrée de DONNEES : {echelle, fps, palette, frames: [matrice, matrice…]}.
 */
class SpriteLibrary {
  /**
   * Retourne l'image d'une étape d'animation (créée au premier appel).
   * @param {string} nom - Clé du sprite. @param {number} frame - Numéro de l'image. @param {string} mode - "" ou "silhouette:#couleur".
   * @returns {HTMLCanvasElement} L'image.
   */
  static obtenir(nom, frame = 0, mode = "") {
    const cle = `${nom}#${frame}#${mode}`;
    if (!SpriteLibrary.cache.has(cle)) {
      const d = SpriteLibrary.DONNEES[nom];
      let image = SpriteFactory.creer(d.frames[frame], d.palette, d.echelle);
      if (mode.startsWith("silhouette:")) image = SpriteFactory.silhouette(image, mode.slice(11));
      SpriteLibrary.cache.set(cle, image);
    }
    return SpriteLibrary.cache.get(cle);
  }

  /**
   * Dessine un sprite animé centré sur un point, avec une ombre au sol.
   * @param {CanvasRenderingContext2D} ctx - Contexte. @param {string} nom - Clé du sprite. @param {number} x - X du centre. @param {number} y - Y du centre.
   * @param {Object} options - {miroir, temps (animation), ombre, flash (silhouette blanche), alpha}. @returns {void}
   */
  static dessiner(ctx, nom, x, y, options = {}) {
    const { miroir = false, temps = 0, ombre = true, flash = false, alpha = 1 } = options;
    const donnees = SpriteLibrary.DONNEES[nom];
    const frame = Math.floor(Math.abs(temps) * (donnees.fps || 4)) % donnees.frames.length;
    const sprite = SpriteLibrary.obtenir(nom, frame, flash ? "silhouette:#ffffff" : "");
    if (ombre) {
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(Math.round(x), Math.round(y + sprite.height / 2 - 3), sprite.width * 0.36, sprite.height * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(x), Math.round(y));
    if (miroir) ctx.scale(-1, 1);
    ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
    ctx.restore();
  }

  /**
   * Dessine un sprite centré et tourné (haches lancées).
   * @param {CanvasRenderingContext2D} ctx - Contexte. @param {string} nom - Clé du sprite.
   * @param {number} x - X. @param {number} y - Y. @param {number} angle - Rotation (radians). @returns {void}
   */
  static dessinerAvecRotation(ctx, nom, x, y, angle) {
    const sprite = SpriteLibrary.obtenir(nom, 0);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(angle);
    ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
    ctx.restore();
  }

  /**
   * Crée un sprite dérivé d'un autre (autre teinte, plus grand) : utilisé pour les paliers d'ennemis et le boss.
   * @param {string} source - Clé du sprite d'origine. @param {string} nouveau - Clé du nouveau sprite.
   * @param {number} decalageTeinte - Décalage de teinte (degrés). @param {number} echellePlus - Agrandissement (pixels de matrice en plus). @returns {void}
   */
  static deriver(source, nouveau, decalageTeinte, echellePlus) {
    const d = SpriteLibrary.DONNEES[source];
    SpriteLibrary.DONNEES[nouveau] = { ...d, echelle: d.echelle + echellePlus, palette: SpriteFactory.teinterPalette(d.palette, decalageTeinte) };
  }
}

SpriteLibrary.cache = new Map();
SpriteLibrary.DONNEES = {};   // rempli par SpritesEnnemis.js et SpritesDerives.js
