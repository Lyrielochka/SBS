(() => {
  const labels = {
    ru: { motion:'Анимации', close:'Закрыть', view:'Открыть', desk:'Быстрые ссылки', tabs:['Родителям','Учащимся','Учителям'], links:['Поступление','Питание и поддержка','Обращения','Расписание и занятия','Школьная жизнь','Безопасность','Методические материалы','Документы','Контакты'] },
    be: { motion:'Анімацыі', close:'Закрыць', view:'Адкрыць', desk:'Хуткія спасылкі', tabs:['Бацькам','Вучням','Настаўнікам'], links:['Паступленне','Харчаванне і падтрымка','Звароты','Расклад і заняткі','Школьнае жыццё','Бяспека','Метадычныя матэрыялы','Дакументы','Кантакты'] },
    en: { motion:'Animations', close:'Close', view:'Open', desk:'Quick links', tabs:['Parents','Students','Teachers'], links:['Admissions','Meals and support','Enquiries','Timetable and classes','School life','Safety','Teaching resources','Documents','Contacts'] }
  };
  function init() {
    if (!window.__includesDone || document.querySelector('[data-include]') && !window.__siteInitialized) return;
    if (document.documentElement.dataset.schoolDesign) return;
    document.documentElement.dataset.schoolDesign = 'ready';
    const lang = localStorage.getItem('siteLang') || 'ru';
    const text = labels[document.querySelector('.hero') ? lang : 'ru'] || labels.ru;
    const base = document.body.dataset.base || './';
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    function applyMotion() {
      document.documentElement.classList.toggle('motion-off', media.matches);
    }
    media.addEventListener('change', applyMotion);
    applyMotion();

    const diplomas = document.querySelectorAll('.achievement-card:not([aria-hidden="true"])');
    if (diplomas.length) {
      const dialog = document.createElement('dialog');
      dialog.className = 'diploma-dialog';
      dialog.setAttribute('aria-labelledby','diploma-title');
      const header = document.createElement('header');
      const title = document.createElement('h2');
      title.id = 'diploma-title';
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = text.close + ' ×';
      const image = document.createElement('img');
      header.append(title,close);
      dialog.append(header,image);
      document.body.append(dialog);
      let lastFocus;
      close.addEventListener('click',() => dialog.close());
      dialog.addEventListener('click',e => { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener('close',() => { document.body.style.overflow = ''; lastFocus?.focus(); });
      diplomas.forEach(card => {
        const thumbnail = card.querySelector('img');
        if (!thumbnail) return;
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label',text.view + ': ' + thumbnail.alt);
        thumbnail.before(button);
        button.append(thumbnail);
        button.addEventListener('click',() => {
          lastFocus = button;
          image.src = thumbnail.currentSrc || thumbnail.src;
          image.alt = thumbnail.alt;
          title.textContent = card.querySelector('figcaption')?.textContent || thumbnail.alt;
          dialog.showModal();
          document.body.style.overflow = 'hidden';
        });
      });
    }

    // Animate only once in view. Content stays visible if scripting or observers fail.
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-entering');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold:.08 });
      document.querySelectorAll('.directory-heading,.home-news .section__header,.achievement-card,.resource-card,.page-hero').forEach(el => observer.observe(el));
    }
    const menu = document.querySelector('[data-menu-toggle]');
    document.addEventListener('keydown',e => {
      if (e.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') { menu.click(); menu.focus(); }
    });
  }
  document.addEventListener('includes:done',init);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();
