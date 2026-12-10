(() => {
  const link = document.querySelector('[data-reading-back]');
  if (!link) return;

  function isPlainClick(event) {
    return !event.defaultPrevented && event.button === 0 &&
      !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  }

  // Move keyboard focus without adding a fragment stop to history.
  const skipLink = document.querySelector('.skip-link');
  const main = document.getElementById('main');
  skipLink.addEventListener('click', event => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    main.focus({ preventScroll: true });
    main.scrollIntoView();
  });

  const navigation = window.navigation;
  function previousPage() {
    if (!navigation) {
      if (window.history.length > 1 && document.referrer) {
        return { url: new URL(document.referrer), offset: -1 };
      }
      return;
    }

    if (!navigation.canGoBack) return;

    const entries = navigation.entries();
    const currentIndex = navigation.currentEntry.index;
    const currentPage = window.location.href.split('#')[0];
    for (let i = currentIndex - 1; i >= 0; i--) {
      const url = entries[i]?.url;
      if (!url) return;
      if (url.split('#')[0] !== currentPage) {
        return { url: new URL(url), offset: i - currentIndex };
      }
    }
  }

  const previous = previousPage();
  if (previous?.url.origin !== window.location.origin) return;

  link.href = previous.url.href;
  link.querySelector('span').textContent = 'Back';
  link.addEventListener('click', event => {
    if (!isPlainClick(event)) return;
    const destination = previousPage();
    if (destination?.url.origin !== window.location.origin) return;
    event.preventDefault();
    window.history.go(destination.offset);
  });
})();
