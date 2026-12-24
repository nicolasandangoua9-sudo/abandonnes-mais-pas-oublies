/* Si le stockage du navigateur est bloqué, la progression reste en mémoire pendant la visite. */
(function(){try{var t="__t";window.localStorage.setItem(t,"1");window.localStorage.removeItem(t);}catch(e){
var m={};Object.defineProperty(window,"localStorage",{configurable:true,value:{
getItem:function(k){return k in m?m[k]:null},setItem:function(k,v){m[k]=String(v)},removeItem:function(k){delete m[k]}}});}})();

/* ==========================================================
   script.js : le fonctionnement du site

   Ce fichier lit les données de data.js (astres, engins,
   chronologie, quiz) et construit la page avec JavaScript.

   Plan du fichier :
   1. Outils et variables
   2. Dessiner l'atlas (système solaire animé et cartes de surface)
   3. Rendre la carte cliquable
   4. Zoom animé et boutons de la barre
   5. Afficher les fiches
   6. Chronologie
   7. Quiz de localisation, étape par étape
   8. Panneau de fiche et fenêtres
   9. Démarrage du site
   ========================================================== */


/* ---------- 1. Outils et variables ---------- */

// Raccourci : $("#mapbox") renvoie l'élément HTML qui a l'id "mapbox"
function $(selecteur) {
  return document.querySelector(selecteur);
}

// Texte affiché au-dessus de la carte quand on voit tout le système solaire
const TEXTE_SCHEMA = "Schéma : les tailles et les distances ne sont pas à l'échelle.";

// Couleur de fond de chaque carte de surface
const COULEURS_CARTE = { moon: "#3a3d48", mars: "#5a2d22" };

// true si la personne a demandé moins d'animations dans son système
const MOUVEMENT_REDUIT = matchMedia("(prefers-reduced-motion:reduce)").matches;

// Zone visible de l'atlas (attribut viewBox du SVG) : [x, y, largeur, hauteur]
let zoneVisible = [0, 0, 1000, 500];
let animationZoom;         // numéro de l'animation de zoom en cours
let niveauZoom = 1;        // zoom des cartes de surface (boutons + et −)
let derniereCible = null;  // dernière zone sur laquelle on a zoomé

// Les orbites sont des cercles aplatis (effet de perspective) autour du Soleil
const CENTRE_X = 500;
const CENTRE_Y = 250;
const APLATISSEMENT = 0.45;

// Angle actuel de chaque astre sur son orbite (il change à chaque image)
const angles = {};
for (const cle in astres) {
  angles[cle] = astres[cle].angle || 0;
}
// Vitesse générale des orbites : 1 = vitesse de data.js, 0.5 = deux fois plus lent, 0.25 = quatre fois plus lent
const FACTEUR_VITESSE = 0.12;
let orbitesEnPause = false; // true pendant un zoom : les astres s'arrêtent
let dernierTemps = 0;


/* ---------- 2. Dessiner l'atlas ---------- */

// Position (x, y) d'un astre à cet instant, calculée à partir de son angle
function positionAstre(cle) {
  const astre = astres[cle];
  if (!astre.orbite) {
    return [CENTRE_X, CENTRE_Y]; // le Soleil reste au centre
  }
  const angle = angles[cle];
  if (astre.autour) {
    // La Lune tourne autour de la Terre
    const centre = positionAstre(astre.autour);
    return [centre[0] + astre.orbite * Math.cos(angle), centre[1] + astre.orbite * 0.6 * Math.sin(angle)];
  }
  // Les planètes suivent un cercle aplati (une ellipse)
  return [CENTRE_X + astre.orbite * Math.cos(angle), CENTRE_Y + astre.orbite * APLATISSEMENT * Math.sin(angle)];
}

// Dessine un astre (planète, Soleil ou Lune) avec son nom.
// Le groupe <g> est déplacé à la position de l'astre : on dessine donc tout autour du point (0, 0).
function dessinerAstre(cle) {
  const astre = astres[cle];
  const position = positionAstre(cle);

  // Position du nom : sous l'astre, sauf pour la Lune (à droite)
  let xTexte = 0;
  let yTexte = astre.rayon + 20;
  let styleTexte = "";
  if (cle == "lun") {
    xTexte = astre.rayon + 6;
    yTexte = -6;
    styleTexte = ' style="text-anchor:start"';
  }

  let html = `<g class="pl" tabindex="0" role="button" data-p="${cle}" data-orb="${cle}" aria-label="${astre.nom}" transform="translate(${position[0]} ${position[1]})">`;

  // Lueur du Soleil qui pulse
  if (cle == "sol") {
    html += `<circle class="soleil-halo" r="${astre.rayon * 1.7}" fill="url(#lueur)"/>`;
  }

  // Cercle qui pulse autour des astres qui cachent des engins
  if (astre.aEngins) {
    html += `<circle class="halo" r="${astre.rayon + 3}"/>`;
  }

  // L'astre lui-même (le Soleil a un dégradé jaune-orange)
  const remplissage = (cle == "sol") ? "url(#soleil)" : astre.couleur;
  html += `<circle class="b" r="${astre.rayon}" fill="${remplissage}"/>`;

  // Ombre et lumière pour donner du relief aux planètes
  if (cle != "sol") {
    html += `<circle r="${astre.rayon}" fill="url(#relief)"/>`;
  }

  // L'anneau de Saturne
  if (cle == "sat") {
    html += `<ellipse rx="${astre.rayon * 1.9}" ry="${astre.rayon * 0.45}" fill="none" stroke="#e8d8a0" stroke-width="3" transform="rotate(-15)"/>`;
  }

  html += `<text x="${xTexte}" y="${yTexte}"${styleTexte}>${astre.nom}</text></g>`;
  return html;
}

// Dessine un point lumineux pour une sonde Voyager
function dessinerVoyager(numero, x, y) {
  return `<g class="pt" tabindex="0" role="button" data-id="voy" aria-label="Voyager ${numero}">`
    + `<circle class="halo" cx="${x}" cy="${y}" r="7"/>`
    + `<circle class="d" cx="${x}" cy="${y}" r="6"/>`
    + `<text class="no" x="${x - 12}" y="${y + 5}" style="text-anchor:end">Voyager ${numero}</text></g>`;
}

// Fond de l'atlas : dégradés, galaxie et étoiles qui scintillent
function dessinerFond() {
  // Les dégradés (définis une fois, utilisés avec url(#nom))
  let svg = "<defs>"
    + '<radialGradient id="relief" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>'
    + '<radialGradient id="soleil"><stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#ffb300"/><stop offset="1" stop-color="#ff6a00"/></radialGradient>'
    + '<radialGradient id="lueur"><stop offset=".4" stop-color="#ffb347" stop-opacity=".7"/><stop offset="1" stop-color="#ff7a00" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="galaxie"><stop offset="0" stop-color="#ffd29a" stop-opacity=".9"/><stop offset=".25" stop-color="#d96fb0" stop-opacity=".55"/><stop offset=".6" stop-color="#4b5cff" stop-opacity=".35"/><stop offset="1" stop-color="#1a1f6b" stop-opacity="0"/></radialGradient>'
    + "</defs>";

  svg += '<rect x="-200" y="-200" width="1500" height="900" fill="#050a1f"/>';

  // Deux bandes de galaxie (ellipses inclinées avec un dégradé)
  svg += '<ellipse cx="780" cy="40" rx="440" ry="60" transform="rotate(-24 780 40)" fill="url(#galaxie)"/>';
  svg += '<ellipse cx="230" cy="470" rx="340" ry="50" transform="rotate(-20 230 470)" fill="url(#galaxie)" opacity=".85"/>';

  // 110 étoiles : une sur 6 scintille (classe "etoile")
  for (let i = 0; i < 110; i++) {
    const taille = (i % 9 == 0) ? 1.6 : 1;
    const scintille = (i % 6 == 0) ? ` class="etoile" style="animation-delay:${i % 5}s"` : "";
    svg += `<circle cx="${(i * 149) % 1000}" cy="${(i * 83) % 500}" r="${taille}" fill="#fff" opacity=".6"${scintille}/>`;
  }
  return svg;
}

// Les ellipses bleues : une orbite par planète (pas pour la Lune)
function dessinerOrbites() {
  let svg = "";
  for (const cle in astres) {
    const astre = astres[cle];
    if (astre.orbite && !astre.autour) {
      svg += `<ellipse class="no" cx="${CENTRE_X}" cy="${CENTRE_Y}" rx="${astre.orbite}" ry="${astre.orbite * APLATISSEMENT}" fill="none" stroke="#3d4dff" stroke-opacity=".6" stroke-width="1.2"/>`;
    }
  }
  return svg;
}

// Une ceinture de petits points qui tourne lentement (astéroïdes ou Kuiper)
function dessinerCeinture(rayonMin, rayonMax, nombre, couleurs, sens) {
  let points = "";
  for (let i = 0; i < nombre; i++) {
    const angle = i * 2.399963;                            // "angle d'or" : répartit bien les points
    const rayon = rayonMin + (i * 37) % (rayonMax - rayonMin);
    const taille = 1 + (i % 3) * 0.5;
    points += `<circle cx="${(rayon * Math.cos(angle)).toFixed(1)}" cy="${(rayon * Math.sin(angle)).toFixed(1)}" r="${taille}" fill="${couleurs[i % 3]}"/>`;
  }
  // Le groupe est placé au centre et aplati comme les orbites. La classe "tourne" lance la rotation (CSS).
  return `<g class="no" transform="translate(${CENTRE_X} ${CENTRE_Y}) scale(1 ${APLATISSEMENT})"><g class="tourne ${sens}">${points}</g></g>`;
}

