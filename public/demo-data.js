const DEMO_CATEGORIES = [
  { CategoryID: 1, CategoryName: 'Диагностика' },
  { CategoryID: 2, CategoryName: 'Ремонт' },
  { CategoryID: 3, CategoryName: 'Обслуживание' }
];

const DEMO_STATUSES = [
  { StatusID: 1, StatusName: 'Новая' },
  { StatusID: 2, StatusName: 'В работе' },
  { StatusID: 3, StatusName: 'Выполнена' },
  { StatusID: 4, StatusName: 'Отменена' }
];

const DEMO_SERVICES = [
  { ServiceID: 1, CategoryID: 1, CategoryName: 'Диагностика', Title: 'Компьютерная диагностика', Description: 'Проверка систем автомобиля и распечатка отчёта.', Price: 1500, ImageURL: null },
  { ServiceID: 2, CategoryID: 1, CategoryName: 'Диагностика', Title: 'Диагностика подвески', Description: 'Проверка ходовой части и углов установки колёс.', Price: 2000, ImageURL: null },
  { ServiceID: 3, CategoryID: 2, CategoryName: 'Ремонт', Title: 'Замена тормозных колодок', Description: 'Замена колодок на передней или задней оси.', Price: 3500, ImageURL: null },
  { ServiceID: 4, CategoryID: 2, CategoryName: 'Ремонт', Title: 'Ремонт двигателя', Description: 'Устранение неисправностей силового агрегата.', Price: 12000, ImageURL: null },
  { ServiceID: 5, CategoryID: 3, CategoryName: 'Обслуживание', Title: 'Замена масла', Description: 'Замена моторного масла и фильтра.', Price: 2500, ImageURL: null },
  { ServiceID: 6, CategoryID: 3, CategoryName: 'Обслуживание', Title: 'Мойка автомобиля', Description: 'Мойка кузова и салона.', Price: 1200, ImageURL: null },
  { ServiceID: 7, CategoryID: 3, CategoryName: 'Обслуживание', Title: 'Замена шин', Description: 'Сезонная перестановка и балансировка колёс.', Price: 3000, ImageURL: null },
  { ServiceID: 8, CategoryID: 2, CategoryName: 'Ремонт', Title: 'Ремонт кондиционера', Description: 'Проверка и заправка системы кондиционирования.', Price: 4500, ImageURL: null }
];

const DEMO_ORDERS = [
  { OrderID: 1, ServiceID: 1, StatusID: 1, ServiceName: 'Компьютерная диагностика', StatusName: 'Новая', ClientName: 'Иванов Иван', ClientPhone: '+79991234567', OrderDate: '2026-12-22T10:00:00', Comment: 'Проверить двигатель', CreatedAt: '2026-12-21T09:00:00' },
  { OrderID: 2, ServiceID: 3, StatusID: 2, ServiceName: 'Замена тормозных колодок', StatusName: 'В работе', ClientName: 'Петров Пётр', ClientPhone: '+79992345678', OrderDate: '2026-12-23T12:30:00', Comment: 'Шум при торможении', CreatedAt: '2026-12-21T10:00:00' },
  { OrderID: 3, ServiceID: 5, StatusID: 3, ServiceName: 'Замена масла', StatusName: 'Выполнена', ClientName: 'Сидоров Сидор', ClientPhone: '+79993456789', OrderDate: '2026-12-19T09:00:00', Comment: 'Плановое ТО', CreatedAt: '2026-12-18T11:00:00' },
  { OrderID: 4, ServiceID: 7, StatusID: 4, ServiceName: 'Замена шин', StatusName: 'Отменена', ClientName: 'Кузнецов Илья', ClientPhone: '+79994567890', OrderDate: '2026-12-24T15:00:00', Comment: 'Перенести на другой день', CreatedAt: '2026-12-20T14:00:00' },
  { OrderID: 5, ServiceID: 6, StatusID: 1, ServiceName: 'Мойка автомобиля', StatusName: 'Новая', ClientName: 'Попова Анна', ClientPhone: '+79995678901', OrderDate: '2026-12-25T11:00:00', Comment: 'Мойка салона', CreatedAt: '2026-12-21T08:30:00' }
];

function demoServices(categoryId, search) {
  const text = String(search || '').toLowerCase().trim();
  return DEMO_SERVICES.filter((s) => {
    const byCategory = !categoryId || s.CategoryID === Number(categoryId);
    const bySearch = !text ||
      s.Title.toLowerCase().includes(text) ||
      String(s.Description || '').toLowerCase().includes(text);
    return byCategory && bySearch;
  });
}
