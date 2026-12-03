# Setup (5 minutes)

1. GitHub par ek **public repo** banao jiska naam bilkul tumhara username ho (e.g. `yourname/yourname`). Isme README.md ka profile par dikhna "special" hota hai.
2. Is folder ki saari files us repo me daalo (`README.md`, `assets/`, `scripts/`, `.github/`, `profile.config.json`).
3. `profile.config.json` edit karo: naam, role, tagline, projects, stack, links, numbers.
   - Project ka screenshot dikhana ho to image `screenshots/` me rakho aur config me `"screenshot": "screenshots/p1.png"` likho.
4. `README.md` me links (`your-handle`, `your-site.dev`, project URLs) badlo.
5. Local build: `node scripts/build.js` (static cards). Live card ke liye: Repo > Actions > "Update profile activity card" > **Run workflow**.
6. Repo Settings > Actions > General > Workflow permissions = **Read and write**.

Activity card har 6 ghante me khud update hota hai.