// Dessine la vue d'ensemble : fond, orbites, ceintures, astres, Voyager
function dessinerSysteme() {
  let svg = `<svg id="vsys" viewBox="${zoneVisible.join(" ")}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Atlas du système solaire">`;
  svg += dessinerFond();
  svg += dessinerOrbites();

  // Les deux routes en pointillés des sondes Voyager
  svg += '<path class="no" d="M500 250 Q760 90 925 55" stroke="#5ad1e6" stroke-width="1" stroke-dasharray="4 4" fill="none"/>';
  svg += '<path class="no" d="M500 250 Q300 400 110 450" stroke="#5ad1e6" stroke-width="1" stroke-dasharray="4 4" fill="none"/>';

  // Ceinture d'astéroïdes (entre Mars et Jupiter) et ceinture de Kuiper (au-delà de Neptune)
  svg += dessinerCeinture(195, 225, 200, ["#9b8f84", "#6d655e", "#c2b4a3"], "");
  svg += dessinerCeinture(458, 494, 220, ["#7fb0ff", "#a9d0ff", "#5c8fe0"], "inverse");
  svg += '<text class="no" x="500" y="143" fill="#a3adc9" font-size="12" text-anchor="middle">Ceinture d\'astéroïdes</text>';
  svg += '<text class="no" x="500" y="493" fill="#a3adc9" font-size="12" text-anchor="middle">Ceinture de Kuiper</text>';

  // Tous les astres
  for (const cle in astres) {
    svg += dessinerAstre(cle);
  }

  // Les deux sondes Voyager, au-delà des orbites
  svg += dessinerVoyager(1, 925, 55);
  svg += dessinerVoyager(2, 110, 450);

  return svg + "</svg>";
}

// Dessine la carte à plat de la Lune ("moon") ou de Mars ("mars")
function dessinerSurface(astre) {
  const nomAstre = (astre == "moon") ? "la Lune" : "Mars";
  let svg = `<svg viewBox="0 0 360 180" role="img" aria-label="Carte de ${nomAstre}">`
    + `<rect width="360" height="180" fill="${COULEURS_CARTE[astre]}"/>`;

  // Grille : une ligne tous les 30 degrés
  for (let x = 0; x <= 360; x += 30) {
    svg += `<line x1="${x}" y1="0" x2="${x}" y2="180" stroke="#fff" stroke-opacity=".08"/>`;
  }
  for (let y = 0; y <= 180; y += 30) {
    svg += `<line x1="0" y1="${y}" x2="360" y2="${y}" stroke="#fff" stroke-opacity=".08"/>`;
  }

  // L'équateur
  svg += '<line x1="0" y1="90" x2="360" y2="90" stroke="#fff" stroke-opacity=".25" stroke-dasharray="3 3"/>'
    + '<text x="3" y="87" fill="#cfd3dc" font-size="5">Équateur</text>';

  // Un point lumineux pour chaque position des engins de cet astre
  for (const cle in engins) {
    const engin = engins[cle];
    if (engin.astre != astre) {
      continue; // cet engin n'est pas sur cet astre
    }
    engin.points.forEach(function (point) {
      const x = point[0];
      const y = point[1];
      // Près du bord droit, le nom s'écrit vers la gauche pour rester visible
      const reglageTexte = (x > 300) ? ' text-anchor="end" dx="-10"' : "";
      svg += `<g class="pt" tabindex="0" role="button" data-id="${cle}" aria-label="${engin.nom}">`
        + `<circle class="halo" cx="${x}" cy="${y}" r="3"/>`
        + `<circle class="d" cx="${x}" cy="${y}" r="2.6"/>`
        + `<text x="${x + 5}" y="${y + 2}"${reglageTexte}>${engin.nom}</text></g>`;
    });
  }

  // Sur Mars : bouton pour revenir à la photo
  if (astre == "mars") {
    svg += '<g class="bascule" tabindex="0" role="button" aria-label="Revenir à la photo de Mars">'
      + '<rect x="262" y="3" width="94" height="13" rx="6.5" fill="#26345f" stroke="#63d9e8" stroke-opacity=".6" stroke-width=".5"/>'
      + '<text x="309" y="11.6" fill="#fff" font-size="4.6" text-anchor="middle">🪐 Revenir à la photo</text></g>';
  }

  return svg + "</svg>";
}



// Photos de la Lune et de Mars (incluses dans le fichier pour qu'il reste autonome)
const IMG_LUNE = "data:image/jpeg;base64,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";
const IMG_MARS = "data:image/jpeg;base64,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";

// Dessine Mars en photo avec un point clignotant par engin posé sur la face visible.
// La photo ne montre qu'une moitié de Mars : on la centre sur la longitude -20° (côté Sojourner et Opportunity).
// Spirit est de l'autre côté : un bouton permet de passer à la carte à plat qui montre tous les engins.
function dessinerGlobeMars() {
  const CX = 180, CY = 90, R = 80, LON0 = -20;
  const ECH = R / 151;     // le disque de la photo (rayon 151, centre 273 / 154) = le disque de la carte
  const rad = Math.PI / 180;
  function proj(lon, lat) {
    const l = (lon - LON0) * rad, p = lat * rad;
    return { x: CX + R * Math.cos(p) * Math.sin(l), y: CY - R * Math.sin(p), z: Math.cos(p) * Math.cos(l) };
  }
  const imgX = CX - 273 * ECH, imgY = CY - 154 * ECH, imgL = 474 * ECH, imgH = 266 * ECH;

  let svg = '<svg class="globe" viewBox="70 0 220 180" role="img" aria-label="Mars vue de l\'espace, avec les points clignotants des engins">'
    + '<defs><radialGradient id="mars-halo" cx=".5" cy=".5" r=".5"><stop offset=".82" stop-color="#ff9a6a" stop-opacity=".25"/><stop offset="1" stop-color="#ff9a6a" stop-opacity="0"/></radialGradient>'
    + `<filter id="mars-flou" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4"/></filter>`
    + `<mask id="mars-photo"><rect x="${(imgX + 8).toFixed(2)}" y="${(imgY + 8).toFixed(2)}" width="${(imgL - 16).toFixed(2)}" height="${(imgH - 16).toFixed(2)}" fill="#fff" filter="url(#mars-flou)"/></mask></defs>`
    + `<circle cx="${CX}" cy="${CY}" r="${R + 14}" fill="url(#mars-halo)"/>`
    + `<g mask="url(#mars-photo)"><image href="${IMG_MARS}" x="${imgX.toFixed(2)}" y="${imgY.toFixed(2)}" width="${imgL.toFixed(2)}" height="${imgH.toFixed(2)}" preserveAspectRatio="none"/></g>`;

  let caches = [];
  for (const cle in engins) {
    const engin = engins[cle];
    if (engin.astre != "mars") continue;
    engin.points.forEach(function (point) {
      const q = proj(point[0] - 180, 90 - point[1]);
      if (q.z <= 0.03 || q.y > imgY + imgH - 4) { caches.push(engin.nom); return; } // face cachée
      svg += `<g class="pt" tabindex="0" role="button" data-id="${cle}" aria-label="${engin.nom}">`
        + `<circle class="halo" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="3"/>`
        + `<circle class="d" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="2.6"/>`
        + `<text x="${(q.x + 5).toFixed(1)}" y="${(q.y + 2).toFixed(1)}">${engin.nom}</text></g>`;
    });
  }
  svg += '<text x="180" y="6.5" fill="#f0c9b8" font-size="4.4" text-anchor="middle">● Un point clignotant = un engin posé sur Mars. Clique dessus.</text>';
  if (caches.length) {
    svg += `<g class="bascule" tabindex="0" role="button" aria-label="Voir la carte à plat de Mars">`
      + '<rect x="198" y="160" width="92" height="14" rx="7" fill="#26345f" stroke="#63d9e8" stroke-opacity=".6" stroke-width=".5"/>'
      + `<text x="244" y="169.3" fill="#fff" font-size="4.2" text-anchor="middle">🗺️ Carte à plat (${caches.join(", ")})</text></g>`;
  }
  return svg + "</svg>";
}


// Photos des autres astres (Soleil, Vénus, Terre, Jupiter, Uranus), incluses dans le fichier
const PHOTOS_ASTRES = {"ven": {"w": 640, "h": 384, "src": "data:image/jpeg;base64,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"}, "jup": {"w": 640, "h": 640, "src": "data:image/jpeg;base64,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"}, "ura": {"w": 480, "h": 253, "src": "data:image/jpeg;base64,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"}, "ter": {"w": 474, "h": 266, "src": "data:image/jpeg;base64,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"}, "sol": {"w": 474, "h": 316, "src": "data:image/jpeg;base64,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"}};

// Affiche la photo d'un astre, centrée, avec des bords fondus (aucun engin sur ces astres)
function dessinerPhotoAstre(cle) {
  const photo = PHOTOS_ASTRES[cle];
  const echelle = Math.min(206 / photo.w, 160 / photo.h);
  const l = photo.w * echelle, hauteur = photo.h * echelle;
  const x = (220 - l) / 2, y = 10 + (166 - hauteur) / 2;
  return '<svg class="globe" viewBox="0 0 220 180" role="img" aria-label="Photo de ' + astres[cle].nom + '">'
    + '<defs><filter id="ph-flou" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3.5"/></filter>'
    + `<mask id="ph-masque"><rect x="${(x + 6).toFixed(1)}" y="${(y + 6).toFixed(1)}" width="${(l - 12).toFixed(1)}" height="${(hauteur - 12).toFixed(1)}" fill="#fff" filter="url(#ph-flou)"/></mask></defs>`
    + `<g mask="url(#ph-masque)"><image href="${photo.src}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${l.toFixed(1)}" height="${hauteur.toFixed(1)}" preserveAspectRatio="none"/></g>`
    + '<text x="110" y="6.5" fill="#cfd8ee" font-size="4.4" text-anchor="middle">' + astres[cle].nom + ' : photo</text>'
    + "</svg>";
}

// Passe de la photo de Mars à la carte à plat (et inversement)
function basculerMars() {
  const photo = !!document.querySelector("#mapbox svg.globe");
  if (photo) {
    $("#mapbox").innerHTML = dessinerSurface("mars");
    document.body.classList.remove("vue-globe");
    majBarre(true, true, "Carte à plat de Mars : longitude en horizontal, latitude en vertical. Tous les engins y sont.");
  } else {
    $("#mapbox").innerHTML = dessinerGlobeMars();
    document.body.classList.add("vue-globe");
    majBarre(true, true, "Mars vue de l'espace : clique sur un point clignotant pour ouvrir le dossier d'un engin.");
  }
  niveauZoom = 1;
  activerClics();
  activerBascule();
  centrerCarte();
}

// Le bouton « carte à plat / photo » dessiné dans le SVG
function activerBascule() {
  document.querySelectorAll(".bascule").forEach(function (element) {
    rendreCliquable(element, basculerMars);
  });
}

