const express = require("express");
const { Product } = require("../models");

const router = express.Router();

/**
 * Public catalog: sortable and filterable (course requirements).
 * Query: sort=name|price, order=asc|desc, category=string, minPrice, maxPrice
 */
router.get("/", async (req, res) => {
  try {
    const sortField = req.query.sort === "price" ? "price" : "name";
    const order = req.query.order === "desc" ? -1 : 1;
    const sort = { [sortField]: order, _id: 1 };

    const filter = {};
    if (typeof req.query.category === "string" && req.query.category.trim()) {
      filter.category = new RegExp(`^${escapeRegex(req.query.category.trim())}$`, "i");
    }

    const minPrice = parseOptionalNumber(req.query.minPrice);
    const maxPrice = parseOptionalNumber(req.query.maxPrice);
    if (minPrice !== null && (minPrice < 0 || Number.isNaN(minPrice))) {
      return res.status(400).json({ error: "minPrice must be a non-negative number." });
    }
    if (maxPrice !== null && (maxPrice < 0 || Number.isNaN(maxPrice))) {
      return res.status(400).json({ error: "maxPrice must be a non-negative number." });
    }
    if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
      return res.status(400).json({ error: "minPrice cannot be greater than maxPrice." });
    }
    if (minPrice !== null) filter.price = { ...filter.price, $gte: minPrice };
    if (maxPrice !== null) filter.price = { ...filter.price, $lte: maxPrice };

    const products = await Product.find(filter).sort(sort).lean();
    return res.status(200).json({ products });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error loading products." });
  }
});

router.get("/categories", async (req, res) => {
  try {
    const categories = await Product.distinct("category");
    categories.sort((a, b) => a.localeCompare(b));
    return res.status(200).json({ categories });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error loading categories." });
  }
});

function parseOptionalNumber(value) {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = router;
