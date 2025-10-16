const express = require('express');
const { body } = require('express-validator');
const OrderController = require('../controllers/order.controller');
const verifyToken = require('../middlewares/auth');
const checkRole = require('../middlewares/checkRole');
const validateRequest = require('../middlewares/validator');

const router = express.Router();

// Middleware para proteger todas las rutas
router.use(verifyToken);

// Validaciones para la creación de órdenes
const orderValidations = [
  body('products')
    .isArray()
    .withMessage('Los productos deben ser un arreglo')
    .notEmpty()
    .withMessage('El arreglo de productos no puede estar vacío'),
  body('products.*.productId')
    .isInt({ min: 1 })
    .withMessage('El ID del producto debe ser un número entero positivo'),
  body('products.*.quantity')
    .isInt({ min: 1 })
    .withMessage('La cantidad debe ser un número entero positivo'),
  validateRequest
];

// Rutas para clientes
router.post('/', orderValidations, OrderController.createOrder);
router.get('/history', OrderController.getUserOrders);
router.get('/:id', OrderController.getOrderDetails);

// Rutas para administradores
router.get('/admin/all', checkRole(['admin']), OrderController.getAllOrders);

module.exports = router;