// Dessine la Lune en relief (face visible depuis la Terre) avec un point clignotant par objet.
// Les positions viennent de data.js : x = longitude + 180, y = 90 - latitude.
function dessinerGlobeLune() {
  const CX = 180, CY = 90, R = 80;
  const ECH = R / 215.7;   // échelle de la photo : le disque de la photo (rayon 215,7) = le disque de la carte
  const rad = Math.PI / 180;

  // Projection d'une longitude / latitude sur le disque (vue orthographique centrée sur 0°, 0°)
  function proj(lon, lat) {
    const l = lon * rad, p = lat * rad;
    return { x: CX + R * Math.cos(p) * Math.sin(l), y: CY - R * Math.sin(p), z: Math.cos(p) * Math.cos(l) };
  }
  // Une tache ronde (mer, cratère) aplatie près du bord, comme sur une vraie sphère
  function tache(lon, lat, tailleDeg, attributs) {
    const q = proj(lon, lat);
    if (q.z <= 0.03) return "";
    const r = R * Math.sin(tailleDeg * rad);
    const angle = Math.atan2(q.y - CY, q.x - CX) / rad;
    return `<ellipse transform="translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${angle.toFixed(1)})" rx="${(r * Math.max(q.z, 0.2)).toFixed(2)}" ry="${r.toFixed(2)}" ${attributs}/>`;
  }
  let svg = `<svg class="globe" viewBox="70 0 220 180" role="img" aria-label="La Lune vue de la Terre, avec les points clignotants des engins">`
    + '<defs>'
    + '<radialGradient id="lune-base" cx=".38" cy=".34" r=".78"><stop offset="0" stop-color="#ecebe5"/><stop offset=".6" stop-color="#bdbcb6"/><stop offset="1" stop-color="#85847f"/></radialGradient>'
    + '<radialGradient id="lune-ombre" cx=".34" cy=".3" r=".9"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>'
    + '<radialGradient id="lune-halo" cx=".5" cy=".5" r=".5"><stop offset=".82" stop-color="#9db8ff" stop-opacity=".28"/><stop offset="1" stop-color="#9db8ff" stop-opacity="0"/></radialGradient>'
    + `<clipPath id="lune-disque"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath>`
    + '<filter id="lune-flou" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".9"/></filter>'
    + '</defs>'
    + `<circle cx="${CX}" cy="${CY}" r="${R + 14}" fill="url(#lune-halo)"/>`
    + `<g clip-path="url(#lune-disque)">`
    + `<rect x="${CX - R}" y="${CY - R}" width="${2 * R}" height="${2 * R}" fill="#000"/>`
    + `<image href="${IMG_LUNE}" x="${(CX - 235.9 * ECH).toFixed(2)}" y="${(CY - 218.4 * ECH).toFixed(2)}" width="${(474 * ECH).toFixed(2)}" height="${(437 * ECH).toFixed(2)}" preserveAspectRatio="none"/>`;

  // Ombre de la sphère par-dessus
  svg += "</g>"
    + `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#cfd8ee" stroke-opacity=".35" stroke-width=".6"/>`;

  // Un point clignotant pour chaque objet laissé sur la Lune
  const noms = { lrv: ["Apollo 15", "Apollo 16", "Apollo 17"] };
  for (const cle in engins) {
    const engin = engins[cle];
    if (engin.astre != "moon") continue;
    engin.points.forEach(function (point, i) {
      const q = proj(point[0] - 180, 90 - point[1]);
      if (q.z <= 0.03) return; // face cachée
      const nom = (noms[cle] && noms[cle][i]) || engin.nom;
      svg += `<g class="pt" tabindex="0" role="button" data-id="${cle}" aria-label="${engin.nom}">`
        + `<circle class="halo" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="3"/>`
        + `<circle class="d" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="2.6"/>`
        + `<text x="${(q.x + 5).toFixed(1)}" y="${(q.y + 2).toFixed(1)}">${nom}</text></g>`;
    });
  }
  svg += '<text x="180" y="6.5" fill="#cfd3dc" font-size="4.4" text-anchor="middle">● Un point clignotant = un objet laissé sur la Lune. Clique dessus.</text>';
  return svg + "</svg>";
}

/* ---------- 3. Rendre la carte cliquable ---------- */

// Fait réagir un élément au clic et aux touches Entrée / Espace (clavier)
function rendreCliquable(element, action) {
  element.onclick = action;
  element.onkeydown = function (evenement) {
    if (evenement.key == "Enter" || evenement.key == " ") {
      evenement.preventDefault();
      action();
    }
  };
}

// À appeler à chaque fois qu'on redessine la carte
function activerClics() {
  // Un clic sur un astre : on zoome dessus
  document.querySelectorAll(".pl").forEach(function (element) {
    rendreCliquable(element, function () {
      ouvrirAstre(element.dataset.p);
    });
  });
  // Un clic sur un point lumineux : on affiche la fiche de l'engin
  document.querySelectorAll(".pt").forEach(function (element) {
    rendreCliquable(element, function () {
      afficherFiche(element.dataset.id);
    });
  });
}


/* ---------- 4. Zoom animé et boutons de la barre ---------- */

// Fait glisser la zone visible vers "cible" en 0,8 seconde,
// puis appelle la fonction "quandFini"
function zoomerVers(cible, quandFini) {
  const depart = zoneVisible.slice(); // copie de la zone de départ
  const debut = performance.now();
  const duree = MOUVEMENT_REDUIT ? 1 : 800; // en millisecondes
  cancelAnimationFrame(animationZoom);

  function etape(maintenant) {
    // avancement va de 0 (départ) à 1 (arrivée)
    let avancement = Math.min(1, (maintenant - debut) / duree);
    // Formule qui ralentit au début et à la fin du mouvement
    avancement = avancement * avancement * (3 - 2 * avancement);

    zoneVisible = depart.map(function (valeur, i) {
      return valeur + (cible[i] - valeur) * avancement;
    });
    const svg = $("#vsys");
    if (svg) {
      svg.setAttribute("viewBox", zoneVisible.join(" "));
    }

    if (avancement < 1) {
      animationZoom = requestAnimationFrame(etape); // encore une image
    } else if (quandFini) {
      quandFini(); // l'animation est terminée
    }
  }
  etape(debut);
}

// Met à jour la barre au-dessus de la carte
function majBarre(boutonRetour, boutonsZoom, texte) {
  $("#bk").hidden = !boutonRetour;
  $("#zc").hidden = !boutonsZoom;
  $("#ti").textContent = texte;
}

// Bouton « Retour au système solaire »
function retourSysteme() {
  document.body.classList.remove("vue-surface", "vue-globe");
  zoneVisible = derniereCible ? derniereCible.slice() : [0, 0, 1000, 500];
  $("#mapbox").innerHTML = dessinerSysteme();
  activerClics();
  centrerCarte();
  if (derniereCible) {
    // Les noms sont cachés le temps de l'animation (classe "z")
    $("#vsys").classList.add("z");
    setTimeout(function () {
      $("#vsys").classList.remove("z");
    }, 50);
  }
  majBarre(false, false, TEXTE_SCHEMA);
  zoomerVers([0, 0, 1000, 500]);
  derniereCible = null;
  orbitesEnPause = false;               // les astres repartent
  cacherPanneau(); // plus de fiche à montrer
}

// Clic sur un astre : zoom, puis carte de surface (Lune, Mars) ou simple fiche
function ouvrirAstre(cle) {
  const astre = astres[cle];
  const position = positionAstre(cle);  // où se trouve l'astre en ce moment
  const largeur = Math.max(astre.rayon * 7, 40);
  const cible = [position[0] - largeur / 2, position[1] - largeur / 4, largeur, largeur / 2];
  derniereCible = cible;
  orbitesEnPause = true;                // les astres s'arrêtent pendant le zoom

  $("#vsys").classList.add("z");
  majBarre(true, false, "Zoom sur " + astre.nom + "…");

  zoomerVers(cible, function () {
    if (cle == "mar" || cle == "lun") {
      // Astres avec des engins : on affiche leur carte à plat
      const nomCarte = (cle == "mar") ? "mars" : "moon";
      // La Lune et Mars apparaissent en photo ; Mars garde aussi sa carte à plat (bouton)
      $("#mapbox").innerHTML = (cle == "lun") ? dessinerGlobeLune() : dessinerGlobeMars();
      niveauZoom = 1;
      document.body.classList.add("vue-surface");
      document.body.classList.add("vue-globe");
      activerClics();
      activerBascule();
      centrerCarte();
      majBarre(true, true, (cle == "lun")
        ? "La Lune vue de la Terre : clique sur un point clignotant pour ouvrir le dossier d'un engin."
        : "Mars vue de l'espace : clique sur un point clignotant pour ouvrir le dossier d'un engin.");
      $("#fiche").innerHTML = "<h3>" + astre.nom + "</h3>"
        + "<p>Distance : " + (astre.distance || "–") + ". Diamètre : " + astre.diametre + ".</p>"
        + "<p class='fun'><b>Le savais-tu ?</b> " + astre.fait + "</p>"
        + "<p>Clique sur un point lumineux pour voir l'engin laissé là.</p>";
      afficherPanneau();
    } else {
      // Les autres astres : photo (si on en a une) et fiche d'information
      if (PHOTOS_ASTRES[cle]) {
        $("#mapbox").innerHTML = dessinerPhotoAstre(cle);
        niveauZoom = 1;
        document.body.classList.add("vue-surface", "vue-globe");
        centrerCarte();
        majBarre(true, true, astre.nom + " vu de l'espace. Aucun engin n'a été laissé ici : reviens au système solaire.");
      } else {
        majBarre(true, false, astre.nom);
      }
      $("#fiche").innerHTML = "<h3>" + astre.nom + "</h3>"
        + "<p>Distance du Soleil : " + (astre.distance || "centre du système solaire") + ".<br>Diamètre : " + astre.diametre + ".</p>"
        + "<p class='fun'><b>Le savais-tu ?</b> " + astre.fait + "</p>"
        + "<p>Aucun engin n'a été laissé ici. Reviens au système solaire pour en explorer un autre.</p>";
      afficherPanneau();
    }
  });
}

// Boutons + et − : le zoom reste entre 1 et 4
function changerZoom(valeur) {
  niveauZoom = Math.max(1, Math.min(4, valeur));
  $("#mapbox svg").style.width = (niveauZoom * 100) + "%";
}


/* ---------- 5. Afficher les fiches ---------- */

// Affiche la fiche d'un engin, étape par étape (les étapes se débloquent avec le quiz)
let etapeFiche = 0;
let ficheActive = null;

