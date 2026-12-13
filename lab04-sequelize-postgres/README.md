# Lab 04 — Sequelize + PostgreSQL

Курсы и преподаватели с реальной БД.

## Технологии
- Express + EJS
- Sequelize + PostgreSQL
- Docker Compose
- Morgan logger

## Настройка
```bash
cp .env.example .env
# заполни DB_* и PORT

docker compose up -d   # если используешь Docker
npm install
node app.js
```

## Маршруты
- `/courses` — CRUD курсов
- `/teachers` — CRUD преподавателей
- `/statistics` — статистика
