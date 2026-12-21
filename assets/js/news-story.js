(() => {
  document.addEventListener('news:ready', ({ detail: { item } }) => {
    const article = document.getElementById('newsPost');
    if (!article || article.dataset.storyReady) return;
    article.dataset.storyReady = 'true';
    const meta = document.getElementById('storyMeta');
    const time = document.createElement('time');
    time.dateTime = item.date;
    const date = new Date(item.date);
    time.textContent = Number.isNaN(date.valueOf()) ? '' : date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Moscow' });
    meta.replaceChildren(time);
    article.querySelector(':scope > header')?.remove();
    const content = article.querySelector('.article__content');
    const source = content.querySelector('.telegram-source');
    const pictures = [...content.querySelectorAll('.telegram-media img, .history-gallery img, :scope > img')];
    const aside = document.createElement('aside');
    aside.className = 'story-aside';
    aside.setAttribute('aria-label', 'Информация о публикации');
    const label = document.createElement('p');
    label.className = 'story-aside-label';
    label.textContent = 'О публикации';
    aside.append(label);
    if (source) aside.append(source);
    if (pictures.length) {
      const count = document.createElement('p');
      count.className = 'story-photo-count';
      count.textContent = `Фотографий: ${pictures.length}.`;
      aside.append(count);
    }
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'story-copy';
    copy.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M15 8V4H4v11h4"/></svg><span>Скопировать ссылку</span>';
    const status = document.createElement('p');
    status.className = 'story-copy-status';
    status.setAttribute('role', 'status');
    copy.addEventListener('click', async () => {
      const url = new URL(location.href);
      url.hash = '';
      try {
        await navigator.clipboard.writeText(url.href);
        status.textContent = 'Ссылка скопирована';
      } catch {
        status.textContent = 'Скопируйте адрес из поля:';
        const input = document.createElement('input');
        input.className = 'story-copy-fallback';
        input.readOnly = true;
        input.value = url.href;
        input.setAttribute('aria-label', 'Ссылка на публикацию');
        status.append(input);
        input.focus();
        input.select();
      }
    });
    aside.append(copy, status);
    const back = article.querySelector(':scope > a');
    const body = document.createElement('div');
    body.className = 'story-body';
    body.append(aside, content);
    article.append(body);
    if (back) {
      const bottom = document.createElement('footer');
      bottom.className = 'story-bottom';
      bottom.append(back);
      article.append(bottom);
    }

    pictures.forEach((image, index) => {
      let figure = image.closest('figure');
      if (!figure) { figure = document.createElement('figure'); image.before(figure); figure.append(image); }
      const frame = document.createElement('div');
      frame.className = 'story-image-frame';
      image.before(frame);
      frame.append(image);
      if (!figure.querySelector('figcaption')) {
        const caption = document.createElement('figcaption');
        caption.className = 'story-image-caption';
        const number = document.createElement('span');
        number.textContent = `Фото ${String(index + 1).padStart(2, '0')} / ${String(pictures.length).padStart(2, '0')}`;
        const context = document.createElement('span');
        context.textContent = 'Урицкая средняя школа';
        caption.append(number, context);
        figure.append(caption);
      }
      if (index === 0) {
        figure.classList.add('story-cover');
        article.prepend(figure);
        image.loading = 'eager';
        image.fetchPriority = 'high';
      }
    });
    content.querySelectorAll('.telegram-media, .history-gallery').forEach(group => { if (!group.children.length) group.remove(); });
  });
})();