function afficherFiche(cle) {
  ficheActive = cle;
  etapeFiche = 0;
  afficherEtapeFiche();
  afficherPanneau();
}

// Titres des 7 étapes de la fiche (la Localisation est la dernière : elle se mérite)
function titreEtape(cle, numero) {
  const titres = [
    "Pourquoi cette mission ?",
    "Le but",
    "Déroulement de la mission",
    enginsTitreFin(cle),
    "Ce que la mission a changé",
    "Le savais-tu ?",
    "Localisation"
  ];
  return titres[numero];
}

function enginsTitreFin(cle) {
  return engins[cle].titreFin || "Pourquoi l'engin est resté là";
}

// Nombre de bonnes réponses au quiz nécessaires pour débloquer chaque étape :
// la 1re est libre, la 2e demande 1 bonne réponse, la 3e en demande 2, etc.
const INDICES_REQUIS = [0, 1, 2, 3, 4, 4, 4];

function afficherEtapeFiche() {
  const cle = ficheActive;
  const engin = engins[cle];
  const sections = [
    engin.pourquoi,
    engin.but,
    engin.deroulement,
    engin.fin,
    engin.apport,
    engin.savaisTu,
    "Position : " + engin.position
  ];
  const total = sections.length;
  const titre = titreEtape(cle, etapeFiche);

  // Nombre de bonnes réponses données au quiz de cet engin
  const reussies = indicesRevelesDe(cle);
  const requis = INDICES_REQUIS[etapeFiche];

  let contenu;
  if (reussies >= requis) {
    contenu = `<p>${sections[etapeFiche]}</p>`;
  } else {
    // Étape verrouillée : on explique comment la débloquer
    const consigne = (requis == 4)
      ? "Termine le quiz de cet engin (4 questions)"
      : "Réponds correctement aux " + requis + " première(s) question(s) du quiz de cet engin";
    contenu = `<p class="verrou">🔒 Étape verrouillée. ${consigne} pour la débloquer.</p>`
      + '<button id="ouvrir-defi" class="primaire">Ouvrir le quiz de cet engin</button>';
    // La Localisation montre déjà les indices gagnés
    if (etapeFiche == total - 1 && reussies > 0) {
      const indices = defisLocalisation[cle].indices.slice(0, reussies);
      contenu = '<p>Indices déjà révélés :</p><ul class="indices-fiche"><li>' + indices.join("</li><li>") + "</li></ul>" + contenu;
    }
  }

  // « Étape suivante » reste bloquée tant que le quiz de cet engin n'est pas entièrement terminé
  const questionsTotal = defisLocalisation[cle].etapes.length;
  const quizTermine = reussies >= questionsTotal;

  // L'état final de l'engin ne s'affiche qu'une fois l'étape « fin » débloquée
  const etat = (reussies >= INDICES_REQUIS[3]) ? engin.etat : "Dossier en cours d'étude";

  let html = `<div class="fiche-haut"><span class="sur-titre">DOSSIER D'EXPLORATION</span><h2>${engin.nom}</h2>`
    + `<span class="etat">${etat}</span></div>`
    + `<div class="stage ${engin.animation}" style="--v:${engin.duree || "6s"}" aria-hidden="true"><span>${engin.icone}</span></div>`
    + `<div class="progression"><span>Étape ${etapeFiche + 1} / ${total}</span><div><i style="width:${((etapeFiche + 1) / total) * 100}%"></i></div></div>`
    + `<section class="etape-contenu"><span class="numero-etape">0${etapeFiche + 1}</span><h3>${titre}</h3>${contenu}</section>`
    + `<div class="navigation-etapes">`
    + `<button id="etape-precedente" ${etapeFiche === 0 ? "disabled" : ""}>← Précédent</button>`
    + `<button id="etape-suivante" class="primaire" ${quizTermine ? "" : "disabled"}>${etapeFiche === total - 1 ? "Terminer ✓" : "Étape suivante →"}</button></div>`
    + (quizTermine ? "" : `<p class="verrou-nav">🔒 Termine le quiz de cet engin (${reussies} / ${questionsTotal}) pour passer à l'étape suivante.</p>`);
  $("#fiche").innerHTML = html;

  $("#etape-precedente").onclick = function () {
    if (etapeFiche > 0) { etapeFiche--; afficherEtapeFiche(); }
  };
  $("#etape-suivante").onclick = function () {
    if (!quizTermine) return; // sécurité : impossible d'avancer sans avoir fini le quiz
    if (etapeFiche < total - 1) { etapeFiche++; afficherEtapeFiche(); }
    else { $("#panneau").hidden = true; }
  };
  // Bouton présent seulement quand l'étape est verrouillée
  const boutonDefi = $("#ouvrir-defi");
  if (boutonDefi) {
    boutonDefi.onclick = function () {
      ouvrirFenetre("quiz");
      demarrerDefi(cle);
    };
  }
}

/* ---------- 6. Chronologie ---------- */

let filtreActif = "all"; // "all", "lune", "mars" ou "deep"

// Crée les boutons de filtre (Tout, Lune, Mars, Espace profond)
function creerBoutonsFiltres() {
  let html = "";
  for (const code in filtresChronologie) {
    html += `<button data-t="${code}">${filtresChronologie[code]}</button>`;
  }
  $("#f").innerHTML = html;
  document.querySelectorAll("#f button").forEach(function (bouton) {
    bouton.onclick = function () {
      filtreActif = bouton.dataset.t;
      afficherChronologie();
    };
  });
}

// Affiche la liste des événements correspondant au filtre actif
function afficherChronologie() {
  // Le bouton du filtre actif est mis en évidence
  document.querySelectorAll("#f button").forEach(function (bouton) {
    bouton.setAttribute("aria-pressed", bouton.dataset.t == filtreActif);
  });

  let html = "";
  chronologie.forEach(function (evenement) {
    if (filtreActif != "all" && evenement.astre != filtreActif) {
      return; // cet événement ne correspond pas au filtre
    }
    html += `<li class="${evenement.astre}">`
      + `<p class="an">${evenement.annee}</p>`
      + `<p class="dt">${evenement.date}<span class="tg ${evenement.astre}">${etiquettes[evenement.astre]}</span></p>`
      + `<h3>${evenement.titre}</h3>`
      + `<p>${evenement.texte}</p>`;
    // Un bouton par engin lié à l'événement
    evenement.engins.forEach(function (cle) {
      html += `<button class="fl" data-id="${cle}">Fiche : ${engins[cle].nom}</button>`;
    });
    html += "</li>";
  });
  $("#tl").innerHTML = html;

  document.querySelectorAll(".fl").forEach(function (bouton) {
    bouton.onclick = function () {
      fermerFenetre();            // on ferme la fenêtre pour voir la carte
      afficherFiche(bouton.dataset.id);
    };
  });
}


/* ---------- 7. Quiz de localisation, étape par étape ----------
   Le quiz ne parle que des engins déjà découverts (dont la fiche a été ouverte).
   Chaque bonne réponse révèle un nouvel indice : l'astre, la latitude, la longitude,
   puis le site, et le point apparaît sur la carte. */

const CLE_VUS = "atlas_engins_vus";        // engins découverts (écrit quand on ouvre une fiche)
const CLE_INDICES = "atlas_localisation";  // nombre d'indices révélés pour chaque engin

let enginQuiz = null; // engin en cours de défi
let etapeQuiz = 0;    // nombre d'indices déjà révélés (= numéro de la question en cours)

// Lit une valeur enregistrée dans le navigateur (ou une valeur par défaut)
function lireStockage(cle, valeurParDefaut) {
  try {
    return JSON.parse(localStorage.getItem(cle)) || valeurParDefaut;
  } catch (erreur) {
    return valeurParDefaut;
  }
}

function indicesRevelesDe(cle) {
  return lireStockage(CLE_INDICES, {})[cle] || 0;
}

function enregistrerIndices(cle, nombre) {
  const tous = lireStockage(CLE_INDICES, {});
  tous[cle] = nombre;
  try {
    localStorage.setItem(CLE_INDICES, JSON.stringify(tous));
  } catch (erreur) {
    // enregistrement impossible : le quiz continue quand même
  }
}

// Mélange une liste : un nombre au hasard par élément, puis tri
function melanger(liste) {
  const avecHasard = liste.map(function (valeur) {
    return { cle: Math.random(), valeur: valeur };
  });
  avecHasard.sort(function (a, b) {
    return a.cle - b.cle;
  });
  return avecHasard.map(function (element) {
    return element.valeur;
  });
}

// Petite carte à plat : latitude (ligne), longitude (ligne) puis le point lui-même
function dessinerMiniCarte(cle, nombreIndices) {
  const defi = defisLocalisation[cle];
  // Tant que l'astre n'est pas révélé, le fond reste neutre
  const fond = (nombreIndices >= 1) ? COULEURS_CARTE[defi.carte] : "#1b2340";
  let svg = `<svg class="mini-carte" viewBox="0 0 360 180" role="img" aria-label="Carte à plat avec les indices de position">`
    + `<rect width="360" height="180" fill="${fond}"/>`;
  for (let x = 0; x <= 360; x += 30) {
    svg += `<line x1="${x}" y1="0" x2="${x}" y2="180" stroke="#fff" stroke-opacity=".08"/>`;
  }
  for (let y = 0; y <= 180; y += 30) {
    svg += `<line x1="0" y1="${y}" x2="360" y2="${y}" stroke="#fff" stroke-opacity=".08"/>`;
  }
  if (nombreIndices >= 1) {
    svg += `<text x="4" y="10" fill="#fff" font-size="7">${defi.carte == "moon" ? "Lune" : "Mars"}</text>`;
  }
  defi.lieux.forEach(function (lieu) {
    if (nombreIndices >= 2) { // indice 2 : la latitude (ligne horizontale)
      svg += `<line x1="0" y1="${lieu.y}" x2="360" y2="${lieu.y}" stroke="#5ad1e6" stroke-width=".8" stroke-dasharray="3 2"/>`;
    }
    if (nombreIndices >= 3) { // indice 3 : la longitude (ligne verticale)
      svg += `<line x1="${lieu.x}" y1="0" x2="${lieu.x}" y2="180" stroke="#5ad1e6" stroke-width=".8" stroke-dasharray="3 2"/>`;
    }
    if (nombreIndices >= 4) { // indice 4 : le point apparaît avec le nom du site
      const reglageTexte = (lieu.x > 280) ? ' text-anchor="end" dx="-8"' : "";
      svg += `<circle class="halo" cx="${lieu.x}" cy="${lieu.y}" r="3"/>`
        + `<circle cx="${lieu.x}" cy="${lieu.y}" r="2.6" fill="#fff" stroke="#5ad1e6" stroke-width="1"/>`
        + `<text x="${lieu.x + 5}" y="${lieu.y + 2}" fill="#fff" font-size="6"${reglageTexte}>${lieu.nom}</text>`;
    }
  });
  return svg + "</svg>";
}

