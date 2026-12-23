const form = document.getElementById('orderForm');
const serviceSelect = document.getElementById('service');
const msg = document.getElementById('msg');
const preset = new URLSearchParams(location.search).get('service');

async function getJSON(url, fallback) {
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(await r.text());
    const data = await r.json();
    return Array.isArray(data) && data.length === 0 ? fallback : data;
  } catch (e) {
    console.warn('API недоступен, показываю демо-данные', e);
    return fallback;
  }
}

function show(text, error = false) {
  msg.textContent = text;
  msg.className = error ? 'msg error' : 'msg';
  msg.hidden = false;
}

async function loadServices() {
  const list = await getJSON('/api/services', DEMO_SERVICES);
  serviceSelect.innerHTML = '<option value="">Выберите услугу</option>' +
    list.map(s => `<option value="${s.ServiceID}">${s.Title}</option>`).join('');
  if (preset) serviceSelect.value = preset;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = {
    serviceId: serviceSelect.value,
    clientName: form.clientName.value.trim(),
    clientPhone: form.clientPhone.value.trim(),
    orderDate: form.orderDate.value,
    comment: form.comment.value.trim()
  };

  if (!data.serviceId || !data.clientName || !data.clientPhone || !data.orderDate) {
    return show('Заполните обязательные поля', true);
  }
  if (!/^\+?[\d\s()\-]{7,20}$/.test(data.clientPhone)) {
    return show('Телефон введён неверно', true);
  }

  const date = new Date(data.orderDate);
  if (isNaN(date.getTime()) || date < new Date(Date.now() - 60000)) {
    return show('Укажите корректную дату в будущем', true);
  }

  try {
    const r = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!r.ok) return show('Ошибка: ' + await r.text(), true);

    show('Заявка сохранена. Спасибо!');
  } catch (e) {
    return show('API недоступен, заявка не сохранена: ' + e.message, true);
  }
  form.reset();
  if (preset) serviceSelect.value = preset;
});

loadServices().catch(e => show('Ошибка загрузки услуг: ' + e.message, true));
