const { Op } = require('sequelize');
const { sequelize, Course, Teacher } = require('../models');

function parseId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function notFound(req, res) {
    return res.status(404).render('404', { url: req.originalUrl });
}

// превращает ошибки Sequelize в понятные сообщения, для остальных возвращает null
function getErrors(error) {
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
        return error.errors.map(e => e.message);
    }
    if (error.name === 'SequelizeForeignKeyConstraintError') {
        return ['Выбранный преподаватель не существует'];
    }
    return null;
}

async function getAllCourses(req, res, next) {
    try {
        const { search, semester, teacherId } = req.query;
        const where = {};

        if (search) {
            where.title = { [Op.iLike]: `%${search}%` };
        }
        if (parseId(semester)) {
            where.semester = Number(semester);
        }
        if (parseId(teacherId)) {
            where.teacherId = Number(teacherId);
        }

        const courses = await Course.findAll({
            where,
            include: Teacher,
            order: [['id', 'ASC']]
        });
        const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });

        res.render('courses/index', { courses, teachers, search, semester, teacherId });
    } catch (error) {
        next(error);
    }
}

async function getCourseById(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return notFound(req, res);

        const course = await Course.findByPk(id, { include: Teacher });
        if (!course) return notFound(req, res);

        res.render('courses/details', { course });
    } catch (error) {
        next(error);
    }
}

async function showCreateForm(req, res, next) {
    try {
        const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
        res.render('courses/create', { errors: [], course: {}, teachers });
    } catch (error) {
        next(error);
    }
}

async function createCourse(req, res, next) {
    try {
        const { title, credits, semester, description, teacherId } = req.body;

        await Course.create({
            title: title.trim(),
            credits: Number(credits),
            semester: Number(semester),
            description: description.trim(),
            teacherId: Number(teacherId)
        });

        res.redirect('/courses');
    } catch (error) {
        const errors = getErrors(error);
        if (errors) {
            const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
            return res.status(400).render('courses/create', { errors, course: req.body, teachers });
        }
        next(error);
    }
}

async function showEditForm(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return notFound(req, res);

        const course = await Course.findByPk(id);
        if (!course) return notFound(req, res);

        const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
        res.render('courses/edit', { course, errors: [], teachers });
    } catch (error) {
        next(error);
    }
}

async function updateCourse(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return notFound(req, res);

        const course = await Course.findByPk(id);
        if (!course) return notFound(req, res);

        const { title, credits, semester, description, teacherId } = req.body;

        await course.update({
            title: title.trim(),
            credits: Number(credits),
            semester: Number(semester),
            description: description.trim(),
            teacherId: Number(teacherId)
        });

        res.redirect('/courses');
    } catch (error) {
        const errors = getErrors(error);
        if (errors) {
            const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
            const course = { id: req.params.id, ...req.body };
            return res.status(400).render('courses/edit', { errors, course, teachers });
        }
        next(error);
    }
}

async function deleteCourse(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return notFound(req, res);

        const course = await Course.findByPk(id);
        if (!course) return notFound(req, res);

        await course.destroy();
        res.redirect('/courses');
    } catch (error) {
        next(error);
    }
}

async function getStatistics(req, res, next) {
    try {
        const totalTeachers = await Teacher.count();
        const totalCourses = await Course.count();

        const bySemester = await Course.findAll({
            attributes: ['semester', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
            group: ['semester'],
            order: [['semester', 'ASC']],
            raw: true
        });

        const byTeacher = await Teacher.findAll({
            attributes: ['id', 'name', [sequelize.fn('COUNT', sequelize.col('Courses.id')), 'courseCount']],
            include: [{ model: Course, attributes: [] }],
            group: ['Teacher.id'],
            order: [[sequelize.literal('"courseCount"'), 'DESC'], ['name', 'ASC']],
            raw: true
        });

        const topTeacher = byTeacher.length > 0 && Number(byTeacher[0].courseCount) > 0 ? byTeacher[0] : null;

        res.render('statistics', { totalTeachers, totalCourses, bySemester, byTeacher, topTeacher });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAllCourses,
    getCourseById,
    showCreateForm,
    createCourse,
    showEditForm,
    updateCourse,
    deleteCourse,
    getStatistics
};