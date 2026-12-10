(() => {
  const dates = document.querySelectorAll('time[data-entry-date]');
  if (!dates.length) return;

  const timeZone = 'Asia/Kolkata';
  const calendarDate = new Intl.DateTimeFormat('en-GB', {
    timeZone, year: 'numeric', month: 'numeric', day: 'numeric',
  });
  const weekday = new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'long' });
  const millisecondsPerDay = 86_400_000;

  // Represent India calendar dates as UTC day boundaries for comparisons.
  function calendarDay(date) {
    const parts = Object.fromEntries(calendarDate.formatToParts(date).map(({ type, value }) => [type, value]));
    return Date.UTC(parts.year, parts.month - 1, parts.day);
  }

  const today = calendarDay(new Date());
  const daysSinceMonday = (new Date(today).getUTCDay() + 6) % 7;

  for (const time of dates) {
    const published = new Date(time.dateTime);
    const daysAgo = (today - calendarDay(published)) / millisecondsPerDay;
    let label;
    if (daysAgo === 0) label = 'Today';
    else if (daysAgo === 1) label = 'Yesterday';
    else if (daysAgo > 1 && daysAgo <= daysSinceMonday) label = weekday.format(published);
    else continue;

    time.title = time.textContent;
    time.textContent = label;
  }
})();
