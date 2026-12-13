const bcrypt = require('bcrypt');
const { User } = require('../models');

// Показать форму регистрации
exports.showRegister = (req, res) => {
    res.render('auth/register', {
        title: 'Регистрация',
        errors: [],
        old: {}
    });
};

// Обработка регистрации
exports.register = async (req, res) => {
    try {
        const { name, email, password, passwordConfirm } = req.body;
        const errors = [];

        // Простые проверки (позже заменим на express-validator)
        if (!name || name.trim().length < 2) {
            errors.push('Имя должно содержать минимум 2 символа');
        }
        if (!email) {
            errors.push('Email обязателен');
        }
        if (!password || password.length < 6) {
            errors.push('Пароль должен содержать минимум 6 символов');
        }
        if (password !== passwordConfirm) {
            errors.push('Пароли не совпадают');
        }

        // Проверка, существует ли уже такой email
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            errors.push('Пользователь с таким email уже существует');
        }

        if (errors.length > 0) {
            return res.render('auth/register', {
                title: 'Регистрация',
                errors,
                old: { name, email }
            });
        }

        // Хешируем пароль
        const hashedPassword = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS) || 10);

        // Создаём пользователя
        await User.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            role: 'user'          // всегда user
        });

        // После регистрации перенаправляем на страницу входа
        res.redirect('/login');
    } catch (error) {
        console.error(error);
        res.status(500).render('error');
    }
};

// Показать форму входа
exports.showLogin = (req, res) => {
    res.render('auth/login', {
        title: 'Вход',
        error: null
    });
};

// Обработка входа
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Ищем пользователя
        const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });

        // Общее сообщение (не говорим, email или пароль неправильный)
        if (!user) {
            return res.render('auth/login', {
                title: 'Вход',
                error: 'Неверный email или пароль'
            });
        }

        // Сравниваем пароль
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.render('auth/login', {
                title: 'Вход',
                error: 'Неверный email или пароль'
            });
        }

        // Сохраняем пользователя в сессию (БЕЗ пароля!)
        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        // Обновляем время последнего входа
        user.lastLogin = new Date();
        await user.save();

        res.redirect('/profile');
    } catch (error) {
        console.error(error);
        res.status(500).render('error');
    }
};

// Выход
exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error(err);
        }
        res.redirect('/login');
    });
};

// Профиль
exports.profile = async (req, res) => {
    try {
        const user = await User.findByPk(req.session.user.id);
        
        if (!user) {
            return res.redirect('/login');
        }

        res.render('profile', {
            title: 'Профиль',
            user
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error');
    }
};