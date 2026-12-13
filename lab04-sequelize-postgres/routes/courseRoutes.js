const express = require('express');
const router = express.Router();
const controller = require('../controllers/courseController');
const { validateCourse } = require('../middleware/validateData');

router.get('/', controller.getAllCourses);
router.get('/new', controller.showCreateForm);
router.post('/', validateCourse, controller.createCourse);
router.get('/:id', controller.getCourseById);
router.get('/:id/edit', controller.showEditForm);
router.post('/:id/edit', validateCourse, controller.updateCourse);
router.post('/:id/delete', controller.deleteCourse);

module.exports = router;