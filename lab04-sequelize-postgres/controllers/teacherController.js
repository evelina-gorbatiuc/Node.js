const { Teacher, Course } = require('../models');

const notFound = (req, res) => res.status(404).render('404', { url: req.originalUrl });

function sequelizeErrors(err) {
    if (err.name === 'SequelizeUniqueConstraintError') return ['Преподаватель с таким email уже существует'];
    if (err.name === 'SequelizeValidationError') return err.errors.map(e => e.message);
    return null;
}

async function findTeacher(req, include) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return null;
    return Teacher.findByPk(id, include ? { include: Course } : {});
}

async function getAll(req, res, next) {
    try {
        const teachers = await Teacher.findAll({ include: Course, order: [['id', 'ASC']] });
        res.render('teachers/index', { teachers });
    } catch (err) { next(err); }
}

function showCreateForm(req, res) {
    res.render('teachers/create', { errors: [], teacher: {} });
}

async function create(req, res, next) {
    try {
        const { name, email, department, academicDegree } = req.body;
        await Teacher.create({ name: name.trim(), email: email.trim(), department: department.trim(), academicDegree: academicDegree.trim() });
        res.redirect('/teachers');
    } catch (err) {
        const errors = sequelizeErrors(err);
        if (errors) return res.status(400).render('teachers/create', { errors, teacher: req.body });
        next(err);
    }
}

async function getById(req, res, next) {
    try {
        const teacher = await findTeacher(req, true);
        if (!teacher) return notFound(req, res);
        res.render('teachers/details', { teacher });   // курсы: teacher.Courses
    } catch (err) { next(err); }
}

async function showEditForm(req, res, next) {
    try {
        const teacher = await findTeacher(req);
        if (!teacher) return notFound(req, res);
        res.render('teachers/edit', { teacher, errors: [] });
    } catch (err) { next(err); }
}

async function update(req, res, next) {
    try {
        const teacher = await findTeacher(req);
        if (!teacher) return notFound(req, res);
        const { name, email, department, academicDegree } = req.body;
        await teacher.update({ name: name.trim(), email: email.trim(), department: department.trim(), academicDegree: academicDegree.trim() });
        res.redirect('/teachers');
    } catch (err) {
        const errors = sequelizeErrors(err);
        if (errors) return res.status(400).render('teachers/edit', { errors, teacher: { id: req.params.id, ...req.body } });
        next(err);
    }
}

async function remove(req, res, next) {
    try {
        const teacher = await findTeacher(req);
        if (!teacher) return notFound(req, res);

        const count = await Course.count({ where: { teacherId: teacher.id } });
        if (count > 0) {
            const teachers = await Teacher.findAll({ include: Course, order: [['id', 'ASC']] });
            return res.status(400).render('teachers/index', {
                teachers,
                error: 'Невозможно удалить преподавателя, у которого есть курсы'
            });
        }

        await teacher.destroy();
        res.redirect('/teachers');
    } catch (err) { next(err); }
}

module.exports = { getAll, showCreateForm, create, getById, showEditForm, update, remove };