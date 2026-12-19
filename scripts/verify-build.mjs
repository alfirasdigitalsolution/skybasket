import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const requiredPages = [
  'index.html',
  'catalogue.html',
  'cart.html',
  'account.html',
  'login.html',
  'create-account.html',
  'promotions.html',
  path.join('admin', 'index.html')
];

if (!fs.existsSync(distDir)) {
  console.error('FAIL: dist/ folder does not exist. Run "npm run build" first.');
  process.exit(1);
}

for (const page of requiredPages) {
  const fullPath = path.join(distDir, page);
  if (!fs.existsSync(fullPath)) {
    console.error(`FAIL: Missing built page dist/${page}`);
    process.exit(1);
  }
}

const forbiddenPatterns = [
  /service_role/i,
  /sk_live_/i,
  /whsec_/i,
  /AIza[0-9A-Za-z\-_]{35}/
];

function scanDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(fullPath);
    } else if (/\.(js|html|css)$/i.test(entry.name)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      for (const pattern of forbiddenPatterns) {
        if (pattern.test(content)) {
          console.error(`FAIL: Potential secret matched ${pattern} in ${fullPath}`);
          process.exit(1);
        }
      }
    }
  }
}

scanDir(distDir);
console.log(`PASS: All ${requiredPages.length} Sky Basket pages built and no secret leaks detected.`);