// Mobile menu
const menu = document.getElementById('menu'), nav = document.getElementById('nav');
menu.onclick = () => menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
nav.onclick = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); };

// Countdown to 29 January 2027, India time
const target = new Date('2027-01-29T00:00:00+05:30');
function tick() {
  const t = Math.max(0, target - Date.now()) / 1000;
  const v = { d: t / 86400, h: t / 3600 % 24, m: t / 60 % 60, s: t % 60 };
  for (const k in v) document.getElementById(k).textContent = Math.floor(v[k]);
}
tick(); setInterval(tick, 1000);


// National Data Grid
(() => {
  const section = document.getElementById('sectors');
  if (!section) return;

  const nodes = Array.from(section.querySelectorAll('.sector-node'));
  const lineGroup = document.getElementById('sector-lines');
  const pulseGroup = document.getElementById('sector-pulses');
  const title = document.getElementById('sector-detail-title');
  const text = document.getElementById('sector-detail-text');
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = 0;

  const ns = 'http://www.w3.org/2000/svg';
  const centers = nodes.map((_, i) => {
    const angle = (-90 + i * 36) * Math.PI / 180;
    return { x: 310 + Math.cos(angle) * 225, y: 310 + Math.sin(angle) * 225 };
  });

  nodes.forEach((node, i) => {
    node.style.setProperty('--node-x', `${centers[i].x / 620 * 100}%`);
    node.style.setProperty('--node-y', `${centers[i].y / 620 * 100}%`);

    const angle = (-90 + i * 36) * Math.PI / 180;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const line = document.createElementNS(ns, 'line');
    line.id = `sector-line-${i}`;
    line.classList.add('grid-line');
    line.setAttribute('x1', (310 + dx * 92).toFixed(2));
    line.setAttribute('y1', (310 + dy * 92).toFixed(2));
    line.setAttribute('x2', (310 + dx * 196).toFixed(2));
    line.setAttribute('y2', (310 + dy * 196).toFixed(2));
    lineGroup.appendChild(line);
  });

  function createPulses() {
    pulseGroup.replaceChildren();
    if (motionQuery.matches) return;

    centers.forEach((point, i) => {
      ['saffron', 'green'].forEach((color, pulseIndex) => {
        const circle = document.createElementNS(ns, 'circle');
        circle.classList.add('sector-pulse', color);
        circle.setAttribute('r', '3');
        circle.dataset.line = String(i);

        const animate = document.createElementNS(ns, 'animateMotion');
        animate.setAttribute('dur', '3.2s');
        animate.setAttribute('repeatCount', 'indefinite');
        animate.setAttribute('begin', `${pulseIndex * 1.6}s`);
        animate.setAttribute('rotate', 'auto');

        const mpath = document.createElementNS(ns, 'mpath');
        mpath.setAttribute('href', `#sector-line-${i}`);
        animate.appendChild(mpath);
        circle.appendChild(animate);
        pulseGroup.appendChild(circle);
      });
    });
  }

  function selectSector(index) {
    activeIndex = index;
    nodes.forEach((node, i) => node.setAttribute('aria-pressed', i === index ? 'true' : 'false'));

    title.textContent = nodes[index].querySelector('.node-name').textContent;
    text.textContent = nodes[index].querySelector('.node-description').textContent;

    lineGroup.querySelectorAll('.grid-line').forEach((line, i) => {
      line.classList.toggle('is-active', i === index);
    });
    pulseGroup.querySelectorAll('.sector-pulse').forEach((pulse) => {
      const isActive = pulse.dataset.line === String(index);
      pulse.classList.toggle('is-active', isActive);
      const animate = pulse.querySelector('animateMotion');
      if (animate) animate.setAttribute('dur', isActive ? '1.15s' : '3.2s');
    });
  }

  nodes.forEach((node, index) => {
    node.addEventListener('pointerenter', () => selectSector(index));
    node.addEventListener('focus', () => selectSector(index));
    node.addEventListener('click', () => {
      selectSector(index);
    });
  });

  createPulses();
  selectSector(0);

  motionQuery.addEventListener('change', () => {
    createPulses();
  });
})();

