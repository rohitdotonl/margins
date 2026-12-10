(() => {
  const button = document.getElementById('copy-feed');
  const address = document.getElementById('feed-address');
  const status = document.getElementById('copy-status');
  if (!button || !address || !status || !navigator.clipboard?.writeText) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    button.disabled = true;
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      status.textContent = 'Copied';
    } catch {
      status.textContent = 'Couldn’t copy automatically. Select the link text and copy it manually.';
    } finally {
      button.disabled = false;
    }
  });
})();
