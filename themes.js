// The Seminar Library
(() => {
  const section = document.getElementById('themes');
  if (!section || !window.St || !window.St.PageFlip) return;

  const themes = [
    { number: 'Theme I', title: 'National integration in the digital era', description: 'Digital connectivity, public infrastructure, Centre–State coordination, regional development and integrated national planning.', image: 'images/photo6.png', alt: 'Digital infrastructure and secure data systems' },
    { number: 'Theme II', title: 'Data sovereignty and India’s strategic interests', description: 'Data ownership, localisation, cross-border flows, the Digital Personal Data Protection framework, sovereign cloud and critical infrastructure security.', image: 'images/photo7.png', alt: 'Secure digital infrastructure' },
    { number: 'Theme III', title: 'Digital transformation of Indian PSUs', description: 'ERP, AI-driven decisions, Industry 4.0, energy, mining, banking, railways, ports and GIS-based resource management.', image: 'images/photo8.png', alt: 'Public sector energy infrastructure' },
    { number: 'Theme IV', title: 'Indigenous technology and digital self-reliance', description: 'Indian software, AI and language models, domestic data centres, open source, blockchain and startup opportunities.', image: 'images/photo9.png', alt: 'Indian data centre technology' },
    { number: 'Theme V', title: 'Data-driven governance and resource management', description: 'Geospatial databases, mapping of land, water, forests and minerals, asset monitoring, climate resilience and disaster management.', image: 'images/photo10.png', alt: 'Infrastructure and resource management' },
    { number: 'Theme VI', title: 'Public-private partnership and collaboration', description: 'PSU and technology company models, academic research, startup incubation, CSR-supported digital inclusion and a national innovation framework.', image: 'images/photo11.png', alt: 'Technology partnership and public infrastructure' }
  ];

  const books = Array.from(section.querySelectorAll('.theme-book'));
  const dialog = document.getElementById('theme-book-dialog');
  const openBook = dialog.querySelector('.open-book');
  const pageFlipHost = document.getElementById('theme-pageflip');
  const previousButton = dialog.querySelector('.theme-prev');
  const nextButton = dialog.querySelector('.theme-next');
  const closeButton = dialog.querySelector('.theme-close');
  const muteButton = dialog.querySelector('.theme-mute');
  const counter = dialog.querySelector('.theme-page-counter');
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let pageFlip = null;
  let opener = null;
  let busy = false;
  let resizeTimer = null;
  let audioContext = null;
  let soundEnabled = false;

  function getAudioContext() {
    if (!audioContext) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      audioContext = new AudioContext();
    }
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }

  function playPageTurnSound() {
    if (!soundEnabled) return;
    const context = getAudioContext();
    if (!context) return;

    const duration = 0.14;
    const start = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(180, start);
    oscillator.frequency.exponentialRampToValueAtTime(70, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function updateMuteButton() {
    muteButton.setAttribute('aria-pressed', String(soundEnabled));
    muteButton.setAttribute('aria-label', soundEnabled ? 'Turn page-turn sound off' : 'Turn page-turn sound on');
    muteButton.textContent = soundEnabled ? 'Sound on' : 'Sound off';
  }

  function buildPages() {
    const pages = [];
    const cover = document.createElement('div');
    cover.className = 'flip-page flip-cover';
    cover.dataset.density = 'hard';
    cover.innerHTML = '<div class="flip-cover-face"><span>SAIARD</span><strong>Thematic areas</strong><small>National Seminar on Data Sovereignty and Indian PSUs</small></div>';
    pages.push(cover);

    themes.forEach((theme) => {
      const imagePage = document.createElement('div');
      imagePage.className = 'flip-page flip-theme-image';
      imagePage.innerHTML = `<img src="${theme.image}" alt="${theme.alt}"><span class="flip-page-label">${theme.number}</span>`;
      pages.push(imagePage);

      const textPage = document.createElement('div');
      textPage.className = 'flip-page flip-theme-text';
      textPage.innerHTML = `<span class="flip-page-label">${theme.number}</span><h3>${theme.title}</h3><p>${theme.description || 'Theme description coming soon.'}</p><div class="flip-page-mark">SAIARD <i></i></div>`;
      pages.push(textPage);
    });

    const back = document.createElement('div');
    back.className = 'flip-page flip-cover flip-back';
    back.dataset.density = 'hard';
    back.innerHTML = '<div class="flip-cover-face"><strong>Themes complete</strong><small>SAIARD Research Group</small></div>';
    pages.push(back);
    pageFlipHost.replaceChildren(...pages);
  }

  function createPageFlip() {
    pageFlip = new St.PageFlip(pageFlipHost, {
      width: 410,
      height: 520,
      size: 'stretch',
      minWidth: 300,
      maxWidth: 520,
      minHeight: 420,
      maxHeight: 520,
      showCover: true,
      usePortrait: true,
      startZIndex: 20,
      autoSize: false,
      maxShadowOpacity: 0.55,
      drawShadow: true,
      flippingTime: motionQuery.matches ? 1 : 900,
      swipeDistance: 24,
      clickEventForward: true,
      useMouseEvents: true,
      mobileScrollSupport: true
    });
    pageFlip.loadFromHTML(pageFlipHost.querySelectorAll('.flip-page'));
  }

  function updateCounter() {
    if (!pageFlip) return;
    const page = pageFlip.getCurrentPageIndex();
    const themeNumber = page <= 0 ? 1 : Math.min(themes.length, Math.max(1, Math.ceil(page / 2)));
    counter.textContent = `${themeNumber} / ${themes.length}`;
  }

  function updateControls() {
    if (!pageFlip) return;
    previousButton.disabled = pageFlip.getCurrentPageIndex() <= 0;
    nextButton.disabled = pageFlip.getCurrentPageIndex() >= pageFlip.getPageCount() - 1;
  }

  async function animateBook(frames) {
    if (motionQuery.matches || !openBook.animate) return;
    await openBook.animate(frames, {
      duration: 850,
      easing: 'cubic-bezier(.22,.75,.18,1)',
      fill: 'forwards'
    }).finished.catch(() => undefined);
  }

  async function openTheme(index, sourceBook) {
    if (busy) return;
    busy = true;
    opener = sourceBook;
    sourceBook.classList.add('is-opening');
    dialog.hidden = false;
    document.body.style.overflow = 'hidden';

    if (!pageFlip) {
      createPageFlip();
      pageFlip.on('flip', () => {
        updateCounter();
        updateControls();
        playPageTurnSound();
      });
    }

    const target = openBook.getBoundingClientRect();
    const source = sourceBook.getBoundingClientRect();
    const scaleX = Math.max(.12, source.width / target.width);
    const scaleY = Math.max(.12, source.height / target.height);
    const dx = (source.left + source.width / 2) - (target.left + target.width / 2);
    const dy = (source.top + source.height / 2) - (target.top + target.height / 2);
    await animateBook([
      { transform: `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY}) rotateX(7deg)`, opacity: .35 },
      { transform: 'translate(0, 0) scale(1) rotateX(0deg)', opacity: 1 }
    ]);
    openBook.style.transform = '';
    openBook.style.opacity = '';
    pageFlip.turnToPage(index * 2 + 1);
    updateCounter();
    updateControls();
    closeButton.focus();
    busy = false;
  }

  async function closeTheme() {
    if (dialog.hidden || busy) return;
    busy = true;
    if (opener) {
      const target = openBook.getBoundingClientRect();
      const source = opener.getBoundingClientRect();
      const scaleX = Math.max(.12, source.width / target.width);
      const scaleY = Math.max(.12, source.height / target.height);
      const dx = (source.left + source.width / 2) - (target.left + target.width / 2);
      const dy = (source.top + source.height / 2) - (target.top + target.height / 2);
      await animateBook([
        { transform: 'translate(0, 0) scale(1) rotateX(0deg)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY}) rotateX(7deg)`, opacity: .35 }
      ]);
    }
    dialog.hidden = true;
    openBook.style.transform = '';
    openBook.style.opacity = '';
    document.body.style.overflow = '';
    books.forEach((book) => book.classList.remove('is-opening'));
    if (opener) opener.focus();
    busy = false;
  }

  buildPages();
  pageFlip = null;

  books.forEach((book, index) => book.addEventListener('click', () => openTheme(index, book)));
  previousButton.addEventListener('click', () => pageFlip.flipPrev('top'));
  nextButton.addEventListener('click', () => pageFlip.flipNext('top'));
  closeButton.addEventListener('click', closeTheme);
  dialog.querySelector('[data-close-theme]').addEventListener('click', closeTheme);
  muteButton.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    updateMuteButton();
    if (soundEnabled) {
      getAudioContext();
      playPageTurnSound();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (dialog.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeTheme();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      pageFlip.flipNext('top');
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      pageFlip.flipPrev('top');
    } else if (event.key === 'Tab') {
      const controls = [previousButton, closeButton, nextButton].filter((control) => !control.disabled);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (pageFlip) pageFlip.update();
    }, 100);
  });
})();
