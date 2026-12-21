const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', event => {
  event.preventDefault();

  const fields = new FormData(contactForm);
  const name = fields.get('name').trim();
  const email = fields.get('email').trim();
  const phone = fields.get('phone')?.trim();
  const subject = fields.get('subject').trim();
  const message = fields.get('message').trim().replace(/\r?\n/g, '\r\n');
  const sender = [`ФИО: ${name}`, `Email для ответа: ${email}`];
  if (phone) sender.push(`Телефон: ${phone}`);
  const body = [...sender, '', message].join('\r\n');

  window.location.href = `${contactForm.action}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
