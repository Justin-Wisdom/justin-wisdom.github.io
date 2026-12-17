(() => {
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const languageKey = 'academic-homepage-language';
  const toggle = $('.language-switch');
  const dialog = $('dialog');
  const links = all('nav a');
  const sections = links.map(a => $(a.hash));
  const menu = $('.menu');
  const marquee = $('.collaboration-marquee');
  const marqueeToggle = $('.marquee-toggle');
  const email = $('.contact-row a').textContent.trim();
  const translations = [];
  for (const [key, attribute] of [['zh', null], ['label', 'aria-label'], ['alt', 'alt']]) {
    for (const el of all(`[data-${key}]`)) {
      const english = attribute ? el.getAttribute(attribute) : el.textContent;
      translations.push(zh => {
        const text = zh ? el.dataset[key] : english;
        if (attribute) el.setAttribute(attribute, text);
        else el.textContent = text;
      });
    }
  }
  let chinese = false;
  function renderLanguage(zh) {
    chinese = zh;
    document.documentElement.lang = zh ? 'zh-CN' : 'en';
    document.title = zh ? '唐雨涵 · Yuhan Tang' : 'Yuhan Tang · 唐雨涵';
    translations.forEach(update => update(zh));
    const label = toggle.querySelector('span');
    label.lang = zh ? 'en' : 'zh-CN';
    label.textContent = zh ? 'English' : '中文';
    toggle.setAttribute('aria-label', zh ? 'Switch to English' : '切换到中文');
    const paused = marqueeToggle.getAttribute('aria-pressed') === 'true';
    marqueeToggle.querySelector('span').textContent = zh ? (paused ? '继续滚动' : '暂停滚动') : (paused ? 'Resume scrolling' : 'Pause scrolling');
    updateNavigation();
  }
  toggle.addEventListener('click', () => {
    renderLanguage(!chinese);
    try { localStorage.setItem(languageKey, chinese ? 'zh' : 'en'); } catch { /* Private browsing. */ }
  });
  marqueeToggle.addEventListener('click', () => {
    const paused = marqueeToggle.getAttribute('aria-pressed') !== 'true';
    marqueeToggle.setAttribute('aria-pressed', String(paused));
    marquee.classList.toggle('paused', paused);
    renderLanguage(chinese);
  });

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    $('nav').classList.toggle('open', open);
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', e => { if (!e.target.closest('.menu')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  function updateNavigation() {
    $('header').classList.toggle('scrolled', scrollY > 8);
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const threshold = $('header').offsetHeight + 32;
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= threshold) current = i;
    });
    // On tall screens, the last two anchors can share the same scroll position.
    if (bottom) {
      const target = links.findIndex(a => a.hash === location.hash);
      current = target >= 0 && sections[target].getBoundingClientRect().top >= $('header').offsetHeight - 1
        ? target : links.length - 1;
    }
    links.forEach((a, i) => {
      if (i === current) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  let pending = false;
  function refresh() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; updateNavigation(); });
  }
  addEventListener('scroll', refresh, {passive: true});
  addEventListener('resize', refresh);
  addEventListener('hashchange', refresh);
  all('details').forEach(paper => paper.addEventListener('toggle', refresh));
  try { chinese = localStorage.getItem(languageKey) === 'zh'; } catch { /* Language switching still works. */ }
  renderLanguage(chinese);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('arrived');
        observer.unobserve(entry.target);
      }
    }, {rootMargin: '0px 0px -4% 0px'});
    all('.paper, .institutions li, .school, .awards li').forEach(el => observer.observe(el));
  }

  $('[data-contact]').addEventListener('click', event => {
    if (!dialog.showModal) return;
    event.preventDefault();
    dialog.showModal();
  });
  $('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  all('[data-copy]').forEach(button => {
    const tip = button.querySelector('.tip');
    tip.setAttribute('role', 'status');
    let timer;
    button.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(email); }
      catch { window.prompt(chinese ? '请手动复制邮箱地址：' : 'Copy email address:', email); return; }
      tip.textContent = chinese ? '已复制' : 'Copied!';
      button.classList.add('copied');
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.classList.remove('copied');
        tip.textContent = chinese ? '复制邮箱' : 'Copy email';
      }, 1800);
    });
  });
})();
