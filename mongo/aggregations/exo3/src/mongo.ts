import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

const commands = client.db("marketplace").collection("commands")

// Exercice 3 : les 5 produits les plus vendus dans les commandes paid.
const result = await commands.aggregate<{ _id: string; totalQuantity: number }>([
  { $match: { status: "paid" } },
  // Éclater les lignes de commande.
  { $unwind: "$lines" },
  // Regrouper par produit.
  {
    $group: {
      _id: "$lines.productId",
      totalQuantity: { $sum: "$lines.quantity" },
    },
  },
  // Trier du plus vendu au moins vendu (_id pour départager les égalités).
  { $sort: { totalQuantity: -1, _id: 1 } },
  // Limiter à 5 résultats.
  { $limit: 5 },
]).toArray();

console.log(result);

await client.close()
