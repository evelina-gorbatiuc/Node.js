# Lab 05 — Authentication

Расширение Lab 04: регистрация, вход, сессии, защита маршрутов.

## Добавлено
- Модель `User`
- `bcrypt` для паролей
- `express-session`
- Middleware `auth.js`
- Страницы login / register / profile
- Страница 403

## Настройка
```bash
cp .env.example .env
npm install
node app.js
```

После регистрации можно входить и работать с защищёнными страницами.
