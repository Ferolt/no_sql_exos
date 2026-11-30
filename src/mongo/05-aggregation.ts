// Pipelines d'agrégation : exemples du cours puis exercices 1 à 3.
// Lancement : docker compose run --rm app npm run mongo:aggregation
import { connectMongo } from "../lib/mongo.ts";
import { section } from "../lib/wait.ts";

const { client, commands } = await connectMongo();

try {
  section("$facet : commandes payées par pays + total");
  const facets = await commands
    .aggregate([
      { $match: { status: "paid" } },
      {
        $facet: {
          byCountry: [{ $group: { _id: "$customer.country", count: { $sum: 1 } } }, { $sort: { _id: 1 } }],
          totalCommands: [{ $count: "value" }],
        },
      },
    ])
    .toArray();
  console.dir(facets, { depth: null });

  section("Exercice 1 : commandes paid créées depuis le 2026-09-01");
  const exercise1 = await commands
    .aggregate<{ commandId: string; customerId: string; linesCount: number }>([
      {
        $match: {
          status: "paid",
          createdAt: { $gte: new Date("2026-09-01") },
        },
      },
      {
        $project: {
          _id: 0,
          commandId: "$_id",
          customerId: "$customer.id",
          linesCount: { $size: "$lines" },
        },
      },
    ])
    .toArray();
  console.log(exercise1);

  section("Exercice 2 : chiffre d'affaires par catégorie (commandes paid)");
  const exercise2 = await commands
    .aggregate<{ _id: string; revenue: number }>([
      // On filtre avant $unwind : moins de documents à éclater.
      { $match: { status: "paid" } },
      { $unwind: "$lines" },
      {
        $project: {
          categoryId: "$lines.categoryId",
          lineTotal: {
            $multiply: ["$lines.quantity", "$lines.unitPrice"],
          },
        },
      },
      {
        $group: {
          _id: "$categoryId",
          revenue: { $sum: "$lineTotal" },
        },
      },
      { $sort: { revenue: -1 } },
    ])
    .toArray();
  console.log(exercise2);

} finally {
  await client.close();
}
