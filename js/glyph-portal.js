(() => {
  const portal = document.querySelector('[data-glyph-portal]');
  const stage = portal?.querySelector('[data-glyph-stage]');
  const reveal = portal?.querySelector('[data-glyph-reveal]');
  if (!portal || !stage) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let visualProgress = null;
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const smooth = (n) => {
    const x = clamp(n);
    return x * x * (3 - 2 * x);
  };

  function getMetrics() {
    const nav = document.querySelector('.topbar');
    const navHeight = nav ? Math.round(nav.getBoundingClientRect().height) : 76;
    const travel = Math.max(1, portal.offsetHeight - stage.offsetHeight);
    const start = window.scrollY + portal.getBoundingClientRect().top - navHeight;
    return { navHeight, travel, start };
  }

  function actualProgress() {
    // On phones the hero is a single standard-ratio image, not a tall pinned runway.
    // Drive the same reveal while the image naturally scrolls out of view.
    if (window.matchMedia('(max-width: 560px)').matches) {
      const { navHeight } = getMetrics();
      const travel = Math.max(1, stage.offsetHeight);
      return clamp((navHeight - portal.getBoundingClientRect().top) / travel);
    }
    const { start, travel } = getMetrics();
    return clamp((window.scrollY - start) / travel);
  }


  function alignGlassWord(progress) {
    const word = portal.querySelector('[data-glyph-word]');
    if (!word) return;
    const stageRect = stage.getBoundingClientRect();
    const wordRect = word.getBoundingClientRect();
    const scale = 1 + progress * 0.48;
    const imageWidth = 1672;
    const imageHeight = 941;
    const coverScale = Math.max(stageRect.width / imageWidth, stageRect.height / imageHeight);
    const renderedWidth = imageWidth * coverScale;
    const renderedHeight = imageHeight * coverScale;
    const imageLeft = stageRect.left + (stageRect.width - renderedWidth) / 2;
    const imageTop = stageRect.top + (stageRect.height - renderedHeight) / 2;
    word.style.setProperty('--glass-photo-size', `${renderedWidth / scale}px ${renderedHeight / scale}px`);
    word.style.setProperty('--glass-photo-position', `${(imageLeft - wordRect.left) / scale}px ${(imageTop - wordRect.top) / scale}px`);
  }

  function paint(progress) {
    const { navHeight } = getMetrics();
    const roomReveal = smooth(progress / 0.74);
    const titleFade = 1 - smooth((progress - 0.32) / 0.38);
    const isPhone = window.matchMedia('(max-width: 560px)').matches;
    const supportingCopyFade = 1 - smooth((progress - (isPhone ? 0.16 : 0.08)) / (isPhone ? 0.50 : 0.30));

    portal.style.setProperty('--glyph-nav-height', `${navHeight}px`);
    portal.style.setProperty('--glyph-progress', progress.toFixed(3));
    portal.style.setProperty('--glyph-green-cover', (1 - roomReveal).toFixed(3));
    portal.style.setProperty('--glyph-scale', (1 + progress * 0.48).toFixed(3));
    alignGlassWord(progress);
    portal.style.setProperty('--glyph-opacity', titleFade.toFixed(3));
    portal.style.setProperty('--glyph-copy-opacity', supportingCopyFade.toFixed(3));
    portal.style.setProperty('--glyph-hint-opacity', (supportingCopyFade * (1 - progress)).toFixed(3));
    const revealText = smooth((progress - 0.75) / 0.16);
    portal.style.setProperty('--glyph-reveal-opacity', revealText.toFixed(3));
    portal.style.setProperty('--glyph-reveal-y', `${(1 - revealText) * 18}px`);
    reveal?.setAttribute('aria-hidden', revealText < 0.35 ? 'true' : 'false');
  }

  function animate() {
    frame = 0;
    const target = actualProgress();
    if (visualProgress === null || reduceMotion.matches) {
      visualProgress = target;
    } else {
      visualProgress += (target - visualProgress) * 0.16;
      if (Math.abs(target - visualProgress) < 0.001) visualProgress = target;
    }
    paint(visualProgress);
    if (!reduceMotion.matches && Math.abs(target - visualProgress) >= 0.001) {
      frame = window.requestAnimationFrame(animate);
    }
  }

  function requestRender() {
    if (!frame) frame = window.requestAnimationFrame(animate);
  }

  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', requestRender, { passive: true });
  window.addEventListener('load', requestRender, { once: true });
  requestRender();
})();
