const express = require('express');
const app = express();

const logger = require('./middleware/logger');
const courseRoutes = require('./routes/courseRoutes');

app.set('view engine', 'ejs');
app.set('views', './views');

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.use(logger);

app.get('/', (req, res) => {
    res.redirect('/courses');
});

app.use('/courses', courseRoutes);

// 404 для несуществующих маршрутов
app.use((req, res) => {
    res.status(404).render('404', { url: req.originalUrl });
});

// общая ошибка (без stack trace)
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).render('error');
});

app.listen(3000, () => {
    console.log('Сервер запущен: http://localhost:3000');
});