const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const script = fs.readFileSync(path.join(__dirname,'../src/assets/copy-feed.js'),'utf8');
function setup(clipboard) {
  let click;
  const button = {hidden:true,disabled:false,addEventListener:(_,fn)=>{click=fn;}};
  const status = {textContent:''};
  const elements = {'copy-feed':button,'copy-status':status,'feed-address':{textContent:'https://margins.rohit.onl/feed.xml'}};
  vm.runInNewContext(script,{document:{getElementById:id=>elements[id]},navigator:{clipboard}});
  return {button,status,click};
}
test('copy uses the public feed URL and announces success',async()=>{
  let copied;
  const ui = setup({writeText:async value=>{copied=value;}});
  assert.equal(ui.button.hidden,false);
  await ui.click();
  assert.equal(copied,'https://margins.rohit.onl/feed.xml');
  assert.equal(ui.status.textContent,'Copied');
  assert.equal(ui.button.disabled,false);
});
test('denied clipboard access offers manual copying and permits retry',async()=>{
  const ui = setup({writeText:async()=>{throw new Error('Denied');}});
  await ui.click();
  assert.match(ui.status.textContent,/copy it manually/);
  assert.equal(ui.button.disabled,false);
});
test('unsupported clipboard leaves the readable address without a broken button',()=>{
  assert.equal(setup(undefined).button.hidden,true);
});
