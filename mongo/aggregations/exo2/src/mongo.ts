import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

const commands = client.db("marketplace").collection("commands")

// Exercice 2 : chiffre d'affaires par catégorie pour les commandes paid.
const result = await commands.aggregate<{ _id: string; revenue: number }>([
  // On filtre avant $unwind : moins de documents à éclater.
  { $match: { status: "paid" } },
  { $unwind: "$lines" },
  {
    $group: {
      _id: "$lines.categoryId",
      revenue: {
        $sum: { $multiply: ["$lines.quantity", "$lines.unitPrice"] },
      },
    },
  },
  { $sort: { revenue: -1 } },
]).toArray();

console.log(result);

await client.close()
