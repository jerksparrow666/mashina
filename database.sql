IF DB_ID(N'ServiceDB') IS NULL
    CREATE DATABASE ServiceDB;
GO

USE ServiceDB;
GO

DROP TABLE IF EXISTS dbo.Orders;
DROP TABLE IF EXISTS dbo.Services;
DROP TABLE IF EXISTS dbo.Statuses;
DROP TABLE IF EXISTS dbo.Categories;
GO

CREATE TABLE dbo.Categories (
    CategoryID   INT IDENTITY(1,1) PRIMARY KEY,
    CategoryName NVARCHAR(100) NOT NULL UNIQUE
);
GO

CREATE TABLE dbo.Services (
    ServiceID   INT IDENTITY(1,1) PRIMARY KEY,
    CategoryID  INT NOT NULL FOREIGN KEY REFERENCES dbo.Categories(CategoryID),
    Title       NVARCHAR(150) NOT NULL,
    Description NVARCHAR(500) NULL,
    Price       DECIMAL(10, 2) NOT NULL CHECK (Price >= 0),
    ImageURL    NVARCHAR(255) NULL
);
GO

CREATE TABLE dbo.Statuses (
    StatusID   INT IDENTITY(1,1) PRIMARY KEY,
    StatusName NVARCHAR(50) NOT NULL UNIQUE
);
GO

CREATE TABLE dbo.Orders (
    OrderID    INT IDENTITY(1,1) PRIMARY KEY,
    ServiceID  INT NOT NULL FOREIGN KEY REFERENCES dbo.Services(ServiceID),
    StatusID   INT NOT NULL DEFAULT 1 FOREIGN KEY REFERENCES dbo.Statuses(StatusID),
    ClientName NVARCHAR(100) NOT NULL,
    ClientPhone VARCHAR(20) NOT NULL,
    OrderDate  DATETIME NOT NULL,
    Comment    NVARCHAR(500) NULL,
    CreatedAt  DATETIME NOT NULL DEFAULT GETDATE()
);
GO

INSERT INTO dbo.Statuses (StatusName) VALUES
    (N'Новая'),
    (N'В работе'),
    (N'Выполнена'),
    (N'Отменена');
GO

INSERT INTO dbo.Categories (CategoryName) VALUES
    (N'Диагностика'),
    (N'Ремонт'),
    (N'Обслуживание');
GO

INSERT INTO dbo.Services (CategoryID, Title, Description, Price, ImageURL) VALUES
    (1, N'Компьютерная диагностика', N'Проверка систем автомобиля и распечатка отчёта.', 1500.00, NULL),
    (1, N'Диагностика подвески', N'Проверка ходовой части и углов установки колёс.', 2000.00, NULL),
    (2, N'Замена тормозных колодок', N'Замена колодок на передней или задней оси.', 3500.00, NULL),
    (2, N'Ремонт двигателя', N'Устранение неисправностей силового агрегата.', 12000.00, NULL),
    (3, N'Замена масла', N'Замена моторного масла и фильтра.', 2500.00, NULL),
    (3, N'Мойка автомобиля', N'Мойка кузова и салона.', 1200.00, NULL),
    (3, N'Замена шин', N'Сезонная перестановка и балансировка колёс.', 3000.00, NULL),
    (2, N'Ремонт кондиционера', N'Проверка и заправка системы кондиционирования.', 4500.00, NULL);
GO

INSERT INTO dbo.Orders (ServiceID, StatusID, ClientName, ClientPhone, OrderDate, Comment) VALUES
    (1, 1, N'Иванов Иван',   '+79991234567', '2026-12-22T10:00:00', N'Проверить двигатель'),
    (3, 2, N'Петров Пётр',   '+79992345678', '2026-12-23T12:30:00', N'Шум при торможении'),
    (5, 3, N'Сидоров Сидор', '+79993456789', '2026-12-19T09:00:00', N'Плановое ТО'),
    (7, 4, N'Кузнецов Илья', '+79994567890', '2026-12-24T15:00:00', N'Перенести на другой день'),
    (6, 1, N'Попова Анна',   '+79995678901', '2026-12-25T11:00:00', N'Мойка салона');
GO

-- SELECT
--     o.OrderID,
--     s.Title AS ServiceName,
--     st.StatusName,
--     o.ClientName,
--     o.OrderDate
-- FROM dbo.Orders AS o
-- INNER JOIN dbo.Services AS s ON o.ServiceID = s.ServiceID
-- INNER JOIN dbo.Statuses AS st ON o.StatusID = st.StatusID;

-- SELECT s.ServiceID, s.Title, s.Price
-- FROM dbo.Services AS s
-- WHERE s.CategoryID = 1;

-- UPDATE dbo.Orders SET StatusID = 2 WHERE OrderID = 1;
