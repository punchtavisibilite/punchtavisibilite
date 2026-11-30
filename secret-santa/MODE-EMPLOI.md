# Générateur de cadeaux : mise en ligne (10 minutes)

La page tourne sur Google Apps Script, avec votre compte Google. C'est gratuit et vous obtenez un lien public à envoyer à tout le monde.

## 1. Créer le projet
1. Allez sur **https://script.google.com** (connectée à votre compte Gmail).
2. Cliquez sur **Nouveau projet**.
3. En haut à gauche, renommez-le : **Générateur de cadeaux**.

## 2. Coller le code
1. Dans le fichier **Code.gs** déjà ouvert, effacez tout et collez le contenu du fichier `Code.gs`.
2. **Changez le code secret** à la ligne `const CODE_ORGA = 'NOEL2026';` (gardez les apostrophes).
3. À gauche, cliquez sur le **+** à côté de « Fichiers », puis sur **HTML**. Nommez le fichier exactement **Index** (sans « .html »).
4. Effacez son contenu et collez le contenu du fichier `Index.html`.
5. Cliquez sur l'icône **disquette** pour enregistrer.

## 3. Mettre en ligne
1. En haut à droite : **Déployer** > **Nouveau déploiement**.
2. Cliquez sur la roue dentée, puis choisissez **Application Web**.
3. Réglez :
   - Exécuter en tant que : **Moi**
   - Qui peut accéder : **Tout le monde**
4. Cliquez sur **Déployer**, puis **Autoriser l'accès**. Choisissez votre compte.
   - Si Google affiche « Google n'a pas validé cette application » : cliquez sur **Paramètres avancés**, puis **Accéder à Générateur de cadeaux (non sécurisé)**. C'est normal, c'est votre propre script.
5. Copiez l'**URL de l'application Web** (elle se termine par `/exec`). **C'est le lien à envoyer à la famille.**

## 4. Les SMS (pour votre frère, facultatif)
Sans cette étape, seuls les emails partent. Une personne qui a choisi « SMS » et qui a aussi mis un email reçoit son tirage par email. Si elle n'a mis aucun email, elle ne reçoit rien, et l'espace organisatrice vous affiche son prénom avant le tirage.

Pour activer les SMS gratuits, il faut un téléphone **Android** :
1. Installer l'application **SMS Gateway for Android** (gratuite et open source) depuis le Play Store, ou depuis https://sms-gate.app.
2. Dans l'appli, activer **Cloud server**, puis appuyer sur **Online**. L'appli affiche un **identifiant** et un **mot de passe**.
3. Dans Code.gs, les recopier entre les apostrophes :
   `const SMS_IDENTIFIANT = '…';` et `const SMS_MOT_DE_PASSE = '…';`
4. Enregistrer, puis **Déployer** > **Gérer les déploiements** > crayon ✏️ > Version : **Nouvelle version** > **Déployer**. Le lien ne change pas.
5. Le jour du tirage, le téléphone doit être allumé, connecté à internet, avec l'appli ouverte. Les SMS partent depuis son forfait.

## 5. Le jour du tirage
1. Ouvrez le lien et cliquez sur **Espace organisatrice**, tout en bas.
2. Tapez votre code secret. Vous voyez le nombre de participants, si les SMS sont activés, et un lien vers le tableau des inscriptions.
3. Cliquez sur **Lancer le tirage et envoyer**. Seuls ceux qui ont coché « Je participe au Secret Santa » sont tirés au sort.
4. Les copies des emails partent à la corbeille de votre Gmail. Les SMS restent dans les Messages du téléphone qui les envoie : il ne faut pas aller les lire.

## Bon à savoir
- Tout arrive dans un Google Sheet créé automatiquement dans votre Drive, nommé « Générateur de cadeaux – inscriptions ». On y trouve les présences, le nombre de personnes, qui apporte quoi (pour tonton), les participants et leurs idées. Vous pouvez y corriger ou supprimer une ligne.
- Sur la page, la famille ne voit que les prénoms, les repas et le nombre de couverts. Jamais les numéros, les emails ni les idées.
- Quelqu'un qui se réinscrit avec le même numéro met à jour ses réponses au lieu de créer un doublon.
- Après le tirage, on peut encore s'inscrire aux repas, mais plus au Secret Santa.
- **Pour tester** : inscrivez-vous 3 fois avec des numéros différents et vos propres adresses (par exemple vous+1@gmail.com, vous+2@gmail.com). Lancez le tirage, puis cliquez sur « Annuler le tirage » et supprimez les lignes de test dans le Google Sheet.
- **Si vous modifiez le code plus tard**, refaites l'étape 4.4 (Nouvelle version), sinon le lien garde l'ancienne version.