// Le dossier : la liste des indices (révélés ou cachés) et la mini-carte
function construireDossier(cle, nombreIndices) {
  const defi = defisLocalisation[cle];
  let html = '<div class="dossier"><ol class="indices">';
  defi.indices.forEach(function (texte, i) {
    if (i < nombreIndices) {
      const nouveau = (i == nombreIndices - 1) ? " nouveau" : "";
      html += `<li class="revele${nouveau}">${texte}</li>`;
    } else {
      html += `<li class="cache">🔒 Indice ${i + 1} : à débloquer</li>`;
    }
  });
  html += "</ol>";
  if (defi.carte) {
    html += dessinerMiniCarte(cle, nombreIndices);
  } else {
    html += '<p class="note-carte">Les Voyager sont dans l\'espace profond : pas de carte à plat, la position se donne en distance.</p>';
  }
  return html + "</div>";
}

// Écran de départ : un défi par engin découvert, les autres sont verrouillés
function afficherMenuQuiz() {
  const decouverts = lireStockage(CLE_VUS, []);
  let html = "<h3>Chasse à la localisation</h3>"
    + "<p>Réponds à des questions sur les missions que tu as déjà découvertes. Chaque bonne réponse révèle un indice, jusqu'à la position exacte de l'engin sur la carte.</p>";
  if (decouverts.length == 0) {
    html += '<p class="note-quiz">Aucun engin découvert pour l\'instant. Ferme cette fenêtre, clique sur un point de la carte pour ouvrir une fiche, puis reviens ici.</p>';
  }
  html += '<div class="liste-defis">';
  for (const cle in defisLocalisation) {
    const total = defisLocalisation[cle].etapes.length;
    if (decouverts.includes(cle)) {
      const nombre = indicesRevelesDe(cle);
      const etat = (nombre == total) ? "Localisation complète ✓" : nombre + " / " + total + " indices révélés";
      html += `<button class="defi" data-id="${cle}"><span class="ico">${engins[cle].icone}</span><span><b>${engins[cle].nom}</b><br><small>${etat}</small></span></button>`;
    } else {
      // Le nom reste caché pour ne rien dévoiler avant la découverte
      html += '<div class="defi verrouille"><span class="ico">🔒</span><span><b>Engin non découvert</b><br><small>Ouvre sa fiche sur la carte pour débloquer ce défi.</small></span></div>';
    }
  }
  html += "</div>";
  $("#qz").innerHTML = html;

  document.querySelectorAll(".defi[data-id]").forEach(function (bouton) {
    bouton.onclick = function () {
      demarrerDefi(bouton.dataset.id);
    };
  });
}

// On reprend là où on s'était arrêté (indices déjà révélés)
function demarrerDefi(cle) {
  enginQuiz = cle;
  etapeQuiz = indicesRevelesDe(cle);
  poserQuestion();
}

// Affiche le dossier et la question en cours
function poserQuestion() {
  const defi = defisLocalisation[enginQuiz];
  const engin = engins[enginQuiz];
  const total = defi.etapes.length;
  if (etapeQuiz >= total) {
    afficherDefiTermine();
    return;
  }
  const question = defi.etapes[etapeQuiz];

  const reponses = [{ texte: question.bonneReponse, juste: true }];
  question.mauvaisesReponses.forEach(function (texte) {
    reponses.push({ texte: texte, juste: false });
  });

  let html = '<button id="retour-defis" class="lien">← Tous les défis</button>'
    + `<h3>${engin.icone} ${engin.nom}</h3>`
    + `<div id="dossier">${construireDossier(enginQuiz, etapeQuiz)}</div>`
    + `<p><b>Question ${etapeQuiz + 1} sur ${total}</b></p>`
    + `<h4 class="question">${question.question}</h4>`;
  melanger(reponses).forEach(function (reponse) {
    html += `<button class="opt" data-ok="${reponse.juste}">${reponse.texte}</button>`;
  });
  html += '<div id="rp"></div>';
  $("#qz").innerHTML = html;

  $("#retour-defis").onclick = afficherMenuQuiz;
  document.querySelectorAll(".opt").forEach(function (bouton) {
    bouton.onclick = function () {
      repondre(bouton, question);
    };
  });
}

// Clic sur une réponse : une erreur permet de réessayer, une bonne réponse révèle l'indice suivant
function repondre(bouton, question) {
  if (bouton.dataset.ok != "true") {
    bouton.classList.add("ko");
    bouton.disabled = true;
    $("#rp").innerHTML = '<p class="exp">Pas tout à fait. Relis la question et réessaie.</p>';
    return;
  }

  bouton.classList.add("ok");
  document.querySelectorAll(".opt").forEach(function (autre) {
    autre.disabled = true;
  });

  etapeQuiz++;
  enregistrerIndices(enginQuiz, etapeQuiz);
  // Le dossier est redessiné : le nouvel indice apparaît
  $("#dossier").innerHTML = construireDossier(enginQuiz, etapeQuiz);

  const total = defisLocalisation[enginQuiz].etapes.length;
  const texteBouton = (etapeQuiz == total) ? "Découvrir ma récompense 🏆" : "Question suivante";
  // Étapes de la fiche débloquées par cette bonne réponse
  const debloquees = [];
  INDICES_REQUIS.forEach(function (requis, numero) {
    if (requis == etapeQuiz) {
      debloquees.push(titreEtape(enginQuiz, numero));
    }
  });
  $("#rp").innerHTML = '<p class="exp"><b>Bravo !</b> ' + question.explication + "</p>"
    + '<p class="deblocage">📖 Débloqué dans la fiche : <b>' + debloquees.join(", ") + "</b></p>"
    + '<div class="row"><button id="suite" class="primaire">' + texteBouton + "</button></div>";
  $("#suite").focus();
  $("#suite").onclick = poserQuestion;
}


/* ---------- Scène « Souvenir de mission » ----------
   Après un défi réussi : la photo de l'engin s'affiche en plein écran. Chaque point lumineux
   correspond à un objet de la mission (même ordre que recompenses[cle].objets).
   x, y : position du point en % de la photo. dit : ce que l'engin « raconte » à la première personne. */
const CLE_SOUVENIRS = "atlas_souvenirs";   // engins dont le souvenir a été collecté
const XP_SOUVENIR = 30;
const scenesSouvenir = {
  a11: { lieu: "Lune", points: [
    { x: 78, y: 74, dit: "Je suis un panneau de miroirs, posé à une petite distance du module. Je ne suis pas visible sur la photo ! Des lasers venus de la Terre rebondissent sur moi." },
    { x: 58, y: 82, dit: "Moi aussi, je suis posé hors photo. J'écoutais les tremblements de la Lune pendant environ trois semaines." },
    { x: 24, y: 50, dit: "Sur l'une de mes jambes, une plaque porte un message de paix « pour toute l'humanité »." },
    { x: 40, y: 43, dit: "Mon étage de descente sert de rampe de lancement au module, puis il reste au sol pour toujours." }
  ] },
  lrv: { lieu: "Lune", points: [
    { x: 36, y: 23, dit: "Ouverte comme un parapluie, j'envoie la télévision et les communications vers la Terre." },
    { x: 59, y: 25, dit: "Commandée à distance depuis la Terre, je montre la sortie des astronautes en direct." },
    { x: 86, y: 40, dit: "Deux batteries non rechargeables alimentent les moteurs électriques de mes quatre roues." },
    { x: 50, y: 45, dit: "Mes roues sont en fil d'acier tressé avec des chevrons de titane : impossible de les crever sur le sol lunaire." }
  ] },
  soj: { lieu: "Mars", points: [
    { x: 15, y: 55, dit: "Je touche les roches pour découvrir de quoi elles sont faites." },
    { x: 55, y: 40, dit: "Mon panneau solaire me donne mon énergie pendant la journée martienne." },
    { x: 22, y: 72, dit: "Avec mes six roues et ma suspension articulée, je grimpe sur de petits obstacles." },
    { x: 85, y: 14, dit: "Je ne suis pas sur la photo : mes airbags ont fait rebondir l'atterrisseur en douceur sur Mars, en 1997." }
  ] },
  spi: { lieu: "Mars", points: [
    { x: 60, y: 57, dit: "Mon bras porte quatre instruments, dont un outil pour râper les roches et un microscope." },
    { x: 76, y: 76, dit: "Dès 2006, une de mes roues ne tournait plus. En la traînant, j'ai fait apparaître des sols riches en silice." },
    { x: 28, y: 55, dit: "Mes panneaux rechargent mes batteries. En hiver, mal orientés, ils ne donnent plus assez d'énergie." },
    { x: 58, y: 22, dit: "Au sommet de mon mât, mes caméras panoramiques ont rapporté mes premiers paysages de Mars." }
  ] },
  opp: { lieu: "Mars", points: [
    { x: 20, y: 72, dit: "Ces petites billes grises sont un indice : de l'eau a existé ici, il y a très longtemps." },
    { x: 88, y: 62, dit: "Près de mon bouclier thermique, j'ai trouvé en 2005 la première météorite identifiée sur une autre planète." },
    { x: 40, y: 58, dit: "Mon bras porte un microscope, deux spectromètres et un outil pour râper les roches." },
    { x: 62, y: 50, dit: "Mes panneaux solaires me donnent toute mon énergie. La tempête de 2018 les a privés de lumière." }
  ] },
  voy: { lieu: "Espace profond", points: [
    { x: 50, y: 37, dit: "Mon antenne de 3,7 mètres envoie mes données vers la Terre, malgré l'énorme distance." },
    { x: 43, y: 58, dit: "Mon disque d'or porte des sons et des images de la Terre, au cas où quelqu'un le trouverait." },
    { x: 11, y: 57, dit: "Trois petites piles nucléaires par sonde me donnent mon électricité. Leur puissance baisse chaque année." },
    { x: 18, y: 72, dit: "Mon long bras d'environ 13 mètres éloigne le magnétomètre des parasites pour mesurer les champs magnétiques." }
  ] }
};

