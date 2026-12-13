# Lab 02 — Express REST API

REST API для книг и авторов.

## Структура
- `controllers/` — bookController, authorController
- `models/` — данные в памяти
- `routes/` — bookRoutes, authorRoutes
- `middleware/logger.js`

## Запуск
```bash
npm install
node app.js
```

Сервер: http://localhost:3000

### Примеры
- `GET /api/books`
- `GET /api/authors`
- `GET /api/statistics`
