const { Op } = require('sequelize');
const { Teacher } = require('../models');

async function validateCourse(req, res, next) {
    try {
        const { title, credits, semester, description, teacherId } = req.body;
        const errors = [];

        if (!title || !title.trim()) {
            errors.push('Название дисциплины обязательно');
        }

        const creditsNum = Number(credits);
        if (credits === '' || isNaN(creditsNum) || creditsNum <= 0) {
            errors.push('Количество кредитов должно быть положительным числом');
        }

        const semesterNum = Number(semester);
        if (semester === '' || !Number.isInteger(semesterNum) || semesterNum < 1 || semesterNum > 8) {
            errors.push('Семестр должен находиться в диапазоне от 1 до 8');
        }

        if (!description || !description.trim()) {
            errors.push('Описание обязательно');
        }

        const teacherIdNum = Number(teacherId);
        if (!teacherId || !Number.isInteger(teacherIdNum) || teacherIdNum <= 0) {
            errors.push('Выберите преподавателя');
        } else {
            const teacher = await Teacher.findByPk(teacherIdNum);
            if (!teacher) {
                errors.push('Выбранный преподаватель не существует');
            }
        }

        if (errors.length === 0) {
            return next();
        }

        const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
        const course = { id: req.params.id, ...req.body };
        const view = req.params.id ? 'courses/edit' : 'courses/create';

        res.status(400).render(view, { errors, course, teachers });
    } catch (error) {
        next(error);
    }
}

async function validateTeacher(req, res, next) {
    try {
        const { name, email, department, academicDegree } = req.body;
        const errors = [];

        if (!name || !name.trim()) {
            errors.push('Имя обязательно');
        }

        if (!email || !email.trim()) {
            errors.push('Email обязателен');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            errors.push('Некорректный формат email');
        } else {
            const where = { email: email.trim() };
            if (req.params.id) {
                where.id = { [Op.ne]: Number(req.params.id) };
            }
            const existing = await Teacher.findOne({ where });
            if (existing) {
                errors.push('Преподаватель с таким email уже существует');
            }
        }

        if (!department || !department.trim()) {
            errors.push('Кафедра обязательна');
        }

        if (!academicDegree || !academicDegree.trim()) {
            errors.push('Учёная степень обязательна');
        }

        if (errors.length === 0) {
            return next();
        }

        const teacher = { id: req.params.id, ...req.body };
        const view = req.params.id ? 'teachers/edit' : 'teachers/create';

        res.status(400).render(view, { errors, teacher });
    } catch (error) {
        next(error);
    }
}

module.exports = { validateCourse, validateTeacher };