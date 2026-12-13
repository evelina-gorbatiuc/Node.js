const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

router.get('/', courseController.getAllCourses);
router.get('/new', isAdmin, courseController.showCreateForm);
router.get('/:id', courseController.getCourseById);

router.post('/', isAdmin, courseController.createCourse);
router.get('/:id/edit', isAdmin, courseController.showEditForm);
router.post('/:id/edit', isAdmin, courseController.updateCourse);
router.post('/:id/delete', isAdmin, courseController.deleteCourse);

module.exports = router;