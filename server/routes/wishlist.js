const express = require("express");
const mongoose = require("mongoose");
const { WishlistItem, Product } = require("../models");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

/** List current user's wishlist with derived totals (course: derived data). */
router.get("/", async (req, res) => {
  try {
    const items = await WishlistItem.find({ userId: req.userId })
      .populate("productId")
      .sort({ priority: -1, updatedAt: -1 })
      .lean();

    const lines = items
      .filter((row) => row.productId)
      .map((row) => ({
        id: row._id.toString(),
        note: row.note,
        priority: row.priority,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        product: {
          id: row.productId._id.toString(),
          name: row.productId.name,
          description: row.productId.description,
          price: row.productId.price,
          category: row.productId.category,
          imageAlt: row.productId.imageAlt,
        },
      }));

    const itemCount = lines.length;
    const subtotal = Math.round(lines.reduce((sum, line) => sum + line.product.price, 0) * 100) / 100;

    return res.status(200).json({ items: lines, derived: { itemCount, subtotal } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error loading wishlist." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { productId, note, priority } = req.body || {};
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: "productId must be a valid id." });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }

    const noteStr = typeof note === "string" ? note : "";
    if (noteStr.length > 500) {
      return res.status(400).json({ error: "Note must be at most 500 characters." });
    }

    const prio = parsePriority(priority);
    if (prio === null) {
      return res.status(400).json({ error: "priority must be an integer from 1 to 5." });
    }

    try {
      const created = await WishlistItem.create({
        userId: req.userId,
        productId,
        note: noteStr,
        priority: prio,
      });
      const populated = await WishlistItem.findById(created._id).populate("productId").lean();
      return res.status(201).json({
        item: formatItem(populated),
      });
    } catch (e) {
      if (e && e.code === 11000) {
        return res.status(409).json({ error: "This product is already on your wishlist." });
      }
      throw e;
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error adding wishlist item." });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid wishlist item id." });
    }

    const updates = {};
    if ("note" in (req.body || {})) {
      if (typeof req.body.note !== "string") {
        return res.status(400).json({ error: "note must be a string." });
      }
      if (req.body.note.length > 500) {
        return res.status(400).json({ error: "Note must be at most 500 characters." });
      }
      updates.note = req.body.note;
    }
    if ("priority" in (req.body || {})) {
      const prio = parsePriority(req.body.priority);
      if (prio === null) {
        return res.status(400).json({ error: "priority must be an integer from 1 to 5." });
      }
      updates.priority = prio;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "No valid fields to update (note, priority)." });
    }

    const updated = await WishlistItem.findOneAndUpdate({ _id: id, userId: req.userId }, updates, {
      new: true,
    })
      .populate("productId")
      .lean();

    if (!updated) {
      return res.status(404).json({ error: "Wishlist item not found." });
    }

    return res.status(200).json({ item: formatItem(updated) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error updating wishlist item." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid wishlist item id." });
    }

    const result = await WishlistItem.deleteOne({ _id: id, userId: req.userId });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Wishlist item not found." });
    }

    return res.status(204).send();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error deleting wishlist item." });
  }
});

function parsePriority(value) {
  if (value === undefined || value === null || value === "") return 3;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1 || n > 5) return null;
  return n;
}

function formatItem(row) {
  if (!row || !row.productId) return null;
  return {
    id: row._id.toString(),
    note: row.note,
    priority: row.priority,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    product: {
      id: row.productId._id.toString(),
      name: row.productId.name,
      description: row.productId.description,
      price: row.productId.price,
      category: row.productId.category,
      imageAlt: row.productId.imageAlt,
    },
  };
}

module.exports = router;
