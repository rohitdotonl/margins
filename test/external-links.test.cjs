const {test} = require('node:test');
const assert = require('node:assert/strict');
const {parser} = require('posthtml-parser');
const {externalLinks} = require('../scripts/external-links.cjs');
test('external anchors get new tabs while internal and non-web links retain behavior', () => {
  const hrefs = ['https://rohit.onl', '//example.com/path', 'http://example.com', '/subscribe/', '#quote', 'https://margins.rohit.onl/n/test/', 'mailto:hello@rohit.onl'];
  const result = parser(externalLinks(hrefs.map(href => `<a href="${href}">read</a>`).join('')));
  result.forEach((node, i) => {
    assert.equal(node.attrs.target, i < 3 ? '_blank' : undefined);
    if (i < 3) assert.equal(node.attrs.rel, 'noopener noreferrer');
  });
});
test('existing relations survive and processing is idempotent', () => {
  const input = '<a href="https://example.com" target="_self" rel="nofollow">read</a><code>&lt;a href="https://example.com"&gt;</code>';
  const result = externalLinks(input);
  assert.match(result, /target="_blank" rel="nofollow noopener noreferrer"/);
  assert.equal(externalLinks(result), result);
  assert.match(result, /&lt;a href="https:\/\/example.com"&gt;/);
});
