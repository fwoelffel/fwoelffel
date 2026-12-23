/**
 * Appendix F's Play button: fetches the game (src/scripts/game/) on the first
 * press, never before, and opens it in its dialog.
 */
export function initPlay() {
  const dialog = document.querySelector<HTMLDialogElement>('dialog.game');
  const play = document.querySelector<HTMLButtonElement>('[data-play]');
  const failed = document.querySelector<HTMLElement>('[data-play-failed]');
  if (!dialog || !play || !failed) return;
  play.addEventListener('click', async () => {
    failed.textContent = '';
    try {
      const { openGame } = await import('./game/game');
      openGame(dialog);
    } catch (error) {
      console.error(error);
      failed.textContent =
        'The game did not load. Check your connection, then reload the page.';
    }
  });
}
