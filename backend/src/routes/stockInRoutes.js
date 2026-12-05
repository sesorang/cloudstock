const express = require('express');
const router = express.Router();
const stockInController = require('../controllers/stockInController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', stockInController.list);
router.post('/', stockInController.create);

module.exports = router;