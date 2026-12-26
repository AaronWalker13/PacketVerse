const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
let count = 0;
function check(file, ref) {
  if (/^(?:https?:|data:)/.test(ref)) return;
  const [target, section] = ref.split('#');
  const local = target.split('?')[0] || file;
  let dir = root;
  for (const part of local.split('/')) {
    // GitHub Pages is case sensitive even on projects developed on Windows.
    assert(fs.readdirSync(dir).includes(part), file + ' has a missing or miscapitalized path: ' + ref);
    dir = path.join(dir, part);
  }
  assert(fs.statSync(dir).isFile(), file + ' expected a file: ' + ref);
  if (section && local.endsWith('.md')) {
    const markdown = fs.readFileSync(dir, 'utf8');
    const headings = [...markdown.matchAll(/^#{1,6} (.+)$/gm)];
    const ids = headings.map(([, title]) => title.trim().toLowerCase().replace(/[^a-z0-9 _-]/g, '').replaceAll(' ', '-'));
    assert(ids.includes(section), file + ' points to a missing section: ' + ref);
  }
  count++;
}
for (const file of ['index.html', 'replay.html', 'certificate.html', 'README.md', 'GUIDE.md']) {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  const pattern = file.endsWith('.md') ? /\]\(([^)]+)\)/g : /\b(?:src|href)=["']([^"']+)["']/g;
  for (const [, ref] of text.matchAll(pattern)) check(file, ref);
}
console.log('Verified ' + count + ' local links across Studio, certificates, Classic replay and both guides.');
