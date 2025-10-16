const express = require('express');
const { body } = require('express-validator');
const ProductController = require('../controllers/product.controller');
const verifyToken = require('../middlewares/auth');
const checkRole = require('../middlewares/checkRole');
const validateRequest = require('../middlewares/validator');

const router = express.Router();

// Middleware para proteger todas las rutas
router.use(verifyToken);
router.use(checkRole(['admin']));

// Validaciones comunes para productos
const productValidations = [
  body('lotNumber')
    .notEmpty()
    .withMessage('El número de lote es requerido')
    .isString()
    .withMessage('El número de lote debe ser un texto'),
  body('name')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isString()
    .withMessage('El nombre debe ser un texto'),
  body('price')
    .notEmpty()
    .withMessage('El precio es requerido')
    .isFloat({ min: 0 })
    .withMessage('El precio debe ser un número positivo'),
  body('quantity')
    .notEmpty()
    .withMessage('La cantidad es requerida')
    .isInt({ min: 0 })
    .withMessage('La cantidad debe ser un número entero positivo'),
  validateRequest
];

// Rutas CRUD
router.post('/', productValidations, ProductController.createProduct);
router.get('/', ProductController.getAllProducts);
router.get('/:id', ProductController.getProductById);
router.put('/:id', productValidations, ProductController.updateProduct);
router.delete('/:id', ProductController.deleteProduct);

module.exports = router;