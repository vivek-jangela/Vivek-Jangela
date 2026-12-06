// Generates the static SVG cards from profile.config.json
//   node scripts/build.js
const fs = require("fs");
const path = require("path");
const { cfg, C, esc, SANS, MONO, write, label, root } = require("./lib");

const W = 840;
const wrap = (text, max, maxLines) => {
  const words = String(text).split(/\s+/), lines = [];
  let cur = "";
  words.forEach((w) => {
    if ((cur + " " + w).trim().length > max) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim();
  });
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/.{0,2}$/, "") + "…"; }
  return lines;
};
const clip = (t, n) => (t.length > n ? t.slice(0, n - 1) + "…" : t);
const panel = (w, h, extra = "") => `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="14" fill="${C.panel}" stroke="${C.line}" ${extra}/>`;

// ---------- HERO ----------
function hero() {
  const H = 420;
  const last = cfg.name[cfg.name.length - 1];
  const first = cfg.name.slice(0, -1).join(" ");
  const term = cfg.terminal
    .map((l, i) => {
      const [k, ...v] = l.split(":");
      return `<text x="500" y="${150 + i * 26}" font-family="${MONO}" font-size="13"><tspan fill="${C.muted}" xml:space="preserve">${esc(k.trim().padEnd(9))}: </tspan><tspan fill="${C.text}">${esc(clip(v.join(":").trim(), 34))}</tspan></text>`;
    })
    .join("");
  const stats = cfg.heroStats
    .map((s, i) => {
      const w = (W - 80) / cfg.heroStats.length;
      const x = 40 + i * w;
      return `${i ? `<line x1="${x - 12}" y1="334" x2="${x - 12}" y2="388" stroke="${C.line}"/>` : ""}
      <text x="${x}" y="364" font-family="${SANS}" font-weight="800" font-size="30" fill="${C.accent}">${esc(s.value)}</text>
      ${label(x, 384, s.label, C.muted, 10)}`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" rx="14" fill="${C.bg}"/>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${C.line}"/>
  <rect x="0" y="0" width="${W}" height="4" rx="2" fill="${C.accent}"/>
  ${label(40, 52, "$ whoami", C.accent, 13)}
  <text x="38" y="130" font-family="${SANS}" font-weight="800" font-size="60" letter-spacing="-2" fill="${C.text}">${esc(first)}</text>
  <text x="38" y="196" font-family="${SANS}" font-weight="800" font-size="60" letter-spacing="-2" fill="${C.accent}">${esc(last)}</text>
  <rect x="40" y="220" width="${cfg.role.length * 8.2 + 28}" height="28" rx="14" fill="none" stroke="${C.accent}"/>
  ${label(54, 239, cfg.role, C.accent, 11)}
  <text x="40" y="282" font-family="${SANS}" font-size="16" fill="${C.muted}">${esc(cfg.tagline[0])}</text>
  <text x="40" y="304" font-family="${SANS}" font-size="16" fill="${C.muted}">${esc(cfg.tagline[1])}</text>
  <!-- terminal window -->
  <rect x="450" y="40" width="350" height="236" rx="10" fill="${C.panel}" stroke="${C.line}"/>
  <rect x="450" y="40" width="350" height="32" rx="10" fill="#1C2430"/>
  <rect x="450" y="60" width="350" height="12" fill="#1C2430"/>
  <circle cx="470" cy="56" r="5" fill="#FF5F57"/><circle cx="488" cy="56" r="5" fill="#FEBC2E"/><circle cx="506" cy="56" r="5" fill="#28C840"/>
  ${label(540, 60, "profile.sh", C.muted, 11)}
  <text x="466" y="108" font-family="${MONO}" font-size="13" fill="${C.accent}">❯ cat about.txt</text>
  ${term.replace(/x="500"/g, 'x="466"')}
  <rect x="586" y="96" width="8" height="14" fill="${C.accent}"/>
  <line x1="40" y1="322" x2="${W - 40}" y2="322" stroke="${C.line}"/>
  ${stats}
</svg>`;
}

// ---------- BUTTONS ----------
function button(name, text, primary) {
  const w = text.length * 11 + 64;
  write(
    name,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="46" viewBox="0 0 ${w} 46">
  <rect x="1" y="1" width="${w - 2}" height="44" rx="8" fill="${primary ? C.accent : C.bg}" stroke="${C.accent}" stroke-width="1.5"/>
  <text x="${w / 2}" y="28" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="13" letter-spacing="1.8" fill="${primary ? "#0D1117" : C.accent}">${esc(text)} →</text>
</svg>`
  );
}

// ---------- SMALL ACTION BUTTONS (under each project card) ----------
function actionButton(name, text, primary) {
  const w = 200, h = 40;
  write(
    name,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="8" fill="${primary ? C.accent : C.panel}" stroke="${primary ? C.accent : C.line}" stroke-width="1.5"/>
  <text x="${w / 2}" y="25" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="12" letter-spacing="1.4" fill="${primary ? "#0D1117" : C.text}">${esc(text)}</text>
</svg>`
  );
}

// ---------- SECTION HEADING ----------
function heading(name, num, kicker, title) {
  write(
    name,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="64" viewBox="0 0 ${W} 64">
  <style>.t{fill:#0D1117}.m{fill:#5A6B00}@media (prefers-color-scheme:dark){.t{fill:#E6EDF3}.m{fill:${C.accent}}}</style>
  <text class="m" x="2" y="44" font-family="${MONO}" font-size="18" font-weight="700">//</text>
  <text class="t" x="34" y="44" font-family="${SANS}" font-weight="800" font-size="30" letter-spacing="-0.8">${esc(title)}</text>
  <text class="m" x="${W - 2}" y="44" text-anchor="end" font-family="${MONO}" font-size="12" letter-spacing="1.6">[${esc(num)}] ${esc(kicker)}</text>
</svg>`
  );
}

// ---------- PROJECT CARDS ----------
const anyShot = cfg.projects.some((p) => p.screenshot && fs.existsSync(path.join(root, p.screenshot)));
function projectCard(p, i) {
  const w = 410, ph = anyShot ? 170 : 0, h = 240 + ph;
  let preview = "";
  const shot = p.screenshot && fs.existsSync(path.join(root, p.screenshot)) ? path.join(root, p.screenshot) : null;
  if (ph) {
    if (shot) {
      const ext = path.extname(shot).slice(1).replace("jpg", "jpeg");
      preview = `<image href="data:image/${ext};base64,${fs.readFileSync(shot).toString("base64")}" width="${w}" height="${ph}" preserveAspectRatio="xMidYMin slice"/>`;
    } else preview = `<rect width="${w}" height="${ph}" fill="#1C2430"/>`;
    preview += `<line x1="0" y1="${ph}" x2="${w}" y2="${ph}" stroke="${C.line}"/>`;
  }
  const y0 = ph;
  const titleSize = Math.max(18, Math.min(28, Math.floor(300 / (p.title.length * 0.62))));
  const descLines = wrap(p.desc.join(" "), 50, 3);
  const tags = p.stack.split("/").map((s) => s.trim());
  let tx = 24;
  const chips = tags
    .map((t) => {
      const cw = t.length * 7.4 + 22;
      const out = `<rect x="${tx}" y="${y0 + 186}" width="${cw}" height="26" rx="6" fill="none" stroke="${C.line}"/>${label(tx + 11, y0 + 203, t, C.muted, 10)}`;
      tx += cw + 8;
      return out;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs><clipPath id="c"><rect width="${w}" height="${h}" rx="14"/></clipPath></defs>
  <g clip-path="url(#c)">
    <rect width="${w}" height="${h}" fill="${C.panel}"/>
    ${preview}
    <text x="${w - 22}" y="${y0 + 74}" text-anchor="end" font-family="${SANS}" font-weight="900" font-size="64" fill="none" stroke="${C.line}" stroke-width="1.5">${String(i + 1).padStart(2, "0")}</text>
    ${label(24, y0 + 40, `PROJECT_${String(i + 1).padStart(2, "0")}`, C.accent, 11)}
    <text x="24" y="${y0 + 90}" font-family="${SANS}" font-weight="800" font-size="${titleSize}" letter-spacing="-0.6" fill="${C.text}">${esc(p.title)}</text>
    ${descLines.map((l, k) => `<text x="24" y="${y0 + 120 + k * 19}" font-family="${SANS}" font-size="13.5" fill="${C.muted}">${esc(l)}</text>`).join("")}
    ${chips}
  </g>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="14" fill="none" stroke="${C.line}"/>
</svg>`;
}

// ---------- TRACK RECORD ----------
function track() {
  const items = cfg.track.items;
  const H = 170, gap = 10;
  const bw = (W - gap * (items.length - 1)) / items.length;
  const boxes = items
    .map((it, i) => {
      const x = i * (bw + gap);
      return `<rect x="${x + 0.5}" y="0.5" width="${bw - 1}" height="${H - 1}" rx="12" fill="${C.panel}" stroke="${C.line}"/>
      <rect x="${x + 16}" y="0" width="28" height="3" fill="${C.accent}"/>
      <text x="${x + 16}" y="76" font-family="${SANS}" font-weight="800" font-size="36" letter-spacing="-1" fill="${C.text}">${esc(it.value)}</text>
      ${label(x + 16, 102, it.label, C.accent, 9.5)}
      <text x="${x + 16}" y="124" font-family="${SANS}" font-size="12" fill="${C.muted}">${esc(it.note)}</text>`;
    })
    .join("");
  write("track.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${boxes}</svg>`);
}

// ---------- STACK ----------
function stack() {
  const chipH = 28, gap = 8, labelW = 190, x0 = 28, maxX = W - 28;
  let y = 28, out = "";
  cfg.stack.forEach((row, ri) => {
    let x = x0 + labelW;
    out += `<text x="${x0}" y="${y + 19}" font-family="${MONO}" font-size="12" fill="${C.accent}">&gt; ${esc(row.label.toLowerCase())}</text>`;
    row.items.forEach((name) => {
      const w = Math.round(name.length * 7.4 + 24);
      if (x + w > maxX) { x = x0 + labelW; y += chipH + gap; }
      out += `<rect x="${x}" y="${y}" width="${w}" height="${chipH}" rx="6" fill="#1C2430" stroke="${C.line}"/>
      <text x="${x + w / 2}" y="${y + 18}" text-anchor="middle" font-family="${MONO}" font-size="12" fill="${C.text}">${esc(name)}</text>`;
      x += w + gap;
    });
    y += chipH + 20;
    if (ri < cfg.stack.length - 1) out += `<line x1="${x0}" y1="${y - 10}" x2="${maxX}" y2="${y - 10}" stroke="${C.line}" stroke-dasharray="3 4"/>`;
  });
  const H = y + 10;
  write("stack.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${panel(W, H)}${out}</svg>`);
}

// ---------- CTA ----------
function cta() {
  const H = 190;
  let grid = "";
  for (let x = 560; x < W; x += 20) for (let y = 14; y < H; y += 20) grid += `<circle cx="${x}" cy="${y}" r="1.6" fill="#0D1117" opacity="0.25"/>`;
  write(
    "cta.svg",
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" rx="14" fill="${C.accent}"/>
  ${grid}
  <text x="40" y="86" font-family="${SANS}" font-weight="800" font-size="44" letter-spacing="-1.5" fill="#0D1117">${esc(cfg.cta.title[0])}</text>
  <text x="40" y="136" font-family="${SANS}" font-weight="800" font-size="44" letter-spacing="-1.5" fill="#0D1117">${esc(cfg.cta.title[1])}</text>
  <text x="${W - 40}" y="${H - 24}" text-anchor="end" font-family="${MONO}" font-weight="700" font-size="12" letter-spacing="1.8" fill="#0D1117">${esc(cfg.cta.sub)}</text>
</svg>`
  );
}

// ---------- RUN ----------
write("hero.svg", hero());
button("btn-linkedin.svg", "LINKEDIN", false);
button("btn-portfolio.svg", "PORTFOLIO", true);
actionButton("btn-repo.svg", "</> SOURCE CODE", false);
actionButton("btn-demo.svg", "● LIVE DEMO ↗", true);
heading("h-work.svg", "01", "SELECTED WORK", "Built & shipped");
heading("h-track.svg", "02", "TRACK RECORD", "Proof of work");
heading("h-stack.svg", "03", "STACK", "Tools I reach for");
heading("h-activity.svg", "04", "ACTIVITY", "Commit log");
cfg.projects.forEach((p, i) => write(`project-${i + 1}.svg`, projectCard(p, i)));
track();
stack();
cta();