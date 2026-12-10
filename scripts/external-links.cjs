const {parser} = require('posthtml-parser');
const {render} = require('posthtml-render');
const site = require('../src/_data/site');
function externalLinks(html) {
  const tree = parser(html, {recognizeSelfClosing:true});
  function visit(nodes) {
    for (const node of nodes) {
      if (typeof node !== 'object') continue;
      if (node.tag?.toLowerCase() === 'a' && node.attrs?.href) {
        try {
          const url = new URL(node.attrs.href, site.url);
          if (['http:', 'https:'].includes(url.protocol) && url.origin !== new URL(site.url).origin) {
            node.attrs.target = '_blank';
            const rel = new Set((node.attrs.rel || '').split(/\s+/).filter(Boolean));
            rel.add('noopener'); rel.add('noreferrer');
            node.attrs.rel = [...rel].join(' ');
          }
        } catch { /* Leave non-URL anchors unchanged. */ }
      }
      if (Array.isArray(node.content)) visit(node.content);
    }
  }
  visit(tree);
  return render(tree);
}
module.exports = {externalLinks};
