(() => {
  'use strict';

  const seenKey = 'yayasan-msu-entry-seen-v7';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (typeof HTMLDialogElement === 'undefined') return;
  let activeDialog = null;

  function playIntro() {
    if (activeDialog || reducedMotion.matches) return;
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
    activeDialog = dialog;
    const video = dialog.querySelector('video');
    const skip = dialog.querySelector('button');
    const loading = dialog.querySelector('.ym-entry-loading');
    let finished = false;
    let startupTimer;
    let maximumTimer;
    let exitTimer;

    function markSeen() {
      try { sessionStorage.setItem(seenKey, '1'); } catch (_) {}
    }
  
    function removeIntro() {
      if (!dialog.isConnected) return;
      clearTimeout(exitTimer);
      activeDialog = null;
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
  
    skip.addEventListener('click', () => {
      markSeen();
      finish();
    });
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      markSeen();
      finish();
    });
    video.addEventListener('ended', finish);
    video.addEventListener('error', finish);
    video.querySelector('source').addEventListener('error', finish);
    video.addEventListener('playing', () => {
      clearTimeout(startupTimer);
      markSeen();
      loading.hidden = true;
    });
    reducedMotion.addEventListener('change', onMotionChange);
  
    // Play the complete 12-second clip at 2.181818× speed for a 5.5-second animation.
    video.muted = true;
    video.defaultPlaybackRate = 2.181818;
    video.playbackRate = 2.181818;
    dialog.showModal();
    skip.focus({preventScroll: true});
    // Slow connections or failed playback must never block the website.
    startupTimer = setTimeout(finish, 6000);
    maximumTimer = setTimeout(finish, 18000);
    video.play().catch(finish);
  
  }

  // The logo keeps its home navigation and can replay the intro every time.
  document.querySelector('a.brand[href="#home"]')?.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        reducedMotion.matches) return;
    event.preventDefault();
    event.stopPropagation();
    if (location.hash !== '#home') location.hash = '#home';
    // Let the existing page router finish before moving focus into the intro.
    setTimeout(playIntro, 0);
  });

  let seen = false;
  try { seen = Boolean(sessionStorage.getItem(seenKey)); } catch (_) {}
  if (!seen) playIntro();
})();
