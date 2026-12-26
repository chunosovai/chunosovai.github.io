function initializePortfolioLanguage() {
  const root = document.documentElement;
  const source = root.lang;
  const translated = source === 'ru' ? 'en' : 'ru';
  const links = [...document.querySelectorAll('[data-language]')];
  const labels = [
    ['', element => element.textContent, (element, value) => { element.textContent = value; }],
    ['-alt', element => element.alt, (element, value) => { element.alt = value; }],
    ['-label', element => element.getAttribute('aria-label'), (element, value) => element.setAttribute('aria-label', value)],
    ['-content', element => element.content, (element, value) => { element.content = value; }]
  ].flatMap(([suffix, read, write]) => {
    const attribute = 'data-' + translated + suffix;
    return [...document.querySelectorAll('[' + attribute + ']')].map(element => {
      const original = read(element);
      const translation = element.getAttribute(attribute);
      return language => write(element, language === source ? original : translation);
    });
  });
  const initialUrl = new URL(location.href);
  let language = initialUrl.searchParams.get('lang');
  if (language !== 'ru' && language !== 'en') {
    try { language = localStorage.getItem('portfolio-language'); } catch {}
  }
  if (language !== 'ru' && language !== 'en') language = 'en';

  function apply() {
    root.lang = language;
    labels.forEach(label => label(language));
    for (const link of links) {
      if (link.dataset.language === language) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    try { localStorage.setItem('portfolio-language', language); } catch {}
  }

  function visibleFrame() {
    const center = innerHeight / 2;
    let nearest;
    let distance = Infinity;
    for (const frame of document.querySelectorAll('.film-cover,.contact-card,.case-cover > .export,.film-frame,.stills-grid')) {
      const box = frame.getBoundingClientRect();
      if (!box.height || box.bottom <= 0 || box.top >= innerHeight) continue;
      const gap = Math.max(box.top - center, center - box.bottom, 0);
      if (gap < distance) {
        nearest = frame;
        distance = gap;
      }
      if (gap === 0) break;
    }
    return nearest;
  }

  apply();
  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (link.dataset.language === language) return;

      const frame = visibleFrame();
      const before = frame?.getBoundingClientRect().top;
      const atTop = scrollY === 0;
      language = link.dataset.language;
      const destination = new URL(location.href);
      destination.searchParams.set('lang', language);
      try { history.replaceState(history.state, '', destination); } catch {}
      apply();
      document.dispatchEvent(new Event('portfolio-languagechange'));

      if (!atTop && frame) {
        const delta = frame.getBoundingClientRect().top - before;
        if (Math.abs(delta) > 0.5) {
          root.classList.add('keeping-language-position');
          window.scrollBy({top: delta, behavior: 'instant'});
          requestAnimationFrame(() => root.classList.remove('keeping-language-position'));
        }
      }
    });
  }
  return language;
}
