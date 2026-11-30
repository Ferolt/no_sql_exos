// Exercices 1 à 3 : rechercher et modifier dans des documents imbriqués.
// Lancement : docker compose run --rm app npm run mongo:exercices
import { connectMongo } from "../lib/mongo.ts";
import { section } from "../lib/wait.ts";

const { client, products } = await connectMongo();

const names = (docs: { _id: string; name: string }[]) => docs.map((doc) => `${doc._id} (${doc.name})`);

try {
  section("Exercice 1 : accessoires avec au moins 20 unités en stock");
  const exercise1 = await products
    .find({
      "categories.id": "accessories",
      "stock.quantity": { $gte: 20 },
    })
    .toArray();
  console.log(names(exercise1));

} finally {
  await client.close();
}
