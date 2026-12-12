import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

const products = client.db("marketplace").collection("products")

const filter = { "categories.id": "accessories" };

// Repart d'une collection sans index secondaire pour observer la différence.
await products.dropIndexes();

const before = await products.find(filter).explain("executionStats");
console.log("Sans index :", before.queryPlanner.winningPlan.stage, {
  totalDocsExamined: before.executionStats.totalDocsExamined,
  nReturned: before.executionStats.nReturned,
});

// 1. Créer un index sur le champ utilisé par le filtre.
const indexName = await products.createIndex({
  "categories.id": 1,
});
console.log("Index créé :", indexName);

// 2. Relancer la recherche.
const result = await products.find(filter).toArray();
console.log(result);

// 3. Vérifier avec explain() que MongoDB utilise un index.
const after = await products.find(filter).explain("executionStats");
const winningPlan = after.queryPlanner.winningPlan;
console.log("Avec index :", winningPlan.stage, "→", winningPlan.inputStage?.stage, {
  indexName: winningPlan.inputStage?.indexName,
  totalKeysExamined: after.executionStats.totalKeysExamined,
  totalDocsExamined: after.executionStats.totalDocsExamined,
  nReturned: after.executionStats.nReturned,
});

await client.close()
