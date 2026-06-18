#!/usr/bin/env node
/**
 * One-time dev setup: copies .env.example → .env.local for each app.
 */
const fs   = require("fs");
const path = require("path");

const targets = [
  ["frontend/.env.example",  "frontend/.env.local"],
  ["backend/.env.example",  "backend/.env.local"],
];

for (const [src, dest] of targets) {
  const srcPath  = path.join(__dirname, "..", src);
  const destPath = path.join(__dirname, "..", dest);
  if (!fs.existsSync(destPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`Created ${dest}`);
  } else {
    console.log(`${dest} already exists — skipping.`);
  }
}
