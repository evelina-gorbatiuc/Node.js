const { Teacher, Course } = require('../models');

function parseId(value) {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function notFound(req, res) {
    return res.status(404).render('404', { url: req.originalUrl });
}

function getErrors(error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
        return ['Преподаватель с таким email уже существует'];
    }
    if (error.name === 'SequelizeValidationError') {
        return error.errors.map(e => e.message);
    }
    return null;
}

async function renderIndex(res, status, error) {
    const teachers = await Teacher.findAll({
        include: Course,
        order: [['name', 'ASC']]
    });
    res.status(status).render('teachers/index', { teachers, error });
}

async function getAllTeachers(req, res, next) {
    try {
        await renderIndex(res, 200, null);
    } catch (error) {
        next(error);
    }
}

async function getTeacherById(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return notFound(req, res);

        const teacher = await Teacher.findByPk(id, { include: Course });
        if (!teacher) return notFound(req, res);

        res.render('teachers/details', { teacher });
    } catch (error) {
        next(error);
    }
}

function showCreateForm(req, res) {
    res.render('teachers/create', { errors: [], teacher: {} });
}

async function createTeacher(req, res, next) {
    try {
        const { name, email, department, academicDegree } = req.body;

        await Teacher.create({
            name: name.trim(),
            email: email.trim(),
            department: department.trim(),
            academicDegree: academicDegree.trim()
        });

        res.redirect('/teachers');
    } catch (error) {
        const errors = getErrors(error);
        if (errors) {
            return res.status(400).render('teachers/create', { errors, teacher: req.body });
        }
        next(error);
    }
}

async function showEditForm(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return notFound(req, res);

        const teacher = await Teacher.findByPk(id);
        if (!teacher) return notFound(req, res);

        res.render('teachers/edit', { teacher, errors: [] });
    } catch (error) {
        next(error);
    }
}

async function updateTeacher(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return notFound(req, res);

        const teacher = await Teacher.findByPk(id);
        if (!teacher) return notFound(req, res);

        const { name, email, department, academicDegree } = req.body;

        await teacher.update({
            name: name.trim(),
            email: email.trim(),
            department: department.trim(),
            academicDegree: academicDegree.trim()
        });

        res.redirect('/teachers');
    } catch (error) {
        const errors = getErrors(error);
        if (errors) {
            const teacher = { id: req.params.id, ...req.body };
            return res.status(400).render('teachers/edit', { errors, teacher });
        }
        next(error);
    }
}

async function deleteTeacher(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return notFound(req, res);

        const teacher = await Teacher.findByPk(id);
        if (!teacher) return notFound(req, res);

        const coursesCount = await Course.count({ where: { teacherId: id } });
        if (coursesCount > 0) {
            return await renderIndex(res, 400, 'Невозможно удалить преподавателя, у которого есть курсы');
        }

        await teacher.destroy();
        res.redirect('/teachers');
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAllTeachers,
    getTeacherById,
    showCreateForm,
    createTeacher,
    showEditForm,
    updateTeacher,
    deleteTeacher
};