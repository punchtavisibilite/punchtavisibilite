// Générateur de cadeaux — Google Apps Script
// Les inscriptions (repas + Secret Santa) sont rangées dans un Google Sheet créé automatiquement.
// Le tirage n'est enregistré nulle part : seuls les emails et les SMS savent qui offre à qui.

const CODE_ORGA = 'NOEL2026';            // code secret de l'organisatrice : changez-le !
const BUDGET = '20 €';
const SUJET = '🎅 Ton Secret Santa de Noël';

// SMS gratuits (facultatif) : application « SMS Gateway for Android » installée sur un téléphone Android.
// Dans l'appli, activez « Cloud server » puis recopiez ici l'identifiant et le mot de passe affichés.
// Laissés vides, personne ne reçoit de SMS : ceux qui ont aussi un email le reçoivent par email.
const SMS_IDENTIFIANT = '';
const SMS_MOT_DE_PASSE = '';

const COLONNES = ['Date', 'Prénom', 'Téléphone', 'Email', 'Nombre de personnes', '24 au soir', '25 à midi',
  'Apporte quelque chose', 'Quoi', 'Secret Santa', 'Idée de cadeau', 'Reçoit le tirage par'];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Générateur de cadeaux')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function classeur_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('SHEET_ID');
  let ss = null;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create('Générateur de cadeaux – inscriptions');
    const sh = ss.getSheets()[0];
    sh.appendRow(COLONNES);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLONNES.length).setFontWeight('bold');
    props.setProperty('SHEET_ID', ss.getId());
  }
  return ss;
}

function feuille_() { return classeur_().getSheets()[0]; }

function oui_(v) { return v === true || v === 'oui'; }

function inscrits_() {
  return feuille_().getDataRange().getValues().slice(1)
    .filter(function (r) { return r[2]; })
    .map(function (r) {
      return {
        prenom: String(r[1]), tel: String(r[2]), email: String(r[3]).trim().toLowerCase(),
        nb: Number(r[4]) || 1, r24: oui_(r[5]), r25: oui_(r[6]),
        ss: oui_(r[9]), idee: String(r[10]), canal: String(r[11] || 'email')
      };
    });
}

function tirageLe_() {
  return PropertiesService.getScriptProperties().getProperty('TIRAGE_LE');
}

// Appelé par la page : prénoms et compteurs seulement, jamais les numéros, emails ou idées.
function etat() {
  const liste = inscrits_();
  const somme = function (cle) {
    return liste.reduce(function (t, p) { return t + (p[cle] ? p.nb : 0); }, 0);
  };
  return {
    inscrits: liste.map(function (p) { return { prenom: p.prenom, nb: p.nb, r24: p.r24, r25: p.r25, ss: p.ss }; }),
    couverts24: somme('r24'),
    couverts25: somme('r25'),
    secretSanta: liste.filter(function (p) { return p.ss; }).length,
    tirageLe: tirageLe_()
  };
}

// 06 12 34 56 78 → +33612345678
function telInternational_(tel) {
  const t = String(tel).replace(/[\s.\-]/g, '');
  return t.charAt(0) === '0' ? '+33' + t.slice(1) : t;
}

function inscrire(f) {
  const prenom = String(f.prenom || '').trim().slice(0, 40);
  const tel = telInternational_(f.tel || '');
  const email = String(f.email || '').trim().toLowerCase().slice(0, 120);
  const nb = Math.min(20, Math.max(1, parseInt(f.nb, 10) || 1));
  let ss = !!f.ss;
  let idee = String(f.idee || '').trim().slice(0, 300);
  let canal = ['sms', 'email', 'les2'].indexOf(f.canal) >= 0 ? f.canal : 'sms';

  if (!prenom) throw new Error('Il manque ton prénom.');
  if (!/^\+33[67]\d{8}$/.test(tel)) throw new Error('Ton numéro de portable ne semble pas valide (06 ou 07…).');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Ton email ne semble pas valide.');
  if (ss && !idee) throw new Error('Note au moins une idée de cadeau pour le Secret Santa.');
  if (ss && canal !== 'sms' && !email) throw new Error('Pour recevoir ton tirage par email, ajoute ton email.');

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = feuille_();
    const lignes = sh.getDataRange().getValues();
    let ligne = -1;
    for (let i = 1; i < lignes.length; i++) {
      if (telInternational_(lignes[i][2]) === tel) { ligne = i; break; }
    }
    // Après le tirage, on ne peut plus entrer ni sortir du Secret Santa.
    if (tirageLe_()) {
      ss = ligne > 0 ? oui_(lignes[ligne][9]) : false;
      idee = ligne > 0 ? String(lignes[ligne][10]) : '';
      canal = ligne > 0 ? String(lignes[ligne][11]) : '';
    }
    const valeurs = [new Date(), prenom, tel, email, nb, f.r24 ? 'oui' : 'non', f.r25 ? 'oui' : 'non',
      f.apporte ? 'oui' : 'non', String(f.quoi || '').trim().slice(0, 120),
      ss ? 'oui' : 'non', ss ? idee : '', ss ? canal : ''];
    // Même numéro : on met à jour l'inscription au lieu d'en créer une deuxième.
    if (ligne > 0) sh.getRange(ligne + 1, 1, 1, valeurs.length).setValues([valeurs]);
    else sh.appendRow(valeurs);
  } finally {
    lock.releaseLock();
  }
  return etat();
}

function verifierCode_(code) {
  if (String(code || '').trim() !== CODE_ORGA) throw new Error('Code organisatrice incorrect.');
}

