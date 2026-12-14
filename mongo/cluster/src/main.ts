import { MongoClient, type ChangeStreamDocument, type Document } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

// Vérifier le cluster : un PRIMARY et deux SECONDARY.
const status = await client.db("admin").command({ replSetGetStatus: 1 });
for (const member of status.members) {
  console.log(`${member.name} : ${member.stateStr}`);
}

const products = client
  .db("marketplace")
  .collection("products");

// Écouter uniquement les insert / update / delete,
// et récupérer le document complet lors d'un update.
const stream = products.watch(
  [{ $match: { operationType: { $in: ["insert", "update", "delete"] } } }],
  { fullDocument: "updateLookup" },
);

const expectedEvents = 3;
let received = 0;

const done = new Promise<void>((resolve) => {
  stream.on("change", (event: ChangeStreamDocument<Document>) => {
    switch (event.operationType) {
      case "insert":
        console.log("insert →", event.fullDocument);
        break;
      case "update":
        // Lire les champs modifiés.
        console.log("update →", event.documentKey, event.updateDescription.updatedFields);
        // Document complet, relu au moment où l'événement est lu.
        console.log("fullDocument →", event.fullDocument);
        break;
      case "delete":
        console.log("delete →", event.documentKey);
        // Exemple : c'est ici qu'on invaliderait la clé de cache du produit.
        console.log(`invalider le cache product:${event.documentKey._id}`);
        break;
    }

    received += 1;
    if (received === expectedEvents) resolve();
  });
});

// Le stream doit être ouvert avant de produire les événements.
await new Promise((resolve) => setTimeout(resolve, 500));

// Produire des événements.
const { insertedId } = await products.insertOne({ name: "Écran 27 pouces", price: 299 });
await products.updateOne({ _id: insertedId }, { $set: { price: 279 } });
await products.deleteOne({ _id: insertedId });

await done;
await stream.close();
await client.close();
