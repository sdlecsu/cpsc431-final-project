const mongoose = require("mongoose");
const config = require("./config");
const { Product } = require("./models");

const SAMPLE_PRODUCTS = [
  { name: "Wireless Headphones", description: "Noise-cancelling over-ear headphones.", price: 129.99, category: "Electronics", imageAlt: "Wireless over-ear headphones" },
  { name: "Stainless Water Bottle", description: "Insulated 32oz bottle.", price: 34.5, category: "Home", imageAlt: "Stainless steel water bottle" },
  { name: "Running Shoes", description: "Lightweight trainers, size varies.", price: 89.0, category: "Apparel", imageAlt: "Pair of running shoes" },
  { name: "Desk Lamp", description: "LED adjustable arm.", price: 45.99, category: "Home", imageAlt: "LED desk lamp" },
  { name: "Programming Textbook", description: "Intro to web development.", price: 72.0, category: "Books", imageAlt: "Programming textbook cover" },
  { name: "USB-C Hub", description: "7-in-1 ports.", price: 49.99, category: "Electronics", imageAlt: "USB-C hub with multiple ports" },
  { name: "Yoga Mat", description: "Non-slip, 6mm thick.", price: 28.0, category: "Fitness", imageAlt: "Rolled yoga mat" },
  { name: "Coffee Maker", description: "Single-serve brewer.", price: 99.99, category: "Home", imageAlt: "Compact coffee maker" },
];

function logServerSelectionDetail(err) {
  const topology = err.reason ?? err.cause;
  const servers = topology?.servers;
  if (!servers || typeof servers.forEach !== "function") {
    console.error("MongoDB: no topology server map on error (unexpected). err.name=", err.name);
    return;
  }
  console.error("MongoDB per-host detail (this is the useful part):");
  servers.forEach((desc, address) => {
    const errMsg = desc.error?.message || String(desc.error || "");
    const type = desc.type ?? "?";
    const detail = errMsg || `(server type=${type}, no error message — often auth/TLS/timeout)`;
    console.error(`  ${address} → ${detail}`);
  });
}

async function connectDatabase() {
  try {
    await mongoose.connect(config.mongoUri, {
      dbName: config.mongoDbName,
      serverSelectionTimeoutMS: 15000,
    });
  } catch (err) {
    logServerSelectionDetail(err);
    throw err;
  }
}

async function seedProductsIfEmpty() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(SAMPLE_PRODUCTS);
    console.log("Seeded sample products.");
  }
}

module.exports = { connectDatabase, seedProductsIfEmpty };
