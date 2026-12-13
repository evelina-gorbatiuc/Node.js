const express = require('express');
const router = express.Router();
const c = require('../controllers/teacherController');
const { validateTeacher } = require('../middleware/validateData');

router.get('/', c.getAll);
router.get('/new', c.showCreateForm);
router.post('/', validateTeacher, c.create);
router.get('/:id', c.getById);
router.get('/:id/edit', c.showEditForm);
router.post('/:id/edit', validateTeacher, c.update);
router.post('/:id/delete', c.remove);

module.exports = router;