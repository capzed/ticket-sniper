# TICKET SNIPER

Assistant local et humainement piloté pour préparer et suivre des commandes de billets DigiTicket.

## Fonctionnalités
- Préparation de 10 fiches de spectateurs, réparties en deux groupes de cinq.
- Deux profils de compte (identifiant uniquement — aucun mot de passe stocké).
- Ordre de préférence des zones : Sud, Centre, Nord.
- Checklist de préparation et suivi des deux commandes.
- Copie des listes de spectateurs pour faciliter la saisie manuelle.
- Sauvegarde locale, export JSON et import JSON.
- Interface responsive et prise en charge PWA / fonctionnement hors ligne après première visite.

## Déploiement GitHub Pages
Dans le dépôt GitHub : **Settings → Pages → Build and deployment → Deploy from a branch**, sélectionner **main** et **/(root)**, puis enregistrer. L'adresse Pages apparaîtra dans cette section après publication.

## Utilisation et limites
Cette application est un outil d'organisation uniquement. Elle n'automatise pas les achats et ne contourne pas les files d'attente, CAPTCHA, contrôles d'identité, limites de billets ou protections anti-robot. La sélection finale, l'acceptation des conditions, les contrôles humains et le paiement doivent être réalisés directement par l'utilisateur sur DigiTicket.

Les données saisies sont stockées dans le localStorage du navigateur. Ne pas y saisir de mots de passe, numéros de carte bancaire ou codes de sécurité. Exporter les données uniquement sur un appareil personnel et protéger les fichiers de sauvegarde.


## Transfert des profils vers Firefox Android
Dans l’onglet **Sauvegarde**, utiliser **Copier les 10 profils** pour transférer les identités vers le script TICKET SNIPER installé avec Violentmonkey. Le transfert ne contient aucun mot de passe. Les données d’identité restent personnelles : ne pas les partager et utiliser un appareil protégé.


## Assistant Firefox Android
1. Installer Firefox pour Android et l'extension Violentmonkey depuis le catalogue officiel Firefox.
2. Ouvrir le fichier `ticket-sniper.user.js` dans Firefox et confirmer son installation dans Violentmonkey.
3. Dans TICKET SNIPER, ouvrir **Sauvegarde** puis **Copier les 10 profils**.
4. Ouvrir DigiTicket dans Firefox. Dans le panneau TICKET SNIPER, choisir **Importer les 10 profils**, puis coller le JSON.
5. Se connecter soi-même à DigiTicket, ouvrir le match, puis démarrer l'assistant.

Le script est une première version à valider sur le formulaire réel. Il ne stocke aucun mot de passe et s'arrête au plus tard après le clic sur **Verify Informations**. Si un contrôle de quantité ou un champ n'est pas reconnu avec certitude, il s'arrête et demande une intervention manuelle. CAPTCHA, acceptation des conditions et paiement ne sont jamais automatisés.
