const { entriesPerPage } = require('../scripts/notes.cjs');

module.exports = {
  pagination: {
    data: 'collections.notes',
    size: entriesPerPage,
    alias: 'entries',
    generatePageOnEmptyData: true,
  },
};
