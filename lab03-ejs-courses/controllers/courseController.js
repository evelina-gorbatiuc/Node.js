const courses = require('../models/courseModel');

function getAllCourses(req, res) {
    const { search, semester } = req.query;
    let result = courses;

    if (search) {
        const s = search.toLowerCase();
        result = result.filter(c =>
            c.title.toLowerCase().includes(s) ||
            c.teacher.toLowerCase().includes(s)
        );
    }

    if (semester) {
        result = result.filter(c => c.semester === Number(semester));
    }

    res.render('courses/index', { courses: result, search, semester });
}

function getCourseById(req, res) {
    const id = parseInt(req.params.id);
    const course = courses.find(c => c.id === id);

    if (!course) {
        return res.status(404).render('404', { url: req.originalUrl });
    }

    res.render('courses/details', { course });
}

function showCreateForm(req, res) {
    res.render('courses/create', { errors: [], course: {} });
}

function createCourse(req, res) {
    const { title, teacher, credits, semester, description } = req.body;
    const newId = courses.length ? Math.max(...courses.map(c => c.id)) + 1 : 1;

    const newCourse = {
        id: newId,
        title: title.trim(),
        teacher: teacher.trim(),
        credits: Number(credits),
        semester: Number(semester),
        description: description.trim()
    };

    courses.push(newCourse);
    res.redirect('/courses');
}

function showEditForm(req, res) {
    const id = parseInt(req.params.id);
    const course = courses.find(c => c.id === id);

    if (!course) {
        return res.status(404).render('404', { url: req.originalUrl });
    }

    res.render('courses/edit', { course, errors: [] });
}

function updateCourse(req, res) {
    const id = parseInt(req.params.id);
    const course = courses.find(c => c.id === id);

    if (!course) {
        return res.status(404).render('404', { url: req.originalUrl });
    }

    const { title, teacher, credits, semester, description } = req.body;

    course.title = title.trim();
    course.teacher = teacher.trim();
    course.credits = Number(credits);
    course.semester = Number(semester);
    course.description = description.trim();

    res.redirect('/courses');
}

function deleteCourse(req, res) {
    const id = parseInt(req.params.id);
    const index = courses.findIndex(c => c.id === id);

    if (index === -1) {
        return res.status(404).render('404', { url: req.originalUrl });
    }

    courses.splice(index, 1);
    res.redirect('/courses');
}

module.exports = {
    getAllCourses,
    getCourseById,
    showCreateForm,
    createCourse,
    showEditForm,
    updateCourse,
    deleteCourse
};