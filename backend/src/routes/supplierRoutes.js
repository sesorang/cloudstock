const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', supplierController.list);
router.post('/', authorize('admin', 'staff'), supplierController.create);
router.put('/:id', authorize('admin', 'staff'), supplierController.update);
router.delete('/:id', authorize('admin'), supplierController.remove);

module.exports = router;