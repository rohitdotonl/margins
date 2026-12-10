function sourceDomain(source) {
  return source ? new URL(source).hostname.replace(/^www\./, '') : '';
}
function notesFrom(notes, source) {
  const domain = sourceDomain(source);
  return domain ? notes.filter(note => sourceDomain(note.data.source) === domain) : [];
}
function groupByWebsite(notes) {
  const groups = new Map();
  for (const note of notes) {
    const domain = sourceDomain(note.data.source);
    if (!domain) continue;
    if (!groups.has(domain)) groups.set(domain, {domain, notes:[]});
    groups.get(domain).notes.push(note);
  }
  return [...groups.values()].sort((a,b) => a.domain.localeCompare(b.domain));
}
module.exports = {sourceDomain, notesFrom, groupByWebsite};
