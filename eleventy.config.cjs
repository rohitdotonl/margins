const {sourceDomain, notesFrom, groupByWebsite} = require('./scripts/websites.cjs');
const rss = require('@11ty/eleventy-plugin-rss');
const { entriesPerPage, visible, validate, readableDate } = require('./scripts/notes.cjs');
module.exports = function(config) {
  const output = process.env.MARGINS_PREVIEW === '1' ? '_preview' : '_site';
  let publishedNotes = [];
  config.on('eleventy.after', () => {
    const fs = require('node:fs');
    const path = require('node:path');
    // Keep valid cached output during watch rebuilds; prune only retired routes.
    const keep = {
      n: new Set(publishedNotes.map(note => note.data.id)),
      links: new Set(groupByWebsite(publishedNotes).map(group => group.domain)),
      page: new Set(
        Array.from({length: Math.max(0, Math.ceil(publishedNotes.length / entriesPerPage) - 1)},
          (_, index) => String(index + 2))
      )
    };
    for (const [directory, names] of Object.entries(keep)) {
      const parent = path.join(__dirname, output, directory);
      if (!fs.existsSync(parent)) continue;
      for (const entry of fs.readdirSync(parent, {withFileTypes:true})) {
        if (entry.isDirectory() && !names.has(entry.name)) {
          fs.rmSync(path.join(parent, entry.name), {recursive:true, force:true});
        }
      }
    }
  });
  config.addPlugin(rss);
  const {externalLinks} = require('./scripts/external-links.cjs');
  config.addFilter('externalLinks', externalLinks);
  config.addTransform('external-links', function(html, outputPath) {
    return typeof outputPath === 'string' && outputPath.endsWith('.html') ? externalLinks(html) : html;
  });
  config.addPassthroughCopy({'src/assets': 'assets'});
  config.addCollection('notes', api => {
    const notes = api.getFilteredByTag('note').filter(item => visible(item.data));
    const ids = new Set();
    for (const note of notes) {
      validate(note.data);
      if (ids.has(note.data.id)) throw new Error(`Duplicate note ID: ${note.data.id}`);
      ids.add(note.data.id);
    }
    publishedNotes = notes.sort((a,b) => new Date(b.data.date) - new Date(a.data.date));
    return publishedNotes;
  });
  config.addCollection('websites', api => groupByWebsite(
    api.getFilteredByTag('note').filter(item => visible(item.data))
      .sort((a,b) => new Date(b.data.date) - new Date(a.data.date))
  ));
  config.addFilter('notesFrom', notesFrom);
  config.addFilter('displayDate', readableDate);
  config.addFilter('isoDate', value => new Date(value).toISOString());
  config.addFilter('domain', sourceDomain);
  config.addFilter('year', value => new Intl.DateTimeFormat('en', {year:'numeric',timeZone:'Asia/Kolkata'}).format(new Date(value)));
  return {dir:{input:'src',output,includes:'_includes',data:'_data'}, markdownTemplateEngine:false,htmlTemplateEngine:'njk'};
};