let sceneActive = null;      // éléments et état de la scène ouverte
const scenesDejaVues = {};   // pour ne lancer la scène automatiquement qu'une fois par visite

function souvenirsCollectes() { return lireStockage(CLE_SOUVENIRS, []); }

function lancerSceneSouvenir(cle) {
  const recompense = recompenses[cle], scene = scenesSouvenir[cle];
  if (!recompense || !scene || !recompense.images.length || $("#scene-souvenir")) return;
  const engin = engins[cle], photo = recompense.images[0];
  const pris = [];            // objets déjà collectés dans cette scène
  const deja = souvenirsCollectes().includes(cle);

  const racine = document.createElement("div");
  racine.className = "sc"; racine.id = "scene-souvenir";
  racine.setAttribute("role", "dialog"); racine.setAttribute("aria-modal", "true");
  racine.setAttribute("aria-label", "Souvenir de la mission " + engin.nom);
  racine.innerHTML = '<div class="sc-fond"></div>'
    + '<div class="sc-tete"><button id="sc-retour">‹ Retour</button><b></b></div>'
    + '<div class="sc-cartes"></div>'
    + '<div class="sc-stage"><img alt=""><div class="sc-scan"></div></div>'
    + '<div class="sc-bas"><span class="sc-compteur"></span><button class="sc-collecter" id="sc-collecter">Collecter le souvenir</button></div>';
  document.body.appendChild(racine);

  racine.querySelector(".sc-fond").style.backgroundImage = 'url("' + photo.src + '")';
  racine.querySelector(".sc-tete b").textContent = engin.nom + " — " + scene.lieu;
  const img = racine.querySelector(".sc-stage img"); img.src = photo.src; img.alt = photo.alt;
  const stage = racine.querySelector(".sc-stage");
  const compteur = racine.querySelector(".sc-compteur");
  const total = recompense.objets.length;

  // Cartes des objets (grisées tant qu'ils ne sont pas collectés)
  const cartes = racine.querySelector(".sc-cartes");
  recompense.objets.forEach(function (objet) {
    const c = document.createElement("div"); c.className = "sc-carte";
    c.innerHTML = "<b>🔒 Objet à découvrir</b>Clique sur les points lumineux de la photo.";
    cartes.appendChild(c);
  });

  function majCompteur() {
    compteur.textContent = pris.length + " / " + total + " objets collectés";
    racine.querySelector("#sc-collecter").classList.toggle("pret", pris.length >= total);
  }
  majCompteur();

  // Taille de la photo : la plus grande possible dans l'écran, sans la déformer
  const ratio = img.naturalWidth ? img.naturalWidth / img.naturalHeight : 4 / 3;
  function ajuster() {
    const r = (img.naturalWidth && img.naturalHeight) ? img.naturalWidth / img.naturalHeight : ratio;
    const large = innerWidth > 900;
    const zoneX = large ? 280 : 14, zoneL = innerWidth - zoneX - (large ? 30 : 14);
    const w = Math.min(zoneL, innerHeight * 0.68 * r);
    stage.style.width = w + "px"; stage.style.height = (w / r) + "px";
    stage.style.left = (zoneX + (zoneL - w) / 2) + "px";
    stage.style.top = (large ? 80 + (innerHeight - 80 - 100 - w / r) / 2 : 70) + "px";
  }
  ajuster(); img.addEventListener("load", ajuster); window.addEventListener("resize", ajuster);

  // Particules qui jaillissent quand un objet est collecté
  function eclats(x, y) {
    for (let i = 0; i < 16; i++) {
      const e = document.createElement("i"); e.className = "sc-part" + (i % 3 == 0 ? " or" : "");
      const a = Math.random() * Math.PI * 2, d = 25 + Math.random() * 45;
      e.style.left = x + "%"; e.style.top = y + "%";
      e.style.setProperty("--dx", Math.cos(a) * d + "px"); e.style.setProperty("--dy", Math.sin(a) * d + "px");
      stage.appendChild(e); setTimeout(function () { e.remove(); }, 950);
    }
  }
  function annonce(texte) {
    const ancien = racine.querySelector(".sc-toast"); if (ancien) ancien.remove();
    const t = document.createElement("div"); t.className = "sc-toast"; t.innerHTML = "<span></span><i>✓</i>";
    t.firstChild.textContent = texte; racine.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }
  function bulle(i) {
    const ancienne = stage.querySelector(".sc-bulle"); if (ancienne) ancienne.remove();
    const pt = scene.points[i], b = document.createElement("div"); b.className = "sc-bulle";
    b.innerHTML = "<b></b><span></span>"; b.firstChild.textContent = recompense.objets[i].nom; b.lastChild.textContent = pt.dit;
    b.style.top = pt.y + "%";
    if (pt.x > 55) b.style.right = "calc(" + (100 - pt.x) + "% + 24px)"; else b.style.left = "calc(" + pt.x + "% + 24px)";
    stage.appendChild(b);
  }
  function collecter(i, bouton) {
    bulle(i);
    if (pris.includes(i)) return;
    pris.push(i); bouton.classList.add("fait"); eclats(scene.points[i].x, scene.points[i].y);
    const c = cartes.children[i]; c.classList.add("on");
    c.innerHTML = ""; const b = document.createElement("b"); b.textContent = "✓ " + recompense.objets[i].nom;
    c.appendChild(b); c.appendChild(document.createTextNode(recompense.objets[i].texte));
    annonce("Objet collecté !"); majCompteur();
  }
  scene.points.forEach(function (pt, i) {
    const b = document.createElement("button"); b.className = "sc-pt";
    b.style.left = pt.x + "%"; b.style.top = pt.y + "%"; b.setAttribute("aria-label", "Objet : " + recompense.objets[i].nom);
    b.onclick = function () { collecter(i, b); };
    stage.appendChild(b);
  });

  // Ruban lumineux final (canvas), puis carte de félicitations
  function finale() {
    if (!deja) {
      const liste = souvenirsCollectes(); liste.push(cle);
      try { localStorage.setItem(CLE_SOUVENIRS, JSON.stringify(liste)); } catch (e) {}
    }
    const bulleAncienne = stage.querySelector(".sc-bulle"); if (bulleAncienne) bulleAncienne.remove();
    const cv = document.createElement("canvas"); cv.className = "sc-ruban"; racine.appendChild(cv);
    const W = cv.width = innerWidth, H = cv.height = innerHeight, ctx = cv.getContext("2d");
    const debut = performance.now(), duree = 3000, N = 150;
    function dessiner(maintenant) {
      const t = (maintenant - debut) / duree;
      if (t >= 1 || !document.body.contains(cv)) { cv.remove(); carteFinale(); return; }
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = "lighter";
      const fondu = Math.min(1, t * 4, (1 - t) * 3);
      for (let k = 0; k < 2; k++) {
        for (let n = 0; n < N; n++) {
          const u = (n / N + t * 0.9) % 1, x = u * W * 1.1 - W * 0.05;
          const y = H * 0.55 + Math.sin(u * Math.PI * 3 + t * 9 + k * 2.2) * H * (0.10 + k * 0.05) - Math.sin(u * Math.PI) * H * 0.12;
          ctx.fillStyle = k ? "rgba(255,214,107," + (0.8 * fondu) + ")" : "rgba(95,243,228," + (0.85 * fondu) + ")";
          ctx.beginPath(); ctx.arc(x, y, 1.6 + 2.4 * Math.sin(u * Math.PI), 0, 7); ctx.fill();
        }
      }
      requestAnimationFrame(dessiner);
    }
    requestAnimationFrame(dessiner);
  }
  function carteFinale() {
    const f = document.createElement("div"); f.className = "sc-final";
    f.innerHTML = '<img alt=""><h2>Souvenir collecté !</h2><div class="xp"></div><p></p><button class="primaire" id="sc-fin">Continuer</button>';
    f.querySelector("img").src = photo.src;
    f.querySelector(".xp").textContent = deja ? "Déjà dans ta collection" : "+" + XP_SOUVENIR + " xp";
    f.querySelector("p").textContent = "Tu as réuni les " + total + " objets de la mission « " + engin.nom + " ». Retrouve-les dans ton inventaire.";
    racine.appendChild(f); f.querySelector("#sc-fin").focus();
    f.querySelector("#sc-fin").onclick = fermer;
  }
  racine.querySelector("#sc-collecter").onclick = function () {
    if (pris.length < total) {
      annonce("Il reste " + (total - pris.length) + " objet(s) : clique sur les points lumineux.");
      return;
    }
    this.disabled = true; finale();
  };

  function fermer() {
    window.removeEventListener("resize", ajuster); document.removeEventListener("keydown", touche);
    racine.remove(); sceneActive = null;
  }
  function touche(e) { if (e.key == "Escape") fermer(); }
  document.addEventListener("keydown", touche);
  racine.querySelector("#sc-retour").onclick = fermer;
  racine.querySelector("#sc-retour").focus();
  sceneActive = racine;
}

// La récompense d'un défi réussi : photos de l'engin et objets liés à la mission
function construireRecompense(cle) {
  const recompense = recompenses[cle];
  let html = '<section class="recompense"><h4>🏆 Récompense débloquée</h4>';
  if (recompense.images.length > 0) {
    html += '<div class="galerie">';
    recompense.images.forEach(function (image) {
      html += `<figure><img src="${image.src}" alt="${image.alt}" loading="lazy"><figcaption>${image.legende}</figcaption></figure>`;
    });
    html += "</div>";
  } else {
    html += '<p class="note-quiz">Photo à venir pour cette mission.</p>';
  }
  html += "<h4>Objets de la mission</h4><ul class=\"objets\">";
  recompense.objets.forEach(function (objet) {
    html += `<li><b>${objet.nom}</b><span>${objet.texte}</span></li>`;
  });
  return html + "</ul></section>";
}

