const { Teacher } = require('../models');

function validateTeacher(req, res, next) {
    const { name, email, department, academicDegree } = req.body;
    const errors = [];
    if (!name || !name.trim()) errors.push('Имя обязательно');
    if (!email || !email.trim()) errors.push('Email обязателен');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.push('Некорректный формат email');
    if (!department || !department.trim()) errors.push('Кафедра обязательна');
    if (!academicDegree || !academicDegree.trim()) errors.push('Учёная степень обязательна');

    if (!errors.length) return next();
    const teacher = { id: req.params.id, name, email, department, academicDegree };
    res.status(400).render(req.params.id ? 'teachers/edit' : 'teachers/create', { errors, teacher });
}

async function validateCourse(req, res, next) {
    try {
        const { title, credits, semester, description, teacherId } = req.body;
        const errors = [];
        if (!title || !title.trim()) errors.push('Название обязательно');
        const c = Number(credits);
        if (credits === '' || !Number.isInteger(c) || c <= 0) errors.push('Кредиты должны быть положительным целым числом');
        const s = Number(semester);
        if (semester === '' || !Number.isInteger(s) || s < 1 || s > 8) errors.push('Семестр от 1 до 8');
        if (!description || !description.trim()) errors.push('Описание обязательно');

        const tid = Number(teacherId);
        if (!teacherId || !Number.isInteger(tid) || !(await Teacher.findByPk(tid))) {
            errors.push('Выбранный преподаватель не существует');
        }

        if (!errors.length) return next();
        const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
        const course = { id: req.params.id, title, credits, semester, description, teacherId };
        res.status(400).render(req.params.id ? 'courses/edit' : 'courses/create', { errors, course, teachers });
    } catch (err) { next(err); }
}

module.exports = { validateTeacher, validateCourse };