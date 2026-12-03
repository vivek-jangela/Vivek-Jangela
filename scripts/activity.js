// Builds assets/activity.svg from live GitHub data.
//   GH_USER=you GITHUB_TOKEN=xxx node scripts/activity.js
const { cfg, C, esc, SANS, MONO, write, label } = require("./lib");

const user = process.env.GH_USER || cfg.username;
const token = process.env.GITHUB_TOKEN;
const W = 840;

async function gql(query, variables) {
  const r = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "profile-readme" },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json();
  if (j.errors) throw new Error(JSON.stringify(j.errors));
  return j.data;
}

const Q = `query($u:String!){ user(login:$u){
  createdAt
  contributionsCollection{ contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } }
  repositories(first:100, ownerAffiliations:OWNER, isFork:false, orderBy:{field:PUSHED_AT,direction:DESC}){
    nodes{ languages(first:6, orderBy:{field:SIZE,direction:DESC}){ edges{ size node{ name color } } } } } } }`;

function streaks(days) {
  let longest = 0, run = 0, busiest = { n: 0, date: "" };
  days.forEach((d) => {
    run = d.n > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
    if (d.n > busiest.n) busiest = d;
  });
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].n > 0) current++;
    else if (i === days.length - 1) continue; // today may not have commits yet
    else break;
  }
  return { current, longest, busiest };
}

(async () => {
  if (!token) throw new Error("GITHUB_TOKEN missing");
  const { user: u } = await gql(Q, { u: user });
  const cal = u.contributionsCollection.contributionCalendar;
  const weeks = cal.weeks;
  const days = weeks.flatMap((w) => w.contributionDays.map((d) => ({ date: d.date, n: d.contributionCount })));
  const { current, longest, busiest } = streaks(days);

  // languages
  const langs = {};
  u.repositories.nodes.forEach((r) => r.languages.edges.forEach((e) => (langs[e.node.name] = (langs[e.node.name] || 0) + e.size)));
  const total = Object.values(langs).reduce((a, b) => a + b, 0) || 1;
  const top = Object.entries(langs).sort((a, b) => b[1] - a[1]);
  const shown = top.slice(0, 4).map(([n, s]) => ({ n, p: (s / total) * 100 }));
  const other = Math.max(0, 100 - shown.reduce((a, b) => a + b.p, 0));
  if (other > 0.5) shown.push({ n: "OTHER", p: other });
  const shades = [C.accent, "#E6EDF3", "#8B949E", "#515C6B", "#2F3948"];

  // heatmap
  const cell = 11, g = 3, gx = 48, gy = 150;
  const max = Math.max(...days.map((d) => d.n), 1);
  const level = (n) => (n === 0 ? "#232C39" : n / max > 0.66 ? C.accent : n / max > 0.33 ? "#6E9A1C" : "#3A5212");
  let cells = "", months = "", lastMonth = -1;
  weeks.forEach((w, wi) => {
    const x = gx + wi * (cell + g);
    const first = w.contributionDays[0];
    const m = new Date(first.date).getMonth();
    if (m !== lastMonth && wi < weeks.length - 1) {
      months += label(x, gy - 10, new Date(first.date).toLocaleString("en", { month: "short" }).toUpperCase(), C.muted, 9);
      lastMonth = m;
    }
    w.contributionDays.forEach((d, di) => {
      cells += `<rect x="${x}" y="${gy + di * (cell + g)}" width="${cell}" height="${cell}" rx="2.5" fill="${level(d.contributionCount)}"/>`;
    });
  });
  const gridW = weeks.length * (cell + g);
  const scale = Math.min(1, (W - 96) / gridW);
  const barY = gy + 7 * (cell + g) + 30;
  let bx = 48, bar = "", leg = "", lx = 48;
  shown.forEach((s, i) => {
    const w = ((W - 96) * s.p) / 100;
    bar += `<rect x="${bx}" y="${barY}" width="${w.toFixed(1)}" height="6" fill="${shades[i]}"/>`;
    bx += w;
    leg += `<rect x="${lx}" y="${barY + 22}" width="8" height="8" fill="${shades[i]}"/>${label(lx + 14, barY + 30, `${s.n.toUpperCase()} ${s.p.toFixed(1)}%`, C.muted, 10)}`;
    lx += 14 + (s.n.length + 7) * 7.4 + 16;
  });
  const H = barY + 56;
  const fmt = (d) => new Date(d).toLocaleString("en", { month: "short", day: "numeric" });
  const metric = (x, title, val, unit) =>
    `${label(x, 70, title, C.muted, 10)}<text x="${x}" y="96" font-family="${SANS}" font-weight="800" font-size="28" fill="${C.text}">${val}</text><text x="${x + String(val).length * 17 + 6}" y="96" font-family="${SANS}" font-size="12" fill="${C.muted}">${esc(unit)}</text>`;

  write("activity.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" rx="14" stroke="${C.line}" fill="${C.panel}"/>
  ${label(48, 44, "ON GITHUB", C.accent, 11)}
  ${label(W - 48, 44, "LIVE DATA / UPDATED " + new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }).toUpperCase(), C.muted, 10).replace("<text ", '<text text-anchor="end" ')}
  <text x="48" y="106" font-family="${SANS}" font-weight="900" font-size="58" letter-spacing="-2" fill="${C.text}">${cal.totalContributions}</text>
  <text x="${48 + String(cal.totalContributions).length * 33 + 14}" y="92" font-family="${SANS}" font-weight="600" font-size="14" fill="${C.text}">contributions in the last year</text>
  ${metric(430, "CURRENT STREAK", current, "days")}
  ${metric(570, "LONGEST STREAK", longest, "days")}
  ${metric(710, "BUSIEST DAY", busiest.n, "on " + fmt(busiest.date))}
  <g transform="translate(0,0) scale(${scale})" transform-origin="48 ${gy}">${months}${cells}</g>
  ${bar}${leg}
</svg>`);
})().catch((e) => { console.error(e); process.exit(1); });
