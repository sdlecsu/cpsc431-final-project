const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  passwordHash: { type: String, required: true },
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  price: { type: Number, required: true, min: 0 },
  category: { type: String, required: true, trim: true },
  imageAlt: { type: String, default: "Product image placeholder" },
});

const wishlistItemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    note: { type: String, default: "", maxlength: 500 },
    priority: { type: Number, default: 3, min: 1, max: 5 },
  },
  { timestamps: true }
);

wishlistItemSchema.index({ userId: 1, productId: 1 }, { unique: true });

const User = mongoose.model("User", userSchema);
const Product = mongoose.model("Product", productSchema);
const WishlistItem = mongoose.model("WishlistItem", wishlistItemSchema);

module.exports = { User, Product, WishlistItem };
