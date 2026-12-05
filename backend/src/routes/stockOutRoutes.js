const express = require('express');
const router = express.Router();
const stockOutController = require('../controllers/stockOutController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/', stockOutController.list);
router.post('/', stockOutController.create);

module.exports = router;