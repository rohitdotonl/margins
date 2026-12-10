const fs = require('node:fs');
const path = require('node:path');
const title = process.argv[2];
const source = process.argv[3] || '';
if (!title) { console.error('Usage: npm run new -- "Title" [https://source.example]'); process.exit(1); }
if (source && !/^https?:\/\//.test(source)) { console.error('Source must be an HTTP(S) URL'); process.exit(1); }
const date = new Date().toISOString();
const id = date.replace(/[-:]/g, '').replace(/\.\d+Z$/, '').toLowerCase();
const target = path.join(__dirname, '../src/notes', `${id}.md`);
fs.writeFileSync(target, `---\nid: ${id}\ntitle: ${JSON.stringify(title)}\ndate: ${date}\nsource: ${JSON.stringify(source)}\ndraft: true\n---\n\nWrite your reading note here.\n`, {flag:'wx'});
console.log(target);
