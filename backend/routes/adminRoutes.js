const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, requireAdmin } = require('../middleware/authMiddleware');

// All /api/admin/* routes require a valid JWT with role === 'admin'
router.use(authenticateToken, requireAdmin);

router.get('/stats', adminController.getDashboardStats);

// Menu CRUD
router.post('/menu', adminController.createMenuItem);
router.put('/menu/:id', adminController.updateMenuItem);
router.delete('/menu/:id', adminController.deleteMenuItem);

// Orders
router.get('/orders', adminController.getAllOrders);
router.put('/orders/:id/status', adminController.updateOrderStatus);

// Reservations
router.get('/reservations', adminController.getAllReservations);
router.put('/reservations/:id/status', adminController.updateReservationStatus);

// Customers & Contact Messages
router.get('/customers', adminController.getAllCustomers);
router.get('/messages', adminController.getAllMessages);
router.put('/messages/:id/read', adminController.markMessageRead);
router.delete('/messages/:id', adminController.deleteMessage);

module.exports = router;
