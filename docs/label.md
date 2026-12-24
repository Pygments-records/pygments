# Page Label (`/label`)

## Où vit le contenu

| Contenu | Source | Comment le modifier |
| --- | --- | --- |
| Sorties (singles, EP, VA) : titre, artistes, date, liens, crédits | Notion « Sorties » | Remplir la ligne dans Notion. Make (« WEBSITE RELEASE ») recopie dans Sanity tous les jours à 7 h. |
| Type et référence | Notion, colonnes *Type*, *Number* et *Référence* | *Type* est obligatoire. Single series : remplir *Number* (6 → PYGS006). VA et EP : écrire la *Référence* complète (ex. PYGVA003). |
| Artistes | Notion, colonne *Artiste(s)*, reliée à la base People | Obligatoire. Si l'artiste n'est pas dans People, créer sa fiche (*Alias* = le nom affiché sur le site, *Role* = Artist), puis la relier. L'ordre des artistes est celui de la colonne. |
| Pochettes | Notion « Sorties », colonne *Cover (lien Drive)* | Coller le lien de partage du fichier jpg (accès « tous les utilisateurs disposant du lien »). Make l'envoie dans Sanity si la sortie n'a pas encore de pochette. Pour la remplacer ensuite : Studio. |
| Lien d'écoute (pochettes et bouton « Listen ») | Notion, colonne *Lien bfan* | Coller le lien bfan.link de la sortie. |
| Crédits (facultatifs) | Notion, colonnes *Mastering* et *Artwork* | Texte libre, affiché sous la sortie mise en avant. |
| Lien shop / Bandcamp, petite note (ex. release party) | Sanity | Champs *Shop link* et *Short note* dans le Studio. |
| Manifeste, texte et lien du bloc démos | Sanity → « Label Page » | Studio. Si c'est vide, le site affiche les textes par défaut (`webapp/public/locales/en/label.json`). |

Le site relit Sanity au moins toutes les 10 minutes (ISR). Si le webhook Sanity → `/api/revalidate` est branché sur les types `release` et `label_page`, c'est instantané.

## Règles d'affichage

- **Sortie mise en avant** : le dernier single ou EP déjà sorti (date ≤ aujourd'hui, heure de Paris) **qui a une pochette**. Cliquer sur un artiste affiche sa sortie à la place.
- **Écoute en 1 clic** : une pochette ouvre le lien bfan, sinon le lien SoundCloud public. Sans aucun lien, elle affiche la sortie en haut de page.
- **EP** : ils ont leur propre section, qui apparaît avec le premier EP sorti.
- **Sans pochette** : un visuel « vagues » avec le numéro de catalogue remplace l'image.
- **Avant la date de sortie** : la sortie n'apparaît pas du tout. Le jour J, elle attend que Make ait écrit son titre (7 h).
- **Lecteur** : seuls les liens `soundcloud.com` deviennent un lecteur, y compris les liens privés (`/s-xxxx`), mais alors sans bouton « Listen », ni téléchargement, ni partage. Mieux vaut remplacer le lien promo par le lien public une fois le morceau sorti : le lien privé reste lisible dans le code de la page. Un lien mort ou autre (par exemple un dossier Drive collé dans Notion) n'affiche ni lecteur ni bouton.

## Scénario Make « WEBSITE RELEASE » (id 9111173)

Le flux : Notion *Sorties* (toutes les lignes) → itérateur sur *Artiste(s)* → Notion *People* (Alias) → agrégation des noms → `POST` Sanity `data/mutate`, document `release-<référence>` (ex. `release-pygs006`) → si la pochette manque : téléchargement depuis le Drive → envoi de l'image à Sanity → ajout à la sortie.

Les mutations Sanity :

- `createIfNotExists` puis `patch.set` sur `catalogNumber`, `kind`, `title`, `artists`, `releaseDate`, `smartUrl`, `mastering`, `artwork` et `listenUrl`. Le lien shop, la note et une pochette déjà présente ne sont jamais écrasés.
- Avant le jour de la sortie, seuls la référence, le type et la date sont écrits : ni titre, ni artiste, ni lien, ni crédits, ni pochette. Pour comparer les dates dans Make, passer par `parseNumber(formatDate(…; "YYYYMMDD"))` : `start <= now` est toujours faux. **La dataset Sanity est en lecture publique**, et les liens promo SoundCloud privés (`/s-xxxx`) ne doivent pas fuiter. Make ne copie donc que les liens SoundCloud publics : un lien privé, ou un lien qui n'est pas SoundCloud, laisse `listenUrl` vide, même après la sortie.

Le filtre en entrée : il faut un type, un titre, une date de sortie, au moins un artiste relié, et un numéro (Single series) ou une référence (VA, EP). Les lignes incomplètes (par exemple PYGS009) sont ignorées.

Pour économiser les opérations Make, seules les sorties **modifiées dans Notion** ou **parues** depuis 7 jours au plus sont traitées (condition dans le même filtre). La liste complète reste lue chaque jour (1 opération), donc les alertes couvrent toutes les fiches. Conséquences :

- Un nom corrigé dans *People* ne se répercute pas sur les anciennes sorties : modifier une case de la sortie dans « Sorties » pour la relancer.
- Si le scénario est resté arrêté plus de 7 jours, modifier de même les sorties concernées.

Les alertes partent dans Slack **#com-label** :

- **Erreur technique** (Notion illisible, Sanity ou Drive qui refuse) : un message par erreur, avec l'étape et la conséquence.
- **Fiches à compléter** : un seul message qui liste ce qui manque.
  - De 7 jours avant à 7 jours après la sortie, tous les jours : type, numéro ou référence, titre, artiste ou pochette manquants. À partir du jour de la sortie : lien bfan manquant.
  - Le lundi seulement : fiches sans date, et sorties plus anciennes sans lien bfan ou sans artiste.

Le blueprint n'est pas versionné ici : le dépôt est public et l'export contient des identifiants internes. Il s'exporte depuis Make (menu « … » → Export Blueprint).

### Tester

1. Importer le contenu de départ, une seule fois : les pochettes, les VA et les textes de la page Label.
   ```bash
   cd studio && npx sanity dataset import seed/label.ndjson --dataset production --missing
   ```
   `--missing` n'écrase pas les documents qui existent déjà. Les pochettes sont téléchargées depuis les liens Drive publics.
2. Dans Make, ouvrir « WEBSITE RELEASE » puis cliquer **Run once**. Vérifier dans le Studio que les sorties sont à jour.
3. Lancer le site en local sur les données de production, puis ouvrir http://localhost:3000/label. Sans la variable, `.env.local` peut pointer vers une autre base (`develop`) où la page est vide.
   ```bash
   cd webapp && NEXT_PUBLIC_SANITY_DATASET=production yarn dev
   ```
4. Si tout est bon, activer le scénario (planifié tous les jours à 7 h).

## Pas encore automatisé

- **Tracklist SoundCloud** : il faut l'accès à l'API SoundCloud. Le lecteur embarqué suffit en attendant.