function smsActif_() { return !!(SMS_IDENTIFIANT && SMS_MOT_DE_PASSE); }

function espaceOrga(code) {
  verifierCode_(code);
  const joueurs = inscrits_().filter(function (p) { return p.ss; });
  const veulentSms = joueurs.filter(function (p) { return p.canal !== 'email'; });
  return {
    nb: joueurs.length,
    sms: smsActif_(),
    sansRien: smsActif_() ? [] : veulentSms.filter(function (p) { return !p.email; }).map(function (p) { return p.prenom; }),
    tableau: classeur_().getUrl(),
    tirageLe: tirageLe_()
  };
}

function envoyerSms_(tel, texte) {
  const rep = UrlFetchApp.fetch('https://api.sms-gate.app/3rdparty/v1/message', {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(SMS_IDENTIFIANT + ':' + SMS_MOT_DE_PASSE) },
    payload: JSON.stringify({ message: texte, phoneNumbers: [tel] }),
    muteHttpExceptions: true
  });
  if (rep.getResponseCode() >= 300) throw new Error('SMS refusé (' + rep.getResponseCode() + ')');
}

function lancerTirage(code) {
  verifierCode_(code);
  if (tirageLe_()) throw new Error('Le tirage a déjà été fait.');
  const liste = inscrits_().filter(function (p) { return p.ss; });
  if (liste.length < 3) throw new Error('Il faut au moins 3 participants au Secret Santa.');

  // On mélange, puis chacun offre à la personne suivante dans le cercle : personne ne tombe sur soi.
  for (let i = liste.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = liste[i]; liste[i] = liste[j]; liste[j] = t;
  }

  const rates = [];
  liste.forEach(function (donneur, i) {
    const receveur = liste[(i + 1) % liste.length];
    let smsOk = false, emailOk = false;
    if (donneur.canal !== 'email' && smsActif_()) {
      try { envoyerSms_(donneur.tel, sms_(donneur, receveur)); smsOk = true; } catch (e) { smsOk = false; }
    }
    // Email si demandé, ou en secours quand le SMS n'est pas parti.
    if (donneur.email && (donneur.canal !== 'sms' || !smsOk)) {
      try {
        GmailApp.sendEmail(donneur.email, SUJET, texte_(donneur, receveur), {
          htmlBody: html_(donneur, receveur), name: 'Secret Santa de Noël'
        });
        emailOk = true;
      } catch (e) { emailOk = false; }
    }
    if (!smsOk && !emailOk) rates.push(donneur.prenom);
  });

  // Les copies envoyées vont à la corbeille pour que l'organisatrice ne les voie pas.
  Utilities.sleep(3000);
  GmailApp.search('in:sent subject:"Ton Secret Santa de Noël" newer_than:1d').forEach(function (t) {
    t.moveToTrash();
  });

  const le = new Date().toISOString();
  PropertiesService.getScriptProperties().setProperty('TIRAGE_LE', le);
  return { nb: liste.length, rates: rates, tirageLe: le };
}

// Pour refaire un test : annule le tirage (la liste est gardée).
function rouvrir(code) {
  verifierCode_(code);
  PropertiesService.getScriptProperties().deleteProperty('TIRAGE_LE');
  return espaceOrga(code);
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function sms_(d, r) {
  return '🎅 Secret Santa de Noël ! Coucou ' + d.prenom + ', tu offres un cadeau à ' + r.prenom +
    '. Son idée : ' + r.idee + '. Budget ' + BUDGET + ' max. Chut, c\'est secret ! 🤫';
}

function texte_(d, r) {
  return 'Coucou ' + d.prenom + ',\n\nLe tirage au sort a parlé ! Cette année, tu offres un cadeau à : ' + r.prenom +
    '\n\nSon idée de cadeau : ' + r.idee + '\nBudget : ' + BUDGET + ' maximum\n\nChut, c\'est un secret !\nJoyeux Noël';
}

function html_(d, r) {
  return '<div style="font-family:Arial,sans-serif;background:#0f2a1f;padding:24px">' +
    '<div style="max-width:480px;margin:0 auto;background:#fbf6ee;border-radius:16px;padding:28px;color:#2a1d18;border:3px dashed #b3202f">' +
    '<p style="font-size:28px;margin:0 0 8px;text-align:center">🎄🎅🎁</p>' +
    '<h1 style="color:#b3202f;text-align:center;margin:0 0 18px;font-size:24px">Ton Secret Santa de Noël</h1>' +
    '<p>Coucou ' + esc_(d.prenom) + ',</p>' +
    '<p>Le tirage au sort a parlé ! Cette année, tu offres un cadeau à :</p>' +
    '<p style="font-size:26px;font-weight:bold;text-align:center;color:#2f7a4f;margin:18px 0">' + esc_(r.prenom) + '</p>' +
    '<table style="width:100%;background:#fff;border-radius:10px;padding:12px;border:1px solid #eadfcf">' +
    '<tr><td style="padding:6px;color:#6b5a50">Son idée de cadeau</td><td style="padding:6px;font-weight:bold">' + esc_(r.idee) + '</td></tr>' +
    '<tr><td style="padding:6px;color:#6b5a50">Budget</td><td style="padding:6px;font-weight:bold">' + BUDGET + ' maximum</td></tr></table>' +
    '<p style="margin-top:18px">🤫 Chut, c\'est un secret : ne dis à personne sur qui tu es tombé(e) !</p>' +
    '<p>Joyeux Noël ✨</p></div></div>';
}
