const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
  if (match[1].trim()) new vm.Script(match[1]);
}
fs.mkdirSync('public', { recursive: true });
fs.copyFileSync('themes.js', 'public/themes.js');
console.log('Validated app JavaScript and prepared static assets.');
