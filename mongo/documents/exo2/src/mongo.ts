import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

const products = client.db("marketplace").collection("products")

// Exercice 2 : les produits possédant une variante coûtant moins de 1600
// ET ayant du stock disponible.

// Piège : sans $elemMatch, chaque condition peut être remplie par une variante différente.
// "Laptop Pro 14" remonte à tort : la variante noire coûte 1499 mais n'a pas de stock,
// la variante argent a du stock mais coûte 1899.
const naive = await products.find({
  "variants.price": { $lt: 1600 },
  "variants.stock": { $gt: 0 },
}).toArray();

console.log("Sans $elemMatch :", naive.map((product) => product.name));

// $elemMatch impose que les deux conditions portent sur la même variante.
const result = await products.find({
  variants: {
    $elemMatch: {
      price: { $lt: 1600 },
      stock: { $gt: 0 },
    },
  },
}).toArray();

console.log("Avec $elemMatch :", result.map((product) => product.name));

await client.close()
