# tlloancy Stories — Mode d’emploi

*Version 1.0.0*

tlloancy Stories affiche des stories plein écran sur votre site, comme sur les réseaux sociaux, mais hébergées entièrement sur WordPress. Le visiteur touche une bulle ou une carte et la story défile slide par slide.

## Créer une story

1. Ouvrez **Stories → Ajouter une story** (*Add story* tant que la traduction n’est pas publiée).
2. Saisissez un titre. Il s’affiche sous la bulle et en haut du lecteur.
3. La première slide est prête. Cliquez **Téléverser** ou **Médiathèque** et choisissez une ou plusieurs images ou vidéos. Chaque fichier devient une slide, dans l’ordre de sélection.
4. **Texte seul** crée une slide sans média : écrivez le texte, puis choisissez la couleur de fond et du texte dans l’onglet **Styles** des réglages de la slide.
5. Cliquez sous la dernière slide (ou sur **+**) pour en ajouter une. Glissez les slides ou utilisez les flèches de la barre d’outils du bloc pour changer l’ordre.
6. Publiez. Le réglage **Date** permet de programmer la story.

La bulle utilise l’**image de la bulle** choisie dans la barre latérale. Sans elle, elle prend la première image de la story, puis la couleur de la première slide texte.

## Réglages d’une slide

Sélectionnez une slide pour voir ses réglages dans la barre latérale.

* **Durée d’affichage (secondes)** : temps d’affichage d’une image ou d’un texte, de 2 à 30 secondes. Les vidéos vont jusqu’au bout, 60 secondes au maximum.
* **Point focal** : la partie de l’image qui reste visible quand elle est recadrée pour un écran de téléphone en hauteur.
* **Image de couverture** (vidéos) : affichée pendant le chargement de la vidéo.
* **Bouton** : un texte et un lien. Le bouton apparaît quand les deux sont remplis. **Ouvrir dans un nouvel onglet** s’applique sur le site.
* Le texte court se tape directement sur la slide.

La barre d’outils du bloc propose **Remplacer** (choisir un autre média) et **Retirer le média**.

## Expiration

Le panneau **Expiration** de la barre latérale règle le moment où la story quitte le site :

* **Jamais**
* **24 heures**, **48 heures** ou **7 jours après la publication**. Le décompte part de la date de publication : un brouillon garde toute sa durée.
* **À une date** : choisissez le jour et l’heure.

Une story terminée reste dans **Stories → Toutes les stories**. La colonne **Quitte le site** indique sa date. Changez l’expiration et mettez la story à jour pour la remettre en ligne.

## Groupes

Les groupes permettent d’afficher des stories différentes selon la page, par exemple *Accueil*, *Carte*, *Événements*.

1. Créez-les dans **Stories → Groupes**, ou directement dans la barre latérale de la story.
2. Cochez un ou plusieurs groupes dans chaque story.
3. Dans le bloc Barre de stories, choisissez le groupe à afficher.

L’ordre des stories suit le champ *Ordre* de chaque story (les plus petits nombres d’abord), puis les plus récentes.

## Afficher les stories

### Thèmes blocs (FSE)

Insérez le bloc **Barre de stories** (*Story bar*) :

* dans une page, pour afficher les stories sur cette page seulement ;
* dans une partie de modèle (l’en-tête par exemple), depuis **Apparence → Éditeur**, pour les afficher sur toutes les pages qui l’utilisent.

Réglages du bloc :

* **Groupe** : toutes les stories, ou un groupe.
* **Nombre maximum de stories** : 1 à 50.
* **Style** : bulles rondes ou cartes en portrait.
* **Taille des bulles / des cartes**.
* **Afficher les titres** : désactivez pour une barre d’images seules. Les titres restent lus par les lecteurs d’écran.
* **Anneau** : la couleur autour des stories pas encore vues. Sans choix, elle suit la couleur principale du thème.
* Barre d’outils : alignement à gauche ou centré.

### Thèmes classiques et constructeurs de pages

Collez le code court dans une page, un widget ou un module texte :

```
[tlloancy_stories group="accueil" layout="circles" size="72" limit="12" titles="yes" justify="left"]
```

| Attribut | Valeurs |
| --- | --- |
| `group` | identifiant (slug) d’un groupe, vide pour toutes les stories |
| `layout` | `circles` (bulles) ou `cards` (cartes) |
| `size` | 48 à 128 (pixels) |
| `limit` | 1 à 50 |
| `titles` | `yes` ou `no` |
| `justify` | `left` ou `center` |

## Le lecteur

| Action | Tactile | Souris / clavier |
| --- | --- | --- |
| Slide suivante | toucher les deux tiers droits | clic, → |
| Slide précédente | toucher le tiers gauche | clic, ← |
| Pause | appui long, ou bouton pause | bouton pause, Espace |
| Story suivante / précédente | glisser à gauche / à droite | — |
| Fermer | glisser vers le bas, bouton retour | ×, Échap |

* Les stories vues dans ce navigateur prennent un anneau gris. Une story redevient colorée quand vous la mettez à jour.
* **Partager** ouvre le menu de partage du téléphone, ou copie un lien qui ouvre directement la story.
* Les vidéos démarrent sans le son. Le bouton son est mémorisé pendant la visite.
* Si *réduire les animations* est activé dans les réglages du système, chaque story attend que le visiteur appuie sur lecture.

## Bon à savoir

* Taille d’image idéale : 1080 × 1920 pixels (9:16).
* Format vidéo conseillé : MP4 (H.264), clips courts.
* La feuille de style et le script de la barre ne se chargent que sur les pages qui affichent des stories.
* Rien n’est envoyé à un service extérieur. La liste des stories vues reste dans le navigateur du visiteur.
* Supprimer le plugin conserve les stories et les groupes dans la base de données.
