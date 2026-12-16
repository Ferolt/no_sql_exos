# TP NoSQL – exercices MongoDB et Valkey
Le lien du repo : https://github.com/Ferolt/no_sql_exos.git
Même structure que le support de cours : un dossier par exercice, chacun autonome
(son `compose.yml`, son `package.json` et, pour MongoDB, son jeu de données dans `database/mongo`).

```
mongo/
├─ documents/exo1   rechercher dans un document
├─ documents/exo2   attention aux tableaux ($elemMatch)
├─ documents/exo3   modifier un document imbriqué
├─ indexes/exo1     créer et utiliser un index (+ explain)
├─ aggregations/exo1  filtrer et projeter
├─ aggregations/exo2  chiffre d'affaires par catégorie
├─ aggregations/exo3  top produits vendus
└─ cluster          Replica Set à 3 nœuds + Change Stream
valkey/
├─ exo1             choisir une structure
├─ exo2             notification simple (Pub/Sub)
└─ exo3             écrire et lire un Stream
```

## Lancer un exercice

Depuis le dossier de l'exercice :

```bash
cd mongo/documents/exo1
docker compose up
```

Le service `app` lance `npm run dev` (ou `dev:mongo`) en mode `--watch` : modifier le fichier
dans `src/` relance le script. Pour repartir d'une base propre : `docker compose down -v`.

## Résultats obtenus

| Exercice | Résultat |
|---|---|
| documents/exo1 | Clavier mécanique (50), Souris verticale (30), Dock USB-C (20) |
| documents/exo2 | sans `$elemMatch` : Laptop Pro 14 remonte à tort ; avec : Laptop Air 13, Laptop Essential |
| documents/exo3 | `$set: { stock: { quantity: 8 } }` écrase `reserved` et `warehouse` ; `$set: { "stock.quantity": 8 }` les conserve |
| indexes/exo1 | `COLLSCAN` (5 documents lus) → `FETCH → IXSCAN` sur `categories.id_1` (3 lus) |
| aggregations/exo1 | 4 commandes `paid` depuis le 2026-09-01, avec `commandId`, `customerId`, `linesCount` |
| aggregations/exo2 | computers 5996, accessories 1209, ergonomics 236 |
| aggregations/exo3 | product-2 : 8, product-3 : 7, product-1 : 4 |
| cluster | 1 PRIMARY, 2 SECONDARY ; événements insert / update / delete reçus |
| valkey/exo1 | String (vues), Hash (session), List + LTRIM (20 derniers), Set (connectés), Sorted Set (classement), String JSON + TTL (cache) |
| valkey/exo2 | `notifications` puis `hello` |
| valkey/exo3 | les deux événements `product.updated` relus depuis `0-0` |
