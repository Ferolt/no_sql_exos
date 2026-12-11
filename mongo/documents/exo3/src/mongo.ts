import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

const products = client.db("marketplace").collection("products")

// Exercice 3 : passer uniquement stock.quantity à 8 sur "Laptop Pro 14".
const filter = { name: "Laptop Pro 14" };
const original = { quantity: 12, reserved: 3, warehouse: "PAR" };

// Requête proposée : $set sur l'objet stock remplace l'objet entier.
await products.updateOne(filter, {
  $set: {
    stock: {
      quantity: 8,
    },
  },
});

const replaced = await products.findOne(filter, { projection: { _id: 0, name: 1, stock: 1 } });

// → { name: "Laptop Pro 14", stock: { quantity: 8 } } : reserved et warehouse ont disparu.
console.log("Requête proposée :", replaced);

// Correction : la notation par point ne modifie que le champ ciblé.
await products.updateOne(filter, { $set: { stock: original } });
await products.updateOne(filter, {
  $set: {
    "stock.quantity": 8,
  },
});

const result = await products.findOne(filter, { projection: { _id: 0, name: 1, stock: 1 } });

// → { quantity: 8, reserved: 3, warehouse: "PAR" }
console.log("Requête corrigée :", result);

// Remet le document dans son état initial pour pouvoir relancer l'exercice.
await products.updateOne(filter, { $set: { stock: original } });

await client.close()
