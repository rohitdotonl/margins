const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawn} = require('node:child_process');
const root = path.join(__dirname, '..');

test('watch rebuilds preserve active routes and remove retired note and pagination pages', {timeout:20000}, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'margins-watch-'));
  let child;
  let closed;
  let logs = '';
  const read = name => {
    try { return fs.readFileSync(path.join(dir, name), 'utf8'); } catch { return ''; }
  };
  async function until(check) {
    const start = Date.now();
    while (!check()) {
      assert.ok(Date.now() - start < 10000, logs);
      if (child.exitCode !== null) assert.fail(logs);
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  }
  try {
    for (const name of ['src','scripts','eleventy.config.cjs']) fs.cpSync(path.join(root,name),path.join(dir,name),{recursive:true});
    fs.symlinkSync(path.join(root,'node_modules'),path.join(dir,'node_modules'),'dir');
    for (const file of fs.readdirSync(path.join(dir,'src/notes'))) {
      if (file.endsWith('.md')) fs.unlinkSync(path.join(dir,'src/notes',file));
    }
    const notePath = path.join(dir,'src/notes/watch-note.md');
    const note = '---\nid: watch-note\ntitle: A watch note\ndate: 2026-01-01T12:00:00Z\nsource: https://example.com/article\n---\n\nA reading note.\n';
    fs.writeFileSync(notePath,note);
    for (let i = 1; i <= 10; i++) {
      const id = `earlier-${i}`;
      const date = `2025-12-${String(i).padStart(2, '0')}T12:00:00Z`;
      fs.writeFileSync(path.join(dir, `src/notes/${id}.md`),
        `---\nid: ${id}\ntitle: Earlier entry ${i}\ndate: ${date}\n---\n\nAn earlier entry.\n`);
    }
    child = spawn(process.execPath,[path.join(root,'node_modules/@11ty/eleventy/cmd.cjs'),'--watch'],{cwd:dir,env:{...process.env,MARGINS_PREVIEW:'1'},stdio:['ignore','pipe','pipe']});
    closed = new Promise(resolve => child.on('close',resolve));
    child.stdout.on('data', data => { logs += data; });
    child.stderr.on('data', data => { logs += data; });
    await until(() => logs.includes('Watching'));
    assert.match(read('_preview/n/watch-note/index.html'), /A reading note/);
    assert.match(read('_preview/index.html'), /href="\/page\/2\/" rel="next">Older entries/);
    assert.doesNotMatch(read('_preview/index.html'), />Earlier entry 1<\/a>/);
    assert.match(read('_preview/page/2/index.html'), />Earlier entry 1<\/a>/);
    assert.match(read('_preview/page/2/index.html'), /href="\/" rel="prev">← Newer entries/);
    const index = path.join(dir,'src/index.njk');
    fs.appendFileSync(index,'\n<p>Watch update one.</p>\n');
    await until(() => read('_preview/index.html').includes('Watch update one'));
    assert.match(read('_preview/n/watch-note/index.html'), /A reading note/);
    assert.match(read('_preview/links/example.com/index.html'), /A reading note/);
    fs.appendFileSync(index,'\n<p>Watch update two.</p>\n');
    await until(() => read('_preview/index.html').includes('Watch update two'));
    assert.match(read('_preview/n/watch-note/index.html'), /A reading note/);
    fs.writeFileSync(notePath,note.replace('title: A watch note', 'draft: true\ntitle: A watch note'));
    await until(() => !fs.existsSync(path.join(dir,'_preview/n/watch-note/index.html')) &&
      !fs.existsSync(path.join(dir,'_preview/links/example.com/index.html')) &&
      !fs.existsSync(path.join(dir,'_preview/page/2/index.html')));
    assert.doesNotMatch(read('_preview/feed.xml'), /watch-note/);
    assert.doesNotMatch(read('_preview/index.html'), /rel="next"/);
    fs.writeFileSync(notePath,note);
    await until(() => read('_preview/n/watch-note/index.html').includes('A reading note') &&
      read('_preview/links/example.com/index.html').includes('A reading note') &&
      read('_preview/page/2/index.html').includes('Earlier entry 1'));
  } finally {
    if (child && child.exitCode === null) child.kill('SIGTERM');
    if (closed) await closed;
    fs.rmSync(dir,{recursive:true,force:true});
  }
});
