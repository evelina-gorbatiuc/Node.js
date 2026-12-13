const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const { isAuthenticated, isAdmin } = require('../middleware/auth');

router.get('/', teacherController.getAllTeachers);
router.get('/new', isAdmin, teacherController.showCreateForm);
router.get('/:id', teacherController.getTeacherById);

router.post('/', isAdmin, teacherController.createTeacher);
router.get('/:id/edit', isAdmin, teacherController.showEditForm);
router.post('/:id/edit', isAdmin, teacherController.updateTeacher);
router.post('/:id/delete', isAdmin, teacherController.deleteTeacher);

module.exports = router;