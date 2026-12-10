const { visible, validate } = require('../../scripts/notes.cjs');
module.exports = {
  layout: 'note.njk',
  tags: ['note'],
  eleventyComputed: {
    permalink: data => {
      if (!visible(data)) return false;
      validate(data);
      return `/n/${data.id}/index.html`;
    },
    eleventyExcludeFromCollections: data => !visible(data)
  }
};
