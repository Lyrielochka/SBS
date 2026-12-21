(() => {
  const input = document.getElementById('teacherSearch');
  const reset = document.getElementById('teacherReset');
  const count = document.getElementById('teacherCount');
  const empty = document.getElementById('teacherEmpty');
  const filters = [...document.querySelectorAll('[data-directory-filter]')];
  const normalize = value => value.toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const categories = [...document.querySelectorAll('.directory-category')].map(section => ({
    section,
    groups: [...section.querySelectorAll('[data-teachers-group]')].map(card => {
      const subject = card.querySelector('h3').textContent;
      return {
        card,
        teachers: [...card.querySelectorAll('[data-teacher]')].map(row => ({
          row,
          searchable: normalize(subject + ' ' + row.querySelector('.teacher-details').textContent)
        }))
      };
    })
  }));
  let category = 'all';

  function update() {
    const words = normalize(input.value).split(' ').filter(Boolean);
    let matches = 0;
    for (const { section, groups } of categories) {
      const selected = category === 'all' || section.dataset.category === category;
      let sectionMatches = 0;
      for (const { card, teachers } of groups) {
        let groupMatches = 0;
        for (const { row, searchable } of teachers) {
          const visible = selected && words.every(word => searchable.includes(word));
          row.hidden = !visible;
          if (visible) groupMatches++;
        }
        card.hidden = groupMatches === 0;
        sectionMatches += groupMatches;
      }
      section.hidden = sectionMatches === 0;
      matches += sectionMatches;
    }
    count.textContent = `Показано: ${matches}`;
    empty.hidden = matches > 0;
    reset.hidden = !input.value && category === 'all';
    for (const filter of filters) {
      filter.setAttribute('aria-pressed', String(filter.dataset.directoryFilter === category));
    }
  }

  input.addEventListener('input', update);
  for (const filter of filters) {
    filter.addEventListener('click', () => {
      category = filter.dataset.directoryFilter;
      update();
    });
  }
  reset.addEventListener('click', () => {
    input.value = '';
    category = 'all';
    update();
    input.focus();
  });
  document.querySelector('.directory-tools').hidden = false;
  update();
})();