// Tous les indices sont révélés : le défi est réussi
function afficherDefiTermine() {
  const engin = engins[enginQuiz];
  const total = defisLocalisation[enginQuiz].etapes.length;
  $("#qz").innerHTML = '<button id="retour-defis" class="lien">← Tous les défis</button>'
    + `<h3>${engin.icone} ${engin.nom} : localisation complète</h3>`
    + "<p><b>Défi réussi !</b> Tu as retrouvé la position de cet engin.</p>"
    + construireDossier(enginQuiz, total)
    + construireRecompense(enginQuiz)
    + "<p>Les autres défis se débloquent en ouvrant leurs fiches sur la carte.</p>"
    + '<div class="row"><button id="revoir-scene" class="primaire">🎬 Revivre le souvenir</button><button id="voir-fiche">Voir la fiche</button><button id="rejouer-defi">Rejouer ce défi</button></div>';

  $("#retour-defis").onclick = afficherMenuQuiz;
  const cleTerminee = enginQuiz;
  $("#revoir-scene").onclick = function () { lancerSceneSouvenir(cleTerminee); };
  // La scène du souvenir se lance toute seule la première fois que le défi est terminé
  if (!scenesDejaVues[cleTerminee] && !souvenirsCollectes().includes(cleTerminee)) {
    scenesDejaVues[cleTerminee] = true;
    setTimeout(function () { lancerSceneSouvenir(cleTerminee); }, 500);
  }
  $("#voir-fiche").onclick = function () {
    fermerFenetre();
    afficherFiche(enginQuiz);
  };
  $("#rejouer-defi").onclick = function () {
    enregistrerIndices(enginQuiz, 0);
    demarrerDefi(enginQuiz);
  };
}


/* ---------- 8. Panneau de fiche et fenêtres ---------- */

// Le panneau de fiche s'ouvre à gauche de l'écran, par-dessus la carte
function afficherPanneau() {
  $("#panneau").hidden = false;
  $("#fiche").scrollTop = 0;
}

function cacherPanneau() {
  $("#panneau").hidden = true;
}

// Centre la carte dans l'écran (utile quand elle est plus large que l'écran, sur téléphone)
function centrerCarte() {
  const carte = $("#mapbox");
  carte.scrollLeft = (carte.scrollWidth - carte.clientWidth) / 2;
  carte.scrollTop = (carte.scrollHeight - carte.clientHeight) / 2;
}

// Titre de chaque fenêtre (légende, chronologie, quiz)
const TITRES_FENETRES = {
  legende: "Légende",
  chronologie: "Chronologie des missions",
  quiz: "Quiz de localisation"
};
let boutonOuvreur = null; // bouton qui a ouvert la fenêtre (pour lui rendre le focus à la fermeture)

function ouvrirFenetre(page, bouton) {
  boutonOuvreur = bouton || null;
  // On montre seulement la page demandée
  document.querySelectorAll("#fenetre [data-page]").forEach(function (contenu) {
    contenu.hidden = (contenu.dataset.page != page);
  });
  $("#fenetre-titre").textContent = TITRES_FENETRES[page];
  if (page == "quiz") {
    afficherMenuQuiz(); // la liste des défis dépend des engins découverts
  }
  $("#fenetre").hidden = false;
  $("#fenetre-fermer").focus();
}

function fermerFenetre() {
  $("#fenetre").hidden = true;
  if (ficheActive && !$("#panneau").hidden) {
    afficherEtapeFiche(); // la fiche montre les étapes qui viennent d'être débloquées
  }
  if (boutonOuvreur) {
    boutonOuvreur.focus();
    boutonOuvreur = null;
  }
}

function initialiserFenetres() {
  // Les trois boutons en haut à droite
  document.querySelectorAll(".actions button").forEach(function (bouton) {
    bouton.onclick = function () {
      ouvrirFenetre(bouton.dataset.page, bouton);
    };
  });
  $("#fenetre-fermer").onclick = fermerFenetre;
  $("#fermer-fiche").onclick = cacherPanneau;
  // Un clic en dehors de la fenêtre la ferme
  $("#fenetre").onclick = function (evenement) {
    if (evenement.target == $("#fenetre")) {
      fermerFenetre();
    }
  };
  // La touche Échap aussi
  document.onkeydown = function (evenement) {
    if (evenement.key == "Escape" && !$("#fenetre").hidden) {
      fermerFenetre();
    }
  };
}


/* ---------- 9. Démarrage du site ---------- */

// Boutons de la barre de la carte
$("#bk").onclick = retourSysteme;
$("#zp").onclick = function () { changerZoom(niveauZoom + 1); };
$("#zm").onclick = function () { changerZoom(niveauZoom - 1); };

// Premier affichage
creerBoutonsFiltres();
afficherChronologie();
afficherMenuQuiz();
$("#mapbox").innerHTML = dessinerSysteme();
activerClics();
centrerCarte();
initialiserFenetres();

// Animation des orbites : cette fonction s'exécute à chaque image (environ 60 fois par seconde)
function placerAstres() {
  for (const cle in astres) {
    const groupe = document.querySelector('[data-orb="' + cle + '"]');
    if (groupe) {
      const position = positionAstre(cle);
      groupe.setAttribute("transform", "translate(" + position[0] + " " + position[1] + ")");
    }
  }
}

function animerOrbites(temps) {
  const secondes = Math.min((temps - dernierTemps) / 1000, 0.1); // temps écoulé depuis la dernière image
  dernierTemps = temps;
  if (!orbitesEnPause && !MOUVEMENT_REDUIT) {
    for (const cle in astres) {
      // vitesse en tours par minute (ralentie par FACTEUR_VITESSE), convertie en radians par seconde
      angles[cle] += astres[cle].vitesse * FACTEUR_VITESSE * 2 * Math.PI / 60 * secondes;
    }
    placerAstres();
  }
  requestAnimationFrame(animerOrbites);
}
requestAnimationFrame(animerOrbites);


/* ---------- Journal de bord et progression ---------- */
function initialiserJournal() {
  const totalEngins = Object.keys(engins).length;
  const vus = JSON.parse(localStorage.getItem("atlas_engins_vus") || "[]");
  const pourcentage = Math.round((vus.length / totalEngins) * 100);
  const niveau = vus.length >= totalEngins ? 3 : vus.length >= 3 ? 2 : 1;

  const titreNiveau = ["", "Cadet spatial", "Explorateur", "Archiviste NASA"][niveau];
  const journal = document.querySelector("#journal-contenu");
  if (!journal) return;

  journal.innerHTML = `
    <div class="journal-tete"><span class="petit-label">CARNET DE MISSION</span><h2>Journal de bord</h2></div>
    <div class="mission-en-cours"><span class="pastille-active"></span><div><small>MISSION EN COURS</small><strong>${vus.length === totalEngins ? "Atlas complété !" : "Recherche des engins"}</strong><p>${vus.length} dossier(s) consulté(s) sur ${totalEngins}</p></div></div>
    <div class="niveau-carte"><div class="niveau-icone">✦</div><div><small>GRADE ACTUEL</small><strong>${titreNiveau}</strong><p>Niveau ${niveau}</p></div></div>
    <div class="barre-progression"><div><span>Progression de l'archive</span><b>${pourcentage}%</b></div><i><span style="width:${pourcentage}%"></span></i></div>
    <h3>Chronologie de l'exploration</h3>
    <ol class="journal-liste">
      <li class="${vus.includes("a11") ? "termine" : ""}"><b>1969</b><span>Apollo 11 · Lune</span></li>
      <li class="${vus.includes("lrv") ? "termine" : ""}"><b>1971–72</b><span>Rovers lunaires · Lune</span></li>
      <li class="${vus.includes("soj") ? "termine" : ""}"><b>1997</b><span>Sojourner · Mars</span></li>
      <li class="${vus.includes("spi") || vus.includes("opp") ? "termine" : ""}"><b>2004</b><span>Spirit et Opportunity · Mars</span></li>
      <li class="${vus.includes("voy") ? "termine" : ""}"><b>1977 →</b><span>Voyager 1 et 2 · Espace profond</span></li>
    </ol>
    <button class="journal-action" id="ouvrir-chronologie">Voir toute la chronologie →</button>`;
  const bouton = document.querySelector("#ouvrir-chronologie");
  if (bouton) bouton.onclick = () => ouvrirFenetre("chronologie");
}

const ancienneAfficherFiche = afficherFiche;
afficherFiche = function(cle) {
  const vus = JSON.parse(localStorage.getItem("atlas_engins_vus") || "[]");
  if (!vus.includes(cle)) {
    vus.push(cle);
    localStorage.setItem("atlas_engins_vus", JSON.stringify(vus));
  }
  initialiserJournal();
  ancienneAfficherFiche(cle);
};

initialiserJournal();

/* ---------- Navigation latérale de l'interface Archives NASA ---------- */
function actualiserTexteBas(texte) {
  const zone = document.querySelector('#ti');
  if (zone) zone.textContent = texte;
}

document.querySelectorAll('.side-btn').forEach(function (bouton) {
  bouton.addEventListener('click', function () {
    document.querySelectorAll('.side-btn').forEach(function (autre) {
      autre.classList.toggle('active', autre === bouton);
    });

    const action = bouton.dataset.tool;
    if (action === 'archive') {
      $('#archive-panel').hidden = !$('#archive-panel').hidden;
      actualiserTexteBas('Archives : consulte les dates des missions et ouvre les fiches des engins.');
    } else if (action === 'map') {
      $('#archive-panel').hidden = true;
      cacherPanneau();
      retourSysteme();
      actualiserTexteBas('Sélectionne Mars ou la Lune pour rechercher les engins.');
    } else if (action === 'missions') {
      ouvrirFenetre('chronologie', bouton);
      actualiserTexteBas('Missions : retrouve les grandes étapes de l’exploration spatiale.');
    } else if (action === 'quiz') {
      ouvrirFenetre('quiz', bouton);
      actualiserTexteBas('Défis : teste tes connaissances sur les missions.');
    } else if (action === 'voyager') {
      $('#archive-panel').hidden = true;
      afficherFiche('voy');
      actualiserTexteBas('Dossier Voyager : découvre les deux sondes qui voyagent au-delà du système solaire.');
    } else if (action === 'settings') {
      orbitesEnPause = !orbitesEnPause;
      document.body.classList.toggle('animations-pause', orbitesEnPause);
      actualiserTexteBas(orbitesEnPause ? 'Animations en pause. Clique encore sur ⚙ pour les reprendre.' : 'Animations activées.');
    }
  });
});

const fermerArchives = document.querySelector('#archive-close');
if (fermerArchives) {
  fermerArchives.addEventListener('click', function () {
    $('#archive-panel').hidden = true;
  });
}

