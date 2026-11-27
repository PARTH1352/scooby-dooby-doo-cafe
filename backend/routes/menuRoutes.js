const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');

router.get('/categories', menuController.getCategories);
router.get('/', menuController.getAllMenu);
router.get('/:id', menuController.getMenuById);

module.exports = router;
