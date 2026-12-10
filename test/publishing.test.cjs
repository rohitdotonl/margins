const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const {visible, validate, readableDate} = require('../scripts/notes.cjs');
const root = path.join(__dirname, '..');
const base = {id:'reading-one',title:'A note',date:'2026-01-01T12:00:00+05:30'};
test('drafts and future entries never appear in production', () => {
  assert.equal(visible({...base,draft:true}), false);
  assert.equal(visible({...base,date:'2999-01-01T00:00:00Z'}), false);
});
test('invalid identity and unsafe sources fail early', () => {
  assert.throws(()=>validate({...base,id:'../bad'}));
  assert.throws(()=>validate({...base,source:'javascript:alert(1)'}));
  assert.throws(()=>visible({...base,date:'nonsense'}));
});
test('display dates respect India time at UTC day boundaries', () => {
  assert.equal(readableDate('2026-01-01T20:00:00Z'),'2 Jan 2026');
});
test('real builds preserve escaped feeds, publication boundaries, and clean outputs', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'margins-test-'));
  try {
    for (const name of ['src','scripts','eleventy.config.cjs']) fs.cpSync(path.join(root,name),path.join(dir,name),{recursive:true});
    fs.symlinkSync(path.join(root,'node_modules'),path.join(dir,'node_modules'),'dir');
    for (const file of fs.readdirSync(path.join(dir, 'src/notes'))) {
      if (file.endsWith('.md')) fs.unlinkSync(path.join(dir, 'src/notes', file));
    }
    function note(name, extra='') {
      fs.writeFileSync(path.join(dir,'src/notes',name+'.md'), `---\nid: ${name}\ntitle: 'Tea & "books"'\ndate: 2026-01-01T12:00:00+05:30\nsource: 'https://example.com/?a=1&b=2'\n${extra}---\n\nA **reading** note with a [local link](/subscribe/).\n`);
    }
    note('published'); note('draft-only','draft: true\n');
    fs.writeFileSync(path.join(dir,'src/notes/future.md'), '---\nid: future\ntitle: Future\ndate: 2999-01-01T00:00:00Z\n---\nFuture');
    const build = mode => {
      const result=spawnSync(process.execPath,['scripts/build.cjs',...(mode?[mode]:[])],{cwd:dir,encoding:'utf8'});
      assert.equal(result.status,0,result.stdout+result.stderr);
    };
    build('preview');
    assert.ok(fs.existsSync(path.join(dir,'_preview/n/published/index.html')));
    build();
    const output = path.join(dir,'_site');
    const feed = fs.readFileSync(path.join(output,'feed.xml'),'utf8');
    assert.match(feed,/Tea &amp; &quot;books&quot;/);
    assert.match(feed,/a=1&amp;b=2/);
    assert.match(feed,/https:\/\/margins\.rohit\.onl\/subscribe\//);
    for(const name of ['draft-only','future']) assert.equal(fs.existsSync(path.join(output,'n',name)), false);
    assert.ok(fs.existsSync(path.join(output,'n/published/index.html')));
    const home=fs.readFileSync(path.join(output,'index.html'),'utf8');
    assert.doesNotMatch(home,/preview-notice|sample-web|draft-only/);
    assert.match(home, /href="https:\/\/example.com\/\?a=1&amp;b=2"[^>]* target="_blank" rel="noopener noreferrer"/);
    assert.match(home, /href="\/subscribe\/">local link/);
    assert.match(home, /<h2><a href="\/n\/published\/">/);
    assert.match(home, /<p class="note-meta"><time[^>]*>1 Jan 2026<\/time> · <a class="original-link icon-link original-link-icon" href="https:\/\/example\.com\/\?a=1&amp;b=2"[^>]*title="Open original"[^>]*><svg/);
    assert.doesNotMatch(home, /class="permalink icon-link"/);
    assert.doesNotMatch(home, /class="website-tag"/);
    assert.doesNotMatch(home, /aria-label="Entry pages"/);
    const detail=fs.readFileSync(path.join(output,'n/published/index.html'),'utf8');
    assert.match(detail, /target="_blank" rel="noopener noreferrer"/);
    assert.match(detail, /href="\/links\/example\.com\/"[^>]*>1 entry from example\.com<\/a>/);
    assert.match(detail, /class="back-link icon-link" href="\/" data-reading-back[^>]*>.*<span>Latest entries<\/span>/);
    assert.match(detail, /<p class="note-meta"><time[^>]*>1 Jan 2026<\/time> · <a class="original-link icon-link"[^>]*>Open original<svg/);
    assert.doesNotMatch(detail, /class="permalink icon-link"/);
    assert.doesNotMatch(detail, /class="source-domain"/);
    const groupPath = path.join(output,'links/example.com/index.html');
    const group = fs.readFileSync(groupPath,'utf8');
    assert.match(group, /1 entry linking to this website/);
    assert.match(group, /<p class="note-meta"><time[^>]*>1 Jan 2026<\/time> · <a class="original-link icon-link original-link-icon"/);
    assert.match(group, /href="\/" data-reading-back[^>]*>.*<span>Latest entries<\/span>/);
    assert.doesNotMatch(group, /class="(?:permalink|source-domain|website-tag)\b/);
    note('related');
    const relatedPath = path.join(dir,'src/notes/related.md');
    fs.writeFileSync(relatedPath, fs.readFileSync(relatedPath,'utf8').replace('https://example.com/', 'https://www.example.com/'));
    build();
    assert.match(fs.readFileSync(groupPath,'utf8'), /2 entries linking to this website/);
    assert.match(fs.readFileSync(path.join(output,'n/published/index.html'),'utf8'), />2 entries from example\.com<\/a>/);
    note('related', 'draft: true\n');
    build();
    assert.match(fs.readFileSync(groupPath,'utf8'), /1 entry linking to this website/);
    fs.unlinkSync(path.join(dir,'src/notes/published.md'));
    build();
    assert.equal(fs.existsSync(path.join(output,'n/published/index.html')), false);
    assert.doesNotMatch(fs.readFileSync(path.join(output,'feed.xml'),'utf8'),/<entry>/);
    assert.match(fs.readFileSync(path.join(output,'index.html'),'utf8'), /No entries yet/);
    assert.equal(fs.existsSync(groupPath),false);
    note('book');
    const bookPath = path.join(dir, 'src/notes/book.md');
    fs.writeFileSync(bookPath, fs.readFileSync(bookPath, 'utf8').replace(/^source:.*\n/m, ''));
    const generator=spawnSync(process.execPath,['scripts/new-note.cjs','A "quoted" title','https://example.com'],{cwd:dir,encoding:'utf8'});
    assert.equal(generator.status,0,generator.stderr);
    const generated=fs.readFileSync(generator.stdout.trim(),'utf8');
    assert.match(generated,/draft: true/);
    build();
    const book = fs.readFileSync(path.join(output, 'n/book/index.html'), 'utf8');
    assert.match(book, /<p class="note-meta"><time[^>]*>1 Jan 2026<\/time><\/p>/);
    assert.doesNotMatch(book, /class="(?:original-link|website-tag|permalink)/);
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});
