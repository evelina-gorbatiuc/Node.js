require('dotenv').config();
const express = require('express');
const session = require('express-session');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');

const app = express();

const { sequelize } = require('./models');
const logger = require('./middleware/logger');
const courseRoutes = require('./routes/courseRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const authRoutes = require('./routes/authRoutes');
const courseController = require('./controllers/courseController');
const { isAuthenticated } = require('./middleware/auth');

app.set('view engine', 'ejs');
app.set('views', './views');

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// ===== Сессии =====
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60
    }
}));

// Текущий пользователь во всех шаблонах
app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    next();
});

// ===== Логирование =====
app.use(morgan('dev'));

const accessLogStream = fs.createWriteStream(
    path.join(__dirname, 'logs', 'requests.log'),
    { flags: 'a' }
);
app.use(morgan(':method :url | :status | :response-time ms | :date[clf]', {
    stream: accessLogStream
}));

app.use(logger);

app.get('/', (req, res) => {
    res.redirect('/courses');
});

app.use('/', authRoutes);
app.use('/courses', courseRoutes);
app.use('/teachers', teacherRoutes);
app.get('/statistics', isAuthenticated, courseController.getStatistics);

// 404
app.use((req, res) => {
    res.status(404).render('404', { url: req.originalUrl });
});

// Ошибки
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).render('error');
});

async function start() {
    try {
        await sequelize.authenticate();
        console.log('Database connection established');

        await sequelize.sync();

        const port = process.env.PORT || 3000;
        app.listen(port, () => {
            console.log(`Сервер запущен: http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Не удалось подключиться к базе данных. Проверьте, что PostgreSQL запущен и данные в .env верны.');
        console.error(error.message);
    }
}

start();