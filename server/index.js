const path = require("path");
const express = require("express");
const config = require("./config");
const { connectDatabase, seedProductsIfEmpty } = require("./db");
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const wishlistRoutes = require("./routes/wishlist");

async function main() {
  await connectDatabase();
  await seedProductsIfEmpty();

  const app = express();
  app.use(express.json());

  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/wishlist", wishlistRoutes);

  app.use("/api", (req, res) => {
    res.status(404).json({ error: "Not found." });
  });

  const publicDir = path.join(__dirname, "..", "public");
  app.use(express.static(publicDir));

  app.get("*", (req, res) => {
    return res.sendFile(path.join(publicDir, "index.html"));
  });

  app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    return res.status(500).json({ error: "Internal server error." });
  });

  app.listen(config.port, () => {
    console.log(`Wishlist app listening on http://localhost:${config.port}`);
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
