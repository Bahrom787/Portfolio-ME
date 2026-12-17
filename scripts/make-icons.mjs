// Renders the PNG icons from app/icon.svg. Run after changing the logo:
//   node scripts/make-icons.mjs
import sharp from "sharp";

const svg = "app/icon.svg";
await sharp(svg, { density: 300 }).resize(180, 180).png().toFile("app/apple-icon.png");
await sharp(svg, { density: 300 }).resize(192, 192).png().toFile("public/icons/icon-192.png");
await sharp(svg, { density: 600 }).resize(512, 512).png().toFile("public/icons/icon-512.png");
console.log("Icons written.");
