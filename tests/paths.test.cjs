const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
let count = 0;
function check(file, ref) {
  if (/^(?:https?:|#|data:)/.test(ref)) return;
  const local = ref.split(/[?#]/)[0];
  let dir = root;
  for (const part of local.split('/')) {
    // GitHub Pages is case sensitive even on projects developed on Windows.
    assert(fs.readdirSync(dir).includes(part), file + ' has a missing or miscapitalized path: ' + ref);
    dir = path.join(dir, part);
  }
  assert(fs.statSync(dir).isFile(), file + ' expected a file: ' + ref);
  count++;
}
for (const file of ['index.html', 'replay.html', 'certificate.html', 'README.md']) {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  const pattern = file.endsWith('.md') ? /\]\(([^)]+)\)/g : /\b(?:src|href)=["']([^"']+)["']/g;
  for (const [, ref] of text.matchAll(pattern)) check(file, ref);
}
console.log('Verified ' + count + ' local links across Studio, certificates, Classic replay and the README.');
