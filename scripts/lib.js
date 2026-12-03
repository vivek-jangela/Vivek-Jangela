const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const cfg = JSON.parse(fs.readFileSync(path.join(root, "profile.config.json"), "utf8"));
const C = cfg.colors;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const SANS = "'Helvetica Neue', Helvetica, Arial, 'Segoe UI', sans-serif";
const MONO = "'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";

const write = (name, svg) => {
  fs.mkdirSync(path.join(root, "assets"), { recursive: true });
  fs.writeFileSync(path.join(root, "assets", name), svg);
  console.log("wrote assets/" + name);
};

const label = (x, y, text, fill = C.accent, size = 11) =>
  `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" letter-spacing="1.6" fill="${fill}">${esc(text)}</text>`;

module.exports = { cfg, C, esc, SANS, MONO, write, label, root };
