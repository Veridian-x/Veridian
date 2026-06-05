#!/usr/bin/env node
/**
 * One-time dev setup: copies .env.example → .env.local if not present.
 */
const fs   = require("fs");
const path = require("path");

const src  = path.join(__dirname, "../apps/web/.env.example");
const dest = path.join(__dirname, "../apps/web/.env.local");

if (!fs.existsSync(dest)) {
  fs.copyFileSync(src, dest);
  console.log("Created apps/web/.env.local from .env.example");
} else {
  console.log(".env.local already exists — skipping.");
}
