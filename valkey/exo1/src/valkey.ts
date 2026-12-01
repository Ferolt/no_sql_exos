import { GlideClient, TimeUnit } from "@valkey/valkey-glide";

const valkey = await GlideClient.createClient({
  addresses: [{
    host: process.env.VALKEY_HOST!,
    port: 6379,
  }],
});

// Exercice : choisir une structure Valkey pour chaque besoin.

// 1. Stocker le nombre de vues d'un produit → String + INCR (compteur atomique).
await valkey.del(["views:product:1"]);
await valkey.incr("views:product:1");
await valkey.incr("views:product:1");
console.log("1. String     views:product:1 =", await valkey.get("views:product:1"));

// 2. Stocker les champs d'une session utilisateur → Hash (+ TTL : une session est temporaire).
await valkey.hset("session:user:1", { userId: "user:1", cartId: "cart:42", locale: "fr-FR" });
await valkey.expire("session:user:1", 1800);
console.log("2. Hash       session:user:1 =", await valkey.hgetall("session:user:1"));

// 3. Stocker les 20 derniers produits consultés → List : LPUSH puis LTRIM pour plafonner à 20.
await valkey.del(["recent:products:user:1"]);
for (let i = 1; i <= 25; i++) {
  await valkey.lpush("recent:products:user:1", [`product:${i}`]);
  await valkey.ltrim("recent:products:user:1", 0, 19);
}
const recent = await valkey.lrange("recent:products:user:1", 0, -1);
console.log(`3. List       recent:products:user:1 = ${recent.length} éléments`, recent.slice(0, 3));

// 4. Savoir si un utilisateur est connecté → Set + SISMEMBER.
await valkey.sadd("online:users", ["user:1"]);
console.log("4. Set        user:1 connecté ?", await valkey.sismember("online:users", "user:1"));

// 5. Classer les produits les plus consultés → Sorted Set + ZINCRBY.
await valkey.del(["ranking:products:views"]);
await valkey.zincrby("ranking:products:views", 5, "product:1");
await valkey.zincrby("ranking:products:views", 9, "product:2");
await valkey.zincrby("ranking:products:views", 2, "product:3");
console.log(
  "5. Sorted Set top consultés =",
  await valkey.zrange("ranking:products:views", { start: 0, end: 9 }, { reverse: true }),
);

// 6. Mettre en cache une fiche produit complète → String JSON avec TTL (lue en un seul GET).
await valkey.set(
  "cache:product:1",
  JSON.stringify({ id: "product:1", name: "Laptop Pro 14", price: 1499 }),
  { expiry: { type: TimeUnit.Seconds, count: 60 } },
);
console.log("6. String     cache:product:1 =", await valkey.get("cache:product:1"));

valkey.close();