/* Au démarrage, le tableau de bord est visible ; le panneau d'archives s'ouvre avec le bouton ◷. */
$('#archive-panel').hidden = true;


/* ==========================================================
   menu-toggle.js : bouton pour replier / déplier le menu latéral
   (logo NASA + Missions, Système solaire, Archives, Défis,
   Voyager, Options). L'état est mémorisé dans le navigateur.
   À charger APRÈS script.js. Ne modifie aucun autre fichier.
   ========================================================== */
(function () {
  'use strict';
  var menu = document.querySelector('.sidebar');
  if (!menu) return;
  if (!menu.id) menu.id = 'menu-lateral';

  var bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'menu-toggle';
  bouton.setAttribute('aria-controls', menu.id);
  bouton.innerHTML = '<span aria-hidden="true">‹</span>';
  document.body.appendChild(bouton);

  function appliquer(ferme) {
    document.body.classList.toggle('menu-ferme', ferme);
    bouton.setAttribute('aria-expanded', String(!ferme));
    var libelle = ferme ? 'Afficher le menu' : 'Masquer le menu';
    bouton.title = libelle;
    bouton.setAttribute('aria-label', libelle);
    if (ferme) menu.setAttribute('aria-hidden', 'true'); else menu.removeAttribute('aria-hidden');
    try { localStorage.setItem('atlas-menu-ferme', ferme ? '1' : '0'); } catch (e) {}
  }

  var ferme = false;
  try { ferme = localStorage.getItem('atlas-menu-ferme') === '1'; } catch (e) {}
  appliquer(ferme);

  bouton.addEventListener('click', function () {
    appliquer(!document.body.classList.contains('menu-ferme'));
  });
  /* Raccourci clavier : touche M (hors champs de saisie) */
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ''))) {
      appliquer(!document.body.classList.contains('menu-ferme'));
    }
  });
})();


/* ==========================================================
   Tableau de bord : XP, trophées, journal de bord, astronaute
   et inventaire. Les boutons Mission, Défis et Inventaire
   (en bas à droite) ouvrent la fenêtre correspondante.
   ========================================================== */
(function () {
  const GRADES = ["", "Cadet spatial", "Explorateur", "Archiviste de la NASA"];
  const XP_PAR_NIVEAU = 250;

  // Lit la progression enregistrée (dossiers vus, indices révélés, défis réussis)
  function progression() {
    const vus = lireStockage(CLE_VUS, []);
    let indices = 0, defisReussis = 0, objets = 0;
    const totalDefis = Object.keys(defisLocalisation).length;
    for (const cle in defisLocalisation) {
      const n = indicesRevelesDe(cle);
      indices += n;
      if (n >= defisLocalisation[cle].etapes.length) {
        defisReussis++;
        objets += recompenses[cle] ? recompenses[cle].objets.length : 0;
      }
    }
    const xp = vus.length * 25 + indices * 20 + defisReussis * 50 + lireStockage(CLE_SOUVENIRS, []).length * XP_SOUVENIR;
    return { vus: vus.length, defisReussis, totalDefis, objets, xp };
  }

  let dernierRendu = "";
  function majTableauBord() {
    const p = progression();
    const niveau = Math.floor(p.xp / XP_PAR_NIVEAU) + 1;
    $("#grade-nom").textContent = GRADES[Math.min(niveau, 3)];
    $("#xp-texte").textContent = p.xp + " xp / Niveau " + niveau;
    $("#xp-remplissage").style.width = ((p.xp % XP_PAR_NIVEAU) / XP_PAR_NIVEAU * 100) + "%";

    const trophees = [
      { ico: "🎁", txt: "Premier dossier consulté", ok: p.vus >= 1 },
      { ico: "⭐", txt: "3 dossiers consultés", ok: p.vus >= 3 },
      { ico: "🏅", txt: "Premier défi réussi", ok: p.defisReussis >= 1 },
      { ico: "🎖️", txt: "3 défis réussis", ok: p.defisReussis >= 3 },
      { ico: "🥇", txt: "Tous les défis réussis", ok: p.defisReussis >= p.totalDefis }
    ];
    const html = trophees.map(function (t) {
      return '<span class="' + (t.ok ? "on" : "off") + '" title="' + t.txt + (t.ok ? " ✓" : " (à débloquer)") + '">' + t.ico + "</span>";
    }).join("");
    if (html !== dernierRendu) {
      $("#trophees").innerHTML = html;
      dernierRendu = html;
    }
  }

  // Carte « Journal de bord » (mission en cours + chronologie)
  function dessinerJournalBord() {
  const carte = $("#journal-bord");
  let etapes = "";
  missionEnCours.etapes.forEach(function (e, i) {
    etapes += '<li class="c' + (i % 2) + '"><b>' + e.date + " · " + e.titre + "</b>"
      + "<span>" + e.texte + "</span>"
      + '<em class="jb-expl">💡 ' + e.explication + "</em>"
      + (e.fiche ? '<button class="jb-fiche" data-fiche="' + e.fiche + '">Ouvrir le dossier →</button>' : "")
      + "</li>";
  });
  carte.innerHTML =
    '<div class="jb-tete"><h2>Journal de bord</h2><button class="jb-plus" id="jb-fermer" aria-label="Fermer le journal">×</button></div>'
    + '<div class="jb-mission"><b>Histoire en cours</b><span>' + missionEnCours.titre + "</span></div>"
    + '<div class="jb-corps"><p class="jb-intro">' + missionEnCours.intro + "</p>"
    + '<ol class="jb-tl">' + etapes + "</ol>"
    + '<button class="journal-action" id="jb-archives">Ouvrir les archives →</button></div>';
  $("#jb-fermer").onclick = function () { basculerJournal(false); };
  $("#jb-archives").onclick = function () {
    document.querySelector('.side-btn[data-tool="archive"]').click();
  };
  carte.querySelectorAll(".jb-fiche").forEach(function (bouton) {
    bouton.onclick = function () { afficherFiche(bouton.dataset.fiche); };
  });
}

// Bouton 📖 de la barre latérale : ouvre ou ferme le journal de bord
function basculerJournal(ouvrir) {
  const carte = $("#journal-bord");
  const ouvert = (typeof ouvrir === "boolean") ? ouvrir : carte.classList.contains("ferme");
  carte.classList.toggle("ferme", !ouvert);
  const bouton = $("#jb-toggle");
  bouton.classList.toggle("on", ouvert);
  bouton.setAttribute("aria-expanded", String(ouvert));
  if (ouvert) carte.scrollTop = 0;
}
$("#jb-toggle").onclick = function () { basculerJournal(); };

  // Inventaire : les objets des missions dont le défi est réussi
  function afficherInventaire() {
    let total = 0, gagnes = 0, html = "";
    for (const cle in recompenses) {
      total += recompenses[cle].objets.length;
    }
    for (const cle in recompenses) {
      const defi = defisLocalisation[cle];
      const reussi = defi && indicesRevelesDe(cle) >= defi.etapes.length;
      const decouvert = lireStockage(CLE_VUS, []).includes(cle);
      if (reussi) {
        gagnes += recompenses[cle].objets.length;
        recompenses[cle].objets.forEach(function (o) {
          html += '<li class="inv-objet"><small>' + engins[cle].icone + " " + engins[cle].nom + "</small><b>" + o.nom + "</b><span>" + o.texte + "</span></li>";
        });
      } else {
        const n = recompenses[cle].objets.length;
        const consigne = decouvert ? "Réussis le défi « " + engins[cle].nom + " » pour les obtenir." : "Découvre d'abord cet engin sur la carte.";
        html += '<li class="inv-objet verrou-inv"><small>🔒 ' + n + " objets</small><b>" + (decouvert ? engins[cle].nom : "Mission inconnue") + "</b><span>" + consigne + "</span></li>";
      }
    }
    $("#inv").innerHTML = "<h3>Mes objets de mission</h3>"
      + '<p class="note-quiz">' + gagnes + " / " + total + " objets collectés. Chaque défi réussi ajoute ici les objets de la mission.</p>"
      + '<ul class="inv-grille">' + html + "</ul>";
  }

  // La fenêtre connaît la page « inventaire »
  TITRES_FENETRES.inventaire = "Inventaire";
  const ouvrirFenetreBase = ouvrirFenetre;
  ouvrirFenetre = function (page, bouton) {
    if (page === "inventaire") afficherInventaire();
    ouvrirFenetreBase(page, bouton);
  };

  // Boutons Mission / Défis / Inventaire en bas à droite
  document.querySelectorAll(".raccourcis-bas button").forEach(function (b) {
    b.onclick = function () { ouvrirFenetre(b.dataset.page, b); };
  });

  // Quand le panneau d'archives est ouvert, il remplace le titre et le journal
  new MutationObserver(function () {
    document.body.classList.toggle("archive-ouvert", !$("#archive-panel").hidden);
  }).observe($("#archive-panel"), { attributes: true, attributeFilter: ["hidden"] });
  document.body.classList.toggle("archive-ouvert", !$("#archive-panel").hidden);

  // Astronaute : un conseil différent de temps en temps (clic = conseil suivant)
  const CONSEILS = [
    "comment trouves-tu nos objets ?",
    "zoome sur la Lune ou sur Mars : les points lumineux sont des engins.",
    "réponds aux défis pour révéler la position exacte d'un engin.",
    "les objets des défis réussis rejoignent ton inventaire.",
    "les deux Voyager sont cliquables directement sur la carte.",
    "ouvre le journal 📖 à gauche pour revivre les missions Apollo."
  ];
  let indexConseil = 0, dernierMessage = Date.now();
  const actualiserBase = actualiserTexteBas;
  actualiserTexteBas = function (texte) { dernierMessage = Date.now(); actualiserBase(texte); };
  function conseilSuivant() {
    indexConseil = (indexConseil + 1) % CONSEILS.length;
    actualiserBase(CONSEILS[indexConseil]);
    dernierMessage = Date.now();
    // La bulle réapparaît avec « MBOLO ! » à chaque nouveau dialogue
    const bulle = document.querySelector(".astro-bulle");
    if (bulle) { bulle.style.animation = "none"; void bulle.offsetWidth; bulle.style.animation = ""; }
  }
  $("#astro-perso").onclick = conseilSuivant;
  setInterval(function () { if (Date.now() - dernierMessage > 12000) conseilSuivant(); }, 4000);

  dessinerJournalBord();
  majTableauBord();
  setInterval(majTableauBord, 1000);
})();

