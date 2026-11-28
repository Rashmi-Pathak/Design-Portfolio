const fs = require('fs');
const path = require('path');

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let updated = content
    .replace(/Surabhi Chaudhari/g, 'Surabhi Chaudhary')
    .replace(/SURABHI CHAUDHARI/g, 'SURABHI CHAUDHARY')
    .replace(/surabhi\.chaudhari/g, 'surabhi.chaudhary')
    .replace(/surabhichaudhari/g, 'surabhichaudhary')
    .replace(/surabhi_chaudhari/g, 'surabhi_chaudhary');
  if (content !== updated) {
    fs.writeFileSync(filePath, updated, 'utf8');
    console.log('Updated spelling in: ' + filePath);
  }
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) {
      if (f !== 'node_modules' && f !== 'dist' && f !== '.git') {
        walkDir(full);
      }
    } else if (/\.(jsx?|tsx?|html|json)$/.test(f)) {
      replaceInFile(full);
    }
  }
}

replaceInFile('index.html');
walkDir('src');
console.log('Spelling update complete!');
