const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', productController.list);
router.get('/:id', productController.getOne);
router.post('/', authorize('admin', 'staff'), productController.create);
router.put('/:id', authorize('admin', 'staff'), productController.update);
router.delete('/:id', authorize('admin'), productController.remove);

module.exports = router;