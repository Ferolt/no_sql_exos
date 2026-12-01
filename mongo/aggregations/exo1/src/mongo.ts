import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

const commands = client.db("marketplace").collection("commands")

// Exercice 1 : commandes paid créées depuis le 2026-09-01,
// réduites à { commandId, customerId, linesCount }.
const result = await commands.aggregate<{
  commandId: string;
  customerId: string;
  linesCount: number;
}>([
  {
    $match: {
      status: "paid",
      createdAt: { $gte: new Date("2026-09-01") },
    },
  },
  {
    $project: {
      _id: 0,
      commandId: { $toString: "$_id" },
      customerId: "$customer.id",
      linesCount: { $size: "$lines" },
    },
  },
]).toArray();

console.log(result);

await client.close()
