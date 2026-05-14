const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const config = require("../config");

const router = express.Router();
const SALT_ROUNDS = 10;

function validateUsername(username) {
  if (typeof username !== "string") return "Username must be a string.";
  const u = username.trim();
  if (u.length < 3 || u.length > 32) return "Username must be between 3 and 32 characters.";
  if (!/^[a-zA-Z0-9_]+$/.test(u)) return "Username may only contain letters, numbers, and underscores.";
  return null;
}

function validatePassword(password) {
  if (typeof password !== "string") return "Password must be a string.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > 128) return "Password must be at most 128 characters.";
  return null;
}

router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body || {};
    const uErr = validateUsername(username);
    const pErr = validatePassword(password);
    if (uErr || pErr) {
      return res.status(400).json({ error: uErr || pErr });
    }

    const existing = await User.findOne({ username: username.trim() });
    if (existing) {
      return res.status(409).json({ error: "Username already taken." });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ username: username.trim(), passwordHash });

    const token = jwt.sign(
      { sub: user._id.toString(), username: user.username },
      config.jwtSecret,
      { expiresIn: "7d" }
    );

    return res.status(201).json({ token, username: user.username });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error during registration." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body || {};
    const uErr = validateUsername(username);
    const pErr = validatePassword(password);
    if (uErr || pErr) {
      return res.status(400).json({ error: uErr || pErr });
    }

    const user = await User.findOne({ username: username.trim() });
    if (!user) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: "Invalid username or password." });
    }

    const token = jwt.sign(
      { sub: user._id.toString(), username: user.username },
      config.jwtSecret,
      { expiresIn: "7d" }
    );

    return res.status(200).json({ token, username: user.username });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error during login." });
  }
});

module.exports = router;
