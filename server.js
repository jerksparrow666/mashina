const express = require('express');
const sql = require('mssql/msnodesqlv8');
const path = require('path');

const config = {
  connectionString:
    `Driver={ODBC Driver 18 for SQL Server};` +
    `Server=${process.env.DB_SERVER || 'localhost'};` +
    `Database=${process.env.DB_NAME || 'ServiceDB'};` +
    `Trusted_Connection=yes;` +
    `TrustServerCertificate=yes;`
};

const app = express();
let pool;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const wrap = (fn) => (req, res) =>
  Promise.resolve(fn(req, res)).catch((err) => {
    console.error(err);
    res.status(500).json({ error: err.message });
  });

const bad = (res, text) => res.status(400).json({ error: text });

app.get('/api/categories', wrap(async (req, res) => {
  const r = await pool.request()
    .query('SELECT CategoryID, CategoryName FROM dbo.Categories ORDER BY CategoryName');
  res.json(r.recordset);
}));

app.get('/api/statuses', wrap(async (req, res) => {
  const r = await pool.request()
    .query('SELECT StatusID, StatusName FROM dbo.Statuses ORDER BY StatusID');
  res.json(r.recordset);
}));

app.get('/api/services', wrap(async (req, res) => {
  const request = pool.request();
  let query = `
    SELECT s.ServiceID, s.Title, s.Description, s.Price, s.ImageURL, c.CategoryName
    FROM dbo.Services AS s
    INNER JOIN dbo.Categories AS c ON s.CategoryID = c.CategoryID
    WHERE 1 = 1`;

  const categoryId = Number(req.query.categoryId);
  if (Number.isInteger(categoryId) && categoryId > 0) {
    query += ' AND s.CategoryID = @categoryId';
    request.input('categoryId', sql.Int, categoryId);
  }

  const search = String(req.query.search || '').trim();
  if (search) {
    query += ' AND (s.Title LIKE @search OR s.Description LIKE @search)';
    request.input('search', sql.NVarChar(500), `%${search}%`);
  }

  query += ' ORDER BY s.ServiceID';
  const r = await request.query(query);
  res.json(r.recordset);
}));

app.get('/api/orders', wrap(async (req, res) => {
  const r = await pool.request().query(`
    SELECT
      o.OrderID, o.ClientName, o.ClientPhone, o.OrderDate, o.Comment, o.CreatedAt,
      o.ServiceID, o.StatusID,
      s.Title AS ServiceName,
      st.StatusName
    FROM dbo.Orders AS o
    INNER JOIN dbo.Services AS s ON o.ServiceID = s.ServiceID
    INNER JOIN dbo.Statuses AS st ON o.StatusID = st.StatusID
    ORDER BY o.CreatedAt DESC`);
  res.json(r.recordset);
}));

app.post('/api/orders', wrap(async (req, res) => {
  const { serviceId, clientName, clientPhone, orderDate, comment } = req.body || {};

  if (!serviceId || !clientName || !clientPhone || !orderDate) {
    return bad(res, 'Заполните обязательные поля');
  }
  if (!/^\+?[\d\s()\-]{7,20}$/.test(String(clientPhone))) {
    return bad(res, 'Неверный формат телефона');
  }

  const r = await pool.request()
    .input('serviceId', sql.Int, Number(serviceId))
    .input('clientName', sql.NVarChar(100), String(clientName).trim())
    .input('clientPhone', sql.VarChar(20), String(clientPhone).trim())
    .input('orderDate', sql.DateTime, new Date(orderDate))
    .input('comment', sql.NVarChar(500), comment ? String(comment).trim() : null)
    .query(`
      INSERT INTO dbo.Orders (ServiceID, StatusID, ClientName, ClientPhone, OrderDate, Comment)
      VALUES (@serviceId, 1, @clientName, @clientPhone, @orderDate, @comment);
      SELECT SCOPE_IDENTITY() AS id;`);

  res.status(201).json({ id: r.recordset[0].id });
}));

app.patch('/api/orders/:id/status', wrap(async (req, res) => {
  const id = Number(req.params.id);
  const statusId = Number(req.body && req.body.statusId);
  if (!Number.isInteger(id) || !Number.isInteger(statusId) || statusId < 1) {
    return bad(res, 'Неверные данные');
  }

  await pool.request()
    .input('id', sql.Int, id)
    .input('statusId', sql.Int, statusId)
    .query('UPDATE dbo.Orders SET StatusID = @statusId WHERE OrderID = @id');

  res.json({ ok: true });
}));

app.delete('/api/orders/:id', wrap(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return bad(res, 'Неверный id');

  const r = await pool.request()
    .input('id', sql.Int, id)
    .query('DELETE FROM dbo.Orders WHERE OrderID = @id');

  res.json({ deleted: r.rowsAffected[0] });
}));

async function start() {
  pool = await sql.connect(config);
  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => console.log(`Готово: http://localhost:${port}`));
}

start().catch((err) => {
  console.error('Не удалось подключиться к SQL Server:', err.message);
  process.exit(1);
});
