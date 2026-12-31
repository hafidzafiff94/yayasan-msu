(() => {
  'use strict';

  const seenKey = 'yayasan-msu-entry-seen-v3';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || typeof HTMLDialogElement === 'undefined') return;
  try {
    if (sessionStorage.getItem(seenKey)) return;
  } catch (_) {
    // The website remains usable when browser storage is unavailable.
  }

  const dialog = document.createElement('dialog');
  dialog.id = 'ym-entry-animation';
  dialog.setAttribute('aria-label', 'Welcome to Yayasan MSU');
  dialog.innerHTML = `
    <div class="ym-entry-stage">
      <video muted playsinline preload="auto" aria-hidden="true" tabindex="-1">
        <source src="yayasan-entry.mp4" type="video/mp4">
      </video>
      <p class="ym-entry-loading" role="status">Welcome to Yayasan MSU</p>
    </div>
    <button type="button" class="ym-entry-skip" autofocus>Skip animation <span aria-hidden="true">→</span></button>
  `;
  document.body.append(dialog);
  const video = dialog.querySelector('video');
  const skip = dialog.querySelector('button');
  const loading = dialog.querySelector('.ym-entry-loading');
  let finished = false;
  let startupTimer;
  let maximumTimer;
  let exitTimer;

  function removeIntro() {
    clearTimeout(exitTimer);
    if (dialog.open) dialog.close();
    dialog.remove();
    document.querySelector('main > .chapter.active')?.focus({preventScroll: true});
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(startupTimer);
    clearTimeout(maximumTimer);
    video.pause();
    reducedMotion.removeEventListener('change', onMotionChange);
    window.removeEventListener('hashchange', finish);
    if (reducedMotion.matches) {
      removeIntro();
      return;
    }
    dialog.addEventListener('transitionend', event => {
      if (event.target === dialog && event.propertyName === 'opacity') removeIntro();
    }, {once: true});
    dialog.classList.add('is-leaving');
    exitTimer = setTimeout(removeIntro, 850);
  }

  function onMotionChange(event) {
    if (event.matches) finish();
  }

  skip.addEventListener('click', finish);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    finish();
  });
  video.addEventListener('ended', finish);
  video.addEventListener('error', finish);
  video.querySelector('source').addEventListener('error', finish);
  video.addEventListener('playing', () => {
    clearTimeout(startupTimer);
    loading.hidden = true;
  });
  reducedMotion.addEventListener('change', onMotionChange);
  window.addEventListener('hashchange', finish);

  // Keep the supplied clip intact; 1.8× is 50% faster than 1.2× (about 6.7 seconds).
  video.muted = true;
  video.defaultPlaybackRate = 1.8;
  video.playbackRate = 1.8;
  dialog.showModal();
  skip.focus({preventScroll: true});
  try { sessionStorage.setItem(seenKey, '1'); } catch (_) {}
  // Slow connections or failed playback must never block the website.
  startupTimer = setTimeout(finish, 6000);
  maximumTimer = setTimeout(finish, 18000);
  video.play().catch(finish);
})();
