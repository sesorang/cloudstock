const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', categoryController.list);
router.post('/', authorize('admin', 'staff'), categoryController.create);
router.put('/:id', authorize('admin', 'staff'), categoryController.update);
router.delete('/:id', authorize('admin'), categoryController.remove);

module.exports = router;