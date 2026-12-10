const entriesPerPage = 10;

function visible(data, now = new Date()) {
  validate(data);
  return data.draft !== true && new Date(data.date) <= now;
}
function validate(data) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.id || '')) throw new Error('A stable lowercase note id is required');
  if (!data.title || !Number.isFinite(new Date(data.date).getTime())) throw new Error(`Missing title or valid date: ${data.id}`);
  if (data.source) {
    const url = new URL(data.source);
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error(`Invalid source protocol: ${data.id}`);
  }
}
function readableDate(value) {
  return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'}).format(new Date(value));
}
module.exports = { entriesPerPage, visible, validate, readableDate };
