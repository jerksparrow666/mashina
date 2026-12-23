const category = document.getElementById('category');
const searchInput = document.getElementById('search');
const cards = document.getElementById('cards');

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

async function loadCategories() {
  const list = await getJSON('/api/categories', DEMO_CATEGORIES);
  category.innerHTML = '<option value="">Все категории</option>' +
    list.map(c => `<option value="${c.CategoryID}">${c.CategoryName}</option>`).join('');
}

async function loadServices() {
  const params = new URLSearchParams();
  if (category.value) params.set('categoryId', category.value);
  if (searchInput.value.trim()) params.set('search', searchInput.value.trim());

  const list = await getJSON(
    '/api/services?' + params.toString(),
    demoServices(category.value, searchInput.value.trim())
  );

  cards.innerHTML = list.length
    ? list.map(s => `
        <article class="card">
          <span class="badge">${s.CategoryName}</span>
          <h3>${s.Title}</h3>
          <p>${s.Description || ''}</p>
          <p class="price">${Number(s.Price).toFixed(2)} ₽</p>
          <a class="btn" href="order.html?service=${s.ServiceID}">Записаться</a>
        </article>`).join('')
    : '<p>Ничего не найдено.</p>';
}

category.addEventListener('change', loadServices);
searchInput.addEventListener('input', loadServices);

loadCategories()
  .then(loadServices)
  .catch(e => { cards.innerHTML = `<p>Ошибка загрузки: ${e.message}</p>`; });
