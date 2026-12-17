// Builds index.html from app.src.html + engine.js. With --check, fails if index.html is out of date.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let e = fs.readFileSync(path.join(root, 'engine.js'), 'utf8');
e = e.slice(e.indexOf('/* ENGINE START */'), e.indexOf('/* ENGINE END */'));
const out = fs.readFileSync(path.join(root, 'app.src.html'), 'utf8').replace('/*ENGINE*/', () => e);
const dest = path.join(root, 'index.html');
if (process.argv.includes('--check')) {
  if (fs.readFileSync(dest, 'utf8') !== out) { console.error('index.html is out of date: run npm run build'); process.exit(1); }
  console.log('index.html matches the sources');
} else fs.writeFileSync(dest, out);
