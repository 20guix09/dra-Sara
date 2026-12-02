(() => {
  'use strict';
  const share = document.querySelector('#share-dialog');
  const urlInput = document.querySelector('#share-url');
  const feedback = document.querySelector('#share-feedback');
  const publicUrl = document.querySelector('link[rel="canonical"]').href;
  document.querySelector('#share-button').addEventListener('click', () => {
    urlInput.value = publicUrl;
    feedback.textContent = '';
    share.showModal();
  });
  document.querySelector('#close-share').addEventListener('click', () => share.close());
  share.addEventListener('click', event => {
    if (event.target !== share) return;
    const bounds = share.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) share.close();
  });
  document.querySelector('#copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(urlInput.value);
      feedback.textContent = 'Ligação copiada. Pronta para partilhar!';
    } catch {
      urlInput.focus();
      urlInput.select();
      feedback.textContent = 'Seleciona e copia o endereço acima.';
    }
  });
  const nativeShare = document.querySelector('#native-share');
  if (typeof navigator.share === 'function') {
    nativeShare.hidden = false;
    nativeShare.addEventListener('click', async () => {
      try { await navigator.share({title:'Dra. Sara · Nutrição, saúde e equilíbrio',url:publicUrl}); }
      catch (error) { if (error.name !== 'AbortError') feedback.textContent = 'Podes usar o botão Copiar ligação.'; }
    });
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reducedMotion) {
    document.body.classList.add('can-reveal');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove('pending');
        entry.target.classList.add('shown');
        observer.unobserve(entry.target);
      }
    }, {threshold:0.06});
    document.querySelectorAll('.reveal').forEach(element => { element.classList.add('pending'); observer.observe(element); });
  }
  const intro = document.querySelector('#intro');
  const main = document.querySelector('.links-panel');
  const portrait = document.querySelector('.portrait-panel');
  if (!reducedMotion) {
    const restoreFocus = document.activeElement;
    let introTimer;
    const closeIntro = () => {
      if (intro.hidden) return;
      clearTimeout(introTimer);
      intro.hidden = true;
      document.body.classList.remove('intro-open');
      main.inert = false;
      portrait.inert = false;
      const target = restoreFocus && restoreFocus !== document.body ? restoreFocus : main;
      target.focus({preventScroll:true});
    };
    intro.hidden = false;
    document.body.classList.add('intro-open');
    main.inert = true;
    portrait.inert = true;
    intro.focus({preventScroll:true});
    intro.addEventListener('animationend', event => {
      if (event.target === intro && event.animationName === 'intro-curtain') closeIntro();
    });
    intro.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeIntro();
      if (event.key === 'Tab') { event.preventDefault(); intro.focus(); }
    });
    introTimer = window.setTimeout(closeIntro, 2200);
  }
})();
