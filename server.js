import Fastify from "fastify";
import cors from "@fastify/cors";
import { MongoClient } from "mongodb";
import { GoogleGenerativeAI } from "@google/generative-ai";
import "dotenv/config";
import https from "https";

const app = Fastify();
await app.register(cors, { origin: "http://localhost:3000" });

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db("forge-demo");
console.log("MongoDB connected");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

function fetchImageAsBase64(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      const chunks = [];
      res.on("data", chunk => chunks.push(chunk));
      res.on("end", () => {
        const base64 = Buffer.concat(chunks).toString("base64");
        const mime = res.headers["content-type"] || "image/jpeg";
        resolve(`data:${mime};base64,${base64}`);
      });
      res.on("error", () => resolve(null));
    }).on("error", () => resolve(null));
  });
}

app.get("/items", async () => {
  return await db.collection("items").find().toArray();
});

app.post("/items/generate", async (req) => {
  const { type } = req.body || {};

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const result = await model.generateContent(`
    You are an RPG loremaster. Generate a ${type || "weapon"} item.
    Respond ONLY with JSON, no markdown:
    {"name": "item name", "type": "${type || "weapon"}", "rarity": "Common or Uncommon or Rare or Epic or Legendary", "description": "short description"}
  `);

  const text = result.response.text().trim().replace(/```json|```/g, "");
  const item = JSON.parse(text);

  const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(`dark gothic oil painting, ${item.name}, ${item.type}, fantasy RPG item, black background`)}?width=512&height=512&nologo=true`;
  item.imageUrl = await fetchImageAsBase64(pollinationsUrl);

  await db.collection("items").insertOne(item);
  return item;
});

app.listen({ port: 3001 }, () => {
  console.log("Backend pornit pe http://localhost:3001");
});