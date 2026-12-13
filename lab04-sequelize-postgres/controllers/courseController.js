const { Op, fn, col, literal } = require('sequelize');
const { Course, Teacher } = require('../models');

const notFound = (req, res) =>
    res.status(404).render('404', { url: req.originalUrl });

async function findCourse(req, withTeacher) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return null;
    return Course.findByPk(id, withTeacher ? { include: Teacher } : {});
}

async function getAllCourses(req, res, next) {
    try {
        const { search, teacherId, semester } = req.query;
        const where = {};

        if (search && search.trim()) {
            where.title = { [Op.iLike]: `%${search.trim()}%` };
        }
        if (teacherId && Number.isInteger(Number(teacherId))) {
            where.teacherId = Number(teacherId);
        }
        if (semester && Number.isInteger(Number(semester))) {
            where.semester = Number(semester);
        }

        const courses = await Course.findAll({
            where,
            include: Teacher,
            order: [['id', 'ASC']]
        });
        const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });

        res.render('courses/index', { courses, teachers, search, teacherId, semester });
    } catch (err) { next(err); }
}

async function getCourseById(req, res, next) {
    try {
        const course = await findCourse(req, true);
        if (!course) return notFound(req, res);
        res.render('courses/details', { course });
    } catch (err) { next(err); }
}

async function showCreateForm(req, res, next) {
    try {
        const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
        res.render('courses/create', { errors: [], course: {}, teachers });
    } catch (err) { next(err); }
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
    } catch (err) { next(err); }
}

async function showEditForm(req, res, next) {
    try {
        const course = await findCourse(req);
        if (!course) return notFound(req, res);
        const teachers = await Teacher.findAll({ order: [['name', 'ASC']] });
        res.render('courses/edit', { course, teachers, errors: [] });
    } catch (err) { next(err); }
}

async function updateCourse(req, res, next) {
    try {
        const course = await findCourse(req);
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
    } catch (err) { next(err); }
}

async function deleteCourse(req, res, next) {
    try {
        const course = await findCourse(req);
        if (!course) return notFound(req, res);
        await course.destroy();
        res.redirect('/courses');
    } catch (err) { next(err); }
}

async function getStatistics(req, res, next) {
    try {
        const totalTeachers = await Teacher.count();
        const totalCourses = await Course.count();

        const bySemester = await Course.findAll({
            attributes: ['semester', [fn('COUNT', col('id')), 'count']],
            group: ['semester'],
            order: [['semester', 'ASC']],
            raw: true
        });

        const byTeacher = await Teacher.findAll({
            attributes: ['id', 'name', [fn('COUNT', col('Courses.id')), 'coursesCount']],
            include: { model: Course, attributes: [] },
            group: ['Teacher.id'],
            order: [[literal('"coursesCount"'), 'DESC']],
            raw: true
        });

        const top = byTeacher.length && Number(byTeacher[0].coursesCount) > 0
            ? byTeacher[0]
            : null;

        res.render('statistics', { totalTeachers, totalCourses, bySemester, byTeacher, top });
    } catch (err) { next(err); }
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