import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');

const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(distDir, 'styles.css'), 'utf8');
const js = fs.readFileSync(path.join(distDir, 'bundle.js'), 'utf8');

// Safely escape </script> inside inline script tag if any exists
const safeJs = js.replace(/<\/script>/gi, '<\\/script>');

const singleFile = html
  .replace('<link rel="stylesheet" href="./styles.css" />', () => `<style>\n${css}\n</style>`)
  .replace('<script src="./bundle.js"></script>', () => `<script>\n${safeJs}\n</script>\n<!-- BUILD_STAMP: PENDING -->`);

const outPath = path.join(distDir, 'bethlehem-house-3d.html');
fs.writeFileSync(outPath, singleFile, 'utf8');
console.log(`Wrote self-contained single-file HTML: ${outPath} (${(singleFile.length / 1024).toFixed(1)} KB)`);
