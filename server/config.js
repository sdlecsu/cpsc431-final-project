require("dotenv").config();

const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
  mongoDbName: process.env.MONGODB_DB_NAME || "wishlist_catalog_dev",
  jwtSecret: process.env.JWT_SECRET || "dev-only-change-in-production",
};

if (config.jwtSecret === "dev-only-change-in-production" && process.env.NODE_ENV === "production") {
  console.warn("Warning: JWT_SECRET is using the default dev value.");
}

module.exports = config;