// Outcomes pathway reveal
(() => {
  const outcomes = document.querySelector('.outcomes-section');
  if (!outcomes) return;
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    outcomes.classList.add('is-visible');
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      outcomes.classList.add('is-visible');
      observer.disconnect();
    }
  }, { threshold: 0.15 });
  observer.observe(outcomes);
})();

// Footer reveal
(() => {
  const footer = document.querySelector('footer');
  if (!footer) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    footer.classList.add('is-visible');
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      footer.classList.add('is-visible');
      observer.disconnect();
    }
  }, { threshold: 0.2 });
  observer.observe(footer);
})();

/* Legacy Themes implementation (replaced by themes.js)
(() => {
  const section = document.getElementById('themes');
  if (!section) return;

  const themes = [
    {
      number: 'Theme I',
      title: 'National integration in the digital era',
      description: 'Digital connectivity, public infrastructure, Centre–State coordination, regional development and integrated national planning.',
      image: 'images/photo6.png',
      alt: 'Digital infrastructure and secure data systems'
    },
    {
      number: 'Theme II',
      title: 'Data sovereignty and India’s strategic interests',
      description: 'Data ownership, localisation, cross-border flows, the Digital Personal Data Protection framework, sovereign cloud and critical infrastructure security.',
      image: 'images/photo7.png',
      alt: 'Secure digital infrastructure'
    },
    {
      number: 'Theme III',
      title: 'Digital transformation of Indian PSUs',
      description: 'ERP, AI-driven decisions, Industry 4.0, energy, mining, banking, railways, ports and GIS-based resource management.',
      image: 'images/photo8.png',
      alt: 'Public sector energy infrastructure'
    },
    {
      number: 'Theme IV',
      title: 'Indigenous technology and digital self-reliance',
      description: 'Indian software, AI and language models, domestic data centres, open source, blockchain and startup opportunities.',
      image: 'images/photo9.png',
      alt: 'Indian data centre technology'
    },
    {
      number: 'Theme V',
      title: 'Data-driven governance and resource management',
      description: 'Geospatial databases, mapping of land, water, forests and minerals, asset monitoring, climate resilience and disaster management.',
      image: 'images/photo10.png',
      alt: 'Infrastructure and resource management'
    },
    {
      number: 'Theme VI',
      title: 'Public-private partnership and collaboration',
      description: 'PSU and technology company models, academic research, startup incubation, CSR-supported digital inclusion and a national innovation framework.',
      image: 'images/photo11.png',
      alt: 'Technology partnership and public infrastructure'
    }
  ];

  const books = Array.from(section.querySelectorAll('.theme-book'));
  const dialog = document.getElementById('theme-book-dialog');
  const openBook = dialog.querySelector('.open-book');
  const number = document.getElementById('theme-dialog-number');
  const title = document.getElementById('theme-dialog-title');
  const description = document.getElementById('theme-dialog-description');
  const mobileNumber = document.getElementById('theme-dialog-mobile-number');
  const mobileTitle = document.getElementById('theme-dialog-mobile-title');
  const themeImage = document.getElementById('theme-dialog-image');
  const themeKeywords = document.querySelector('.theme-keywords');
  const closeButton = dialog.querySelector('.theme-close');
  const previousButton = dialog.querySelector('.theme-prev');
  const nextButton = dialog.querySelector('.theme-next');
  const pageTurn = dialog.querySelector('.theme-page-turn');
  const turnFront = pageTurn.querySelector('.turn-page-front');
  const turnBack = pageTurn.querySelector('.turn-page-back');
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = 0;
  let opener = null;
  let pageTimer = null;
  let busy = false;
  let pointerStart = null;
  let mobilePage = 0;

  function animationDuration(ms) {
    return motionQuery.matches ? 0 : ms;
  }

  function animate(element, frames, options) {
    if (motionQuery.matches || !element.animate) {
      element.style.transform = frames[frames.length - 1].transform || '';
      return Promise.resolve();
    }
    return element.animate(frames, options).finished.catch(() => undefined);
  }

  function setTheme(index) {
    activeIndex = (index + themes.length) % themes.length;
    const theme = themes[activeIndex];
    number.textContent = theme.number;
    title.textContent = theme.title;
    description.textContent = theme.description || 'Theme description coming soon.';
    mobileNumber.textContent = theme.number;
    mobileTitle.textContent = theme.title;
    themeImage.src = theme.image;
    themeImage.alt = theme.alt;
    const keywords = theme.title.toLowerCase().includes('data')
      ? ['Data', 'Governance', 'Security']
      : theme.title.toLowerCase().includes('technology')
        ? ['Technology', 'Innovation', 'Self-reliance']
        : theme.title.toLowerCase().includes('partnership')
          ? ['Partnership', 'Research', 'Innovation']
          : ['Strategy', 'Integration', 'Transformation'];
    themeKeywords.replaceChildren(...keywords.map((label) => {
      const chip = document.createElement('span');
      chip.textContent = label;
      return chip;
    }));
    mobilePage = 0;
    openBook.classList.toggle('mobile-page-right', false);
  }

  function fillTurn(direction, nextIndex) {
    const theme = themes[nextIndex];
    const frontNumber = turnFront.querySelector('.turn-number');
    const frontTitle = turnFront.querySelector('.turn-title');
    const frontDescription = turnFront.querySelector('.turn-description');
    const backNumber = turnBack.querySelector('.turn-number');
    const backTitle = turnBack.querySelector('.turn-title');
    const backDescription = turnBack.querySelector('.turn-description');
    frontNumber.textContent = theme.number;
    frontTitle.textContent = theme.title;
    frontDescription.textContent = theme.description || 'Theme description coming soon.';
    backNumber.textContent = theme.number;
    backTitle.textContent = theme.title;
    backDescription.textContent = theme.description || 'Theme description coming soon.';
    pageTurn.dataset.direction = direction > 0 ? 'next' : 'previous';
  }

  async function openTheme(index, sourceBook) {
    if (busy) return;
    busy = true;
    opener = sourceBook;
    setTheme(index);
    sourceBook.classList.add('is-opening');
    dialog.hidden = false;
    openBook.classList.toggle('mobile-open', innerWidth < 700);
    openBook.classList.add('is-cover-closed');
    openBook.style.visibility = 'visible';
    openBook.style.opacity = '1';
    document.body.style.overflow = 'hidden';

    const target = openBook.getBoundingClientRect();
    const source = sourceBook.getBoundingClientRect();
    const scaleX = Math.max(.16, source.width / target.width);
    const scaleY = Math.max(.16, source.height / target.height);
    const dx = (source.left + source.width / 2) - (target.left + target.width / 2);
    const dy = (source.top + source.height / 2) - (target.top + target.height / 2);
    openBook.style.transformOrigin = 'center';
    await animate(openBook, [
    { transform: `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY}) rotateX(7deg) rotateY(-12deg)`, opacity: .45 },
    { transform: 'translate(0, 0) scale(1) rotateX(0deg) rotateY(0deg)', opacity: 1 }
    ], { duration: animationDuration(850), easing: 'cubic-bezier(.22,.75,.18,1)', fill: 'forwards' });
    openBook.getAnimations().forEach((animation) => animation.cancel());
    openBook.style.transform = '';
    openBook.style.opacity = '';
    openBook.classList.remove('is-cover-closed');
    openBook.classList.add('is-cover-open');
    await new Promise((resolve) => setTimeout(resolve, animationDuration(900)));
    closeButton.focus();
    busy = false;
  }

  async function closeTheme() {
    if (dialog.hidden || busy) return;
    busy = true;
    if (pageTimer) {
      clearTimeout(pageTimer);
      pageTimer = null;
    }
    previousButton.disabled = false;
    nextButton.disabled = false;
    openBook.classList.remove('is-cover-open');
    openBook.classList.add('is-cover-closed');
    await new Promise((resolve) => setTimeout(resolve, animationDuration(900)));

    if (opener) {
    const target = openBook.getBoundingClientRect();
    const source = opener.getBoundingClientRect();
    const scaleX = Math.max(.16, source.width / target.width);
    const scaleY = Math.max(.16, source.height / target.height);
    const dx = (source.left + source.width / 2) - (target.left + target.width / 2);
    const dy = (source.top + source.height / 2) - (target.top + target.height / 2);
    await animate(openBook, [
      { transform: 'translate(0, 0) scale(1) rotateX(0deg) rotateY(0deg)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY}) rotateX(7deg) rotateY(-12deg)`, opacity: .45 }
    ], { duration: animationDuration(850), easing: 'cubic-bezier(.22,.75,.18,1)', fill: 'forwards' });
    openBook.getAnimations().forEach((animation) => animation.cancel());
    }

    dialog.hidden = true;
    openBook.classList.remove('mobile-open', 'mobile-page-right', 'turn-next', 'turn-prev', 'is-turning', 'is-cover-open', 'is-cover-closed');
    openBook.style.transform = '';
    openBook.style.opacity = '';
    openBook.style.visibility = '';
    document.body.style.overflow = '';
    books.forEach((book) => book.classList.remove('is-opening'));
    if (opener) opener.focus();
    busy = false;
  }

  async function turnPage(direction) {
    if (pageTimer || busy) return;
    const mobile = innerWidth < 700;
    if (mobile) {
    if (direction > 0 && mobilePage === 0) {
      mobilePage = 1;
      openBook.classList.add('mobile-page-right');
      return;
    }
    if (direction < 0 && mobilePage === 1) {
      mobilePage = 0;
      openBook.classList.remove('mobile-page-right');
      return;
    }
    }

    const nextIndex = (activeIndex + direction + themes.length) % themes.length;
    busy = true;
    openBook.classList.remove('turn-next', 'turn-prev', 'is-turning');
    void openBook.offsetWidth;

    fillTurn(direction, nextIndex);
    previousButton.disabled = true;
    nextButton.disabled = true;
    openBook.classList.add('is-turning');
    requestAnimationFrame(() => openBook.classList.add(direction > 0 ? 'turn-next' : 'turn-prev'));
    await new Promise((resolve) => {
    pageTimer = setTimeout(resolve, animationDuration(720));
    });
    pageTimer = null;
    if (!dialog.hidden) {
      setTheme(nextIndex);
      openBook.classList.remove('turn-next', 'turn-prev', 'is-turning');
      previousButton.disabled = false;
      nextButton.disabled = false;
    }
    busy = false;
  }

  books.forEach((book, index) => {
    book.addEventListener('click', () => openTheme(index, book));
  });

  closeButton.addEventListener('click', closeTheme);
  previousButton.addEventListener('click', () => turnPage(-1));
  nextButton.addEventListener('click', () => turnPage(1));
  dialog.querySelector('[data-close-theme]').addEventListener('click', closeTheme);

  openBook.addEventListener('pointerdown', (event) => {
    if (event.target.closest('button')) return;
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });
  openBook.addEventListener('pointerup', (event) => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) turnPage(dx < 0 ? 1 : -1);
  });
  openBook.addEventListener('pointercancel', () => { pointerStart = null; });

  document.addEventListener('keydown', (event) => {
    if (dialog.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeTheme();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      turnPage(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      turnPage(-1);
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
    if (!dialog.hidden) {
      openBook.classList.toggle('mobile-open', innerWidth < 700);
      openBook.classList.toggle('mobile-page-right', innerWidth < 700 && mobilePage === 1);
    }
  });
})();
*/