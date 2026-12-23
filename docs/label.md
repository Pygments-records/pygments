# Page Label (`/label`)

## Où vit le contenu

| Contenu | Source | Comment le modifier |
| --- | --- | --- |
| Singles PYGS00x : titre, artistes, date, lien d'écoute | Notion « Single Series » | Remplir la ligne dans Notion. Make (« WEBSITE RELEASE ») recopie dans Sanity tous les jours à 7 h. |
| Pochettes | Sanity (Studio → Release (Label)) | Uploader l'image dans le Studio. Make n'y touche pas. |
| Compilations Various Artists | Sanity | Créer un document « Release » de type *Various Artists* dans le Studio. |
| Lien shop / Bandcamp, petite note (ex. release party) | Sanity | Champs *Shop link* et *Short note* dans le Studio. |
| Manifeste, texte et lien du bloc démos | Sanity → « Label Page » | Studio. Si c'est vide, le site affiche les textes par défaut (`webapp/public/locales/en/label.json`). |

Le site relit Sanity au moins toutes les 10 minutes (ISR). Si le webhook Sanity → `/api/revalidate` est branché sur les types `release` et `label_page`, c'est instantané.

## Règles d'affichage

- **Sortie mise en avant** : le dernier single déjà sorti (date ≤ aujourd'hui, heure de Paris) **qui a une pochette**. Cliquer sur un single ou un artiste l'affiche à sa place.
- **Sans pochette** : un visuel « vagues » avec le numéro de catalogue remplace l'image.
- **Équipe** : champ *Label team* de « Label Page » dans le Studio. S'il est vide, tout le staff s'affiche.
- **Avant la date de sortie** : la sortie porte le badge « Soon », sans lecteur ni lien d'écoute.
- **Lecteur** : seuls les liens `soundcloud.com` deviennent un lecteur, y compris les liens privés (`/s-xxxx`), mais alors sans bouton « Listen », ni téléchargement, ni partage. Mieux vaut remplacer le lien promo par le lien public une fois le morceau sorti : le lien privé reste lisible dans le code de la page. Un lien mort ou autre (par exemple un dossier Drive collé dans Notion) n'affiche ni lecteur ni bouton.

## Scénario Make « WEBSITE RELEASE » (id 9111173)

Le flux : Notion *Single Series* (toutes les lignes) → itérateur sur *Artiste(s)* → Notion *People* (Alias) → agrégation des noms → `POST` Sanity `data/mutate`, document `release-pygs00N`.

Les mutations Sanity :

- `createIfNotExists` puis `patch.set` sur `catalogNumber`, `kind`, `title`, `artists`, `releaseDate` et `listenUrl`. La pochette, le lien shop et la note ne sont jamais écrasés.
- `listenUrl` n'est écrit qu'une fois la date de sortie passée. Avant, il est vide. **La dataset Sanity est en lecture publique**, et les liens promo SoundCloud privés (`/s-xxxx`) ne doivent pas fuiter avant la sortie.

Le filtre en entrée : il faut un numéro, un titre et une date de sortie. Les lignes incomplètes (par exemple PYGS009) sont ignorées.

En cas d'erreur, un message part dans Slack #automatisation, comme pour « WEBSITE EVENT ».

Le blueprint n'est pas versionné ici : le dépôt est public et l'export contient des identifiants internes. Il s'exporte depuis Make (menu « … » → Export Blueprint).

### Tester

1. Importer le contenu de départ, une seule fois : les pochettes, les VA et les textes de la page Label.
   ```bash
   cd studio && npx sanity dataset import seed/label.ndjson --dataset production --missing
   ```
   `--missing` n'écrase pas les documents qui existent déjà. Les pochettes sont téléchargées depuis les liens Drive publics.
2. Dans Make, ouvrir « WEBSITE RELEASE » puis cliquer **Run once**. Vérifier dans le Studio que PYGS001 → 008 sont à jour.
3. Lancer le site en local sur les données de production, puis ouvrir http://localhost:3000/label. Sans la variable, `.env.local` peut pointer vers une autre base (`develop`) où la page est vide.
   ```bash
   cd webapp && NEXT_PUBLIC_SANITY_DATASET=production yarn dev
   ```
4. Si tout est bon, activer le scénario (planifié tous les jours à 7 h).

## Pas encore automatisé

- **Pochettes depuis le Drive (ARTWORK)** : la base Notion n'a pas de colonne pour la pochette. Il faudrait ajouter une colonne « Cover (lien Drive) » pour que Make la télécharge et l'envoie, comme le visuel de « WEBSITE EVENT ».
- **Compilations VA** : elles ne sont pas dans « Single Series ». Elles restent à la main dans le Studio.
- **Tracklist SoundCloud** : il faut l'accès à l'API SoundCloud. Le lecteur embarqué suffit en attendant.
