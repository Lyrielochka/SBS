(() => {
  const select = document.getElementById('tt-class');
  const content = document.getElementById('tt-content');
  const status = document.getElementById('tt-status');
  let data, day = new Date().getDay();
  day = day >= 1 && day <= 5 ? day - 1 : 'week';
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function render() {
    const entry = data.classes.find(item => item.id === select.value);
    content.replaceChildren();
    document.querySelectorAll('#tt-days button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.day === String(day))));
    document.getElementById('tt-shift').textContent = entry?.shift === 2 ? 'Вторая смена · с 13:50' : 'Первая смена · с 08:00';
    if (!entry) {
      content.className = '';
      status.textContent = `${select.value}-е классы · вторая смена`;
      const box = el('div','tt-empty');
      box.append(el('span','tt-eyebrow','Скоро здесь'),el('h3','', 'Расписание готовится'),el('p','', 'Добавим занятия второй смены чуть позже.'));
      content.append(box); return;
    }
    status.textContent = `${entry.label} · ${day === 'week' ? 'Вся неделя' : data.days[day]}`;
    content.className = day === 'week' ? 'tt-week' : 'tt-single';
    const indices = day === 'week' ? [0,1,2,3,4] : [day];
    indices.forEach(index => {
      const section = el('section','tt-day');
      const heading = el('div','tt-day-heading');
      heading.append(el('h3','tt-day-title',data.days[index]), el('span','tt-day-index',String(index+1).padStart(2,'0')));
      section.append(heading);
      const list = el('ol','tt-lessons');
      const lessons = entry.days[index].filter(item => item.groups.some(Boolean));
      const summary = el('div','tt-day-summary');
      summary.append(el('span','',`${lessons.length} ${lessons.length === 1 ? 'занятие' : lessons.length >= 2 && lessons.length <= 4 ? 'занятия' : 'занятий'}`));
      const timedLessons = lessons.filter(item => item.time);
      if (timedLessons.length) summary.append(el('span','',`${timedLessons[0].time.split(' - ')[0]} — ${timedLessons.at(-1).time.split(' - ')[1]}`));
      section.append(summary);
      lessons.forEach(item => {
        const row = el('li','tt-lesson');
        const number = el('span','tt-number',String(item.number).padStart(2,'0'));
        const details = el('div','tt-details');
        const groups = item.groups;
        if (groups.length === 2 && groups[0] !== groups[1]) {
          groups.forEach((value,i) => details.append(el('small','tt-group',`Группа ${i+1}`), el('div','tt-subject',value || 'Не указано в расписании')));
        } else details.append(el('div','tt-subject',groups[0]));
        if (item.number === 0) details.prepend(el('small','tt-group','Нулевой урок'));
        row.append(number, details, el('span','tt-time',item.time ? item.time.replace(/\s*-\s*/g,'–') : 'Время не указано'));
        list.append(row);
      });
      section.append(list);
      if (!lessons.length) section.append(el('p','tt-note','Занятия в исходном расписании не указаны.'));
      content.append(section);
    });
  }
  const dialog = document.getElementById('tt-bells-dialog');
  const opener = document.getElementById('tt-bells-open');
  opener.addEventListener('click', () => { dialog.showModal(); document.body.classList.add('tt-modal-open'); });
  dialog.querySelector('.tt-dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }
  });
  dialog.addEventListener('close', () => { document.body.classList.remove('tt-modal-open'); opener.focus(); });
  fetch('../data/timetable.json?v=20261110-3').then(response => { if (!response.ok) throw Error('schedule'); return response.json(); }).then(result => {
    data = result;
    [5,6,7,8,9,10,11].forEach(grade => {
      const group = el('optgroup'); group.label = `${grade}-е классы`;
      const entries = data.classes.filter(item => item.id.startsWith(String(grade)));
      if (!entries.length) entries.push({id:String(grade),label:`${grade}-е классы · вторая смена · позже`});
      entries.forEach(item => { const option = el('option','',item.label); option.value = item.id; group.append(option); });
      select.append(group);
    });
    try {
      const saved = localStorage.getItem('schoolClass');
      const value = saved === '6' || saved === '8' ? saved + 'А' : saved;
      if ([...select.options].some(option => option.value === value)) select.value = value;
    } catch {}
    ['Вся неделя',...data.days].forEach((name,i) => {
      const button = el('button','',name); button.type = 'button'; button.dataset.day = i === 0 ? 'week' : String(i-1);
      button.addEventListener('click',() => { day = i === 0 ? 'week' : i-1; render(); });
      document.getElementById('tt-days').append(button);
    });
    select.addEventListener('change',() => { try { localStorage.setItem('schoolClass',select.value); } catch {} render(); });
    document.getElementById('tt-controls').hidden = false;
    render();
  }).catch(() => { status.textContent = 'Не удалось загрузить расписание. Попробуйте обновить страницу.'; });
})();
