function validateCourse(req, res, next) {
    const { title, teacher, credits, semester, description } = req.body;
    const errors = [];

    if (!title || !title.trim()) {
        errors.push('Название дисциплины обязательно');
    }
    if (!teacher || !teacher.trim()) {
        errors.push('Преподаватель должен быть указан');
    }

    const creditsNum = Number(credits);
    if (credits === '' || isNaN(creditsNum) || creditsNum <= 0) {
        errors.push('Количество кредитов должно быть положительным числом');
    }

    const semesterNum = Number(semester);
    if (semester === '' || !Number.isInteger(semesterNum) || semesterNum < 1 || semesterNum > 8) {
        errors.push('Семестр должен быть целым числом от 1 до 8');
    }

    if (!description || !description.trim()) {
        errors.push('Описание обязательно');
    }

    if (errors.length === 0) {
        return next();
    }

    // сохраняем введённые данные, чтобы форма не очищалась
    const course = { id: req.params.id, title, teacher, credits, semester, description };
    const view = req.params.id ? 'courses/edit' : 'courses/create';

    res.status(400).render(view, { errors, course });
}

module.exports = validateCourse;