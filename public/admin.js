const rows = document.getElementById('rows');
let statuses = [];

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

function formatDate(value) {
  return new Date(value).toLocaleString('ru-RU');
}

async function loadStatuses() {
  statuses = await getJSON('/api/statuses', DEMO_STATUSES);
}

async function loadOrders() {
  const orders = await getJSON('/api/orders', DEMO_ORDERS);

  rows.innerHTML = orders.length
    ? orders.map(o => `
        <tr>
          <td>${o.OrderID}</td>
          <td>${o.ServiceName}</td>
          <td>${o.ClientName}</td>
          <td>${o.ClientPhone}</td>
          <td>${formatDate(o.OrderDate)}</td>
          <td>
            <select data-id="${o.OrderID}" class="status-select">
              ${statuses.map(s => `<option value="${s.StatusID}" ${s.StatusID === o.StatusID ? 'selected' : ''}>${s.StatusName}</option>`).join('')}
            </select>
          </td>
          <td>${o.Comment || ''}</td>
          <td><button class="link" data-delete="${o.OrderID}">Удалить</button></td>
        </tr>`).join('')
    : '<tr><td colspan="8">Заявок нет</td></tr>';

  rows.querySelectorAll('.status-select').forEach(select => {
    select.addEventListener('change', async () => {
      try {
        await fetch(`/api/orders/${select.dataset.id}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ statusId: select.value })
        });
      } catch (e) {
        console.warn('API недоступен, статус не сохранён', e);
      }
      loadOrders();
    });
  });

  rows.querySelectorAll('[data-delete]').forEach(button => {
    button.addEventListener('click', async () => {
      if (!confirm('Удалить заявку?')) return;
      try {
        await fetch(`/api/orders/${button.dataset.delete}`, { method: 'DELETE' });
      } catch (e) {
        console.warn('API недоступен, заявка не удалена', e);
      }
      loadOrders();
    });
  });
}

loadStatuses()
  .then(loadOrders)
  .catch(e => { rows.innerHTML = `<tr><td colspan="8">Ошибка: ${e.message}</td></tr>`; });
