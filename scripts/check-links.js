const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const files = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath);
    else files.push(fullPath);
  }
}

walk(root);

const missing = [];
const referencePattern = /(?:src|href)=["']([^"'#?]+)|url\(["']?([^"')?#]+)["']?\)/g;

for (const file of files.filter(item => item.endsWith('.html') || item.endsWith('.css'))) {
  const source = fs.readFileSync(file, 'utf8');
  for (const match of source.matchAll(referencePattern)) {
    const reference = match[1] || match[2];
    if (!reference || reference.includes('${') || /^(?:https?:|data:|mailto:|javascript:)/.test(reference)) continue;
    if (!fs.existsSync(path.resolve(path.dirname(file), reference))) {
      missing.push(`${path.relative(root, file)} -> ${reference}`);
    }
  }
}

if (missing.length) {
  console.error(missing.join('\n'));
  process.exit(1);
}

console.log(`Link check passed: ${files.length} files scanned.`);
