require('dotenv').config();
const express = require('express');
const app = express();

const { sequelize } = require('./models');
const logger = require('./middleware/logger');
const courseRoutes = require('./routes/courseRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const { getStatistics } = require('./controllers/courseController');

app.set('view engine', 'ejs');
app.set('views', './views');
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(logger);

app.get('/', (req, res) => res.redirect('/courses'));
app.get('/statistics', getStatistics);
app.use('/courses', courseRoutes);
app.use('/teachers', teacherRoutes);

app.use((req, res) => res.status(404).render('404', { url: req.originalUrl }));
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).render('error', { message: null });
});

async function start() {
    try {
        await sequelize.authenticate();
        console.log('Database connection established');
        await sequelize.sync();
        app.listen(process.env.PORT || 3000, () =>
            console.log(`Сервер запущен: http://localhost:${process.env.PORT || 3000}`));
    } catch (err) {
        console.error('Не удалось подключиться к PostgreSQL:', err.message);
    }
}
start();