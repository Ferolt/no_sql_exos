import { GlideClient, type PubSubMsg } from "@valkey/valkey-glide";

// Exercice : notification simple.

let onMessage: () => void = () => {};

// 1. Créer un subscriber.
const subscriber = await GlideClient.createClient({
  addresses: [{
    host: process.env.VALKEY_HOST!,
    port: 6379,
  }],
  pubsubSubscriptions: {
    channelsAndPatterns: {},
    // 3. Afficher chaque message reçu.
    callback: (message: PubSubMsg) => {
      console.log(message.channel.toString());
      console.log(message.message.toString());
      onMessage();
    },
    context: null,
  },
});

// 2. S'abonner au canal notifications (5000 ms d'attente maximum).
await subscriber.subscribe(new Set(["notifications"]), 5000);

// 4. Créer un publisher.
const publisher = await GlideClient.createClient({
  addresses: [{
    host: process.env.VALKEY_HOST!,
    port: 6379,
  }],
});

const received = new Promise<void>((resolve) => {
  onMessage = resolve;
});

// 5. Publier le message hello.
await publisher.publish("hello", "notifications");

await received;

subscriber.close();
publisher.close();
