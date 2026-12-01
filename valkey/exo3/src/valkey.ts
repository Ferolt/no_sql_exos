import { GlideClient } from "@valkey/valkey-glide";

const valkey = await GlideClient.createClient({
  addresses: [{
    host: process.env.VALKEY_HOST!,
    port: 6379,
  }],
});

// Exercice : écrire et lire un Stream.

// Repart d'un stream vide pour obtenir exactement les deux événements attendus.
await valkey.del(["stream:events"]);

// 1-2. Ajouter deux événements contenant type et productId.
await valkey.xadd("stream:events", [
  ["type", "product.updated"],
  ["productId", "product:1"],
]);
await valkey.xadd("stream:events", [
  ["type", "product.updated"],
  ["productId", "product:2"],
]);

// 3. Lire le stream depuis 0-0.
const result = await valkey.xread({
  "stream:events": "0-0",
});

// 4. Afficher le résultat brut.
console.dir(result, { depth: null });

valkey.close();
