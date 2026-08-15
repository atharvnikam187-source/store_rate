/**
 * Bundles the shared design system + the demo logic into ONE
 * self-contained HTML file that runs offline by double-clicking it.
 *
 *   node demo/build.js
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'frontend/src/styles/index.css'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, 'src/demo.js'), 'utf8');

const extraCss = `
/* ---- demo-only additions ---- */
.reset-btn {
  position: fixed; left: 20px; bottom: 20px; z-index: 70;
  background: var(--surface); border: 1px solid var(--border-strong);
  border-radius: 999px; padding: 8px 15px; font: inherit; font-size: 13px;
  font-weight: 600; color: var(--text-muted); cursor: pointer;
  box-shadow: var(--shadow-md); transition: all .15s ease;
}
.reset-btn:hover { color: var(--text); border-color: var(--text-faint); transform: translateY(-1px); }
.demo-ribbon {
  position: fixed; top: 0; right: 0; z-index: 90;
  background: #0f172a; color: #fff; font-size: 11px; font-weight: 600;
  letter-spacing: .06em; text-transform: uppercase;
  padding: 5px 14px; border-bottom-left-radius: 10px;
}
`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>StoreRate — Store Rating Platform (Live Demo)</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
${css}
${extraCss}
</style>
</head>
<body>
<div class="demo-ribbon">Live Demo</div>
<div id="app"></div>
<script>
${js}
</script>
</body>
</html>
`;

const out = path.join(root, 'StoreRate-Live-Demo.html');
fs.writeFileSync(out, html);
console.log('Built', out, `(${(html.length / 1024).toFixed(1)} KB)`);
