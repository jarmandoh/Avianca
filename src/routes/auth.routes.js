const express = require('express');
const { body } = require('express-validator');
const AuthController = require('../controllers/auth.controller');
const validateRequest = require('../middlewares/validator');

const router = express.Router();

/**
 * @api {post} /auth/register Register a new user
 * @apiName RegisterUser
 * @apiGroup Auth
 * @apiParam {String} username User's username
 * @apiParam {String} email User's email
 * @apiParam {String} password User's password
 * @apiParam {String} [role=client] User's role (admin or client)
 */
router.post('/register',
  [
    body('username')
      .trim()
      .isLength({ min: 3 })
      .withMessage('El nombre de usuario debe tener al menos 3 caracteres'),
    body('email')
      .isEmail()
      .withMessage('Debe ser un email válido'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('La contraseña debe tener al menos 6 caracteres'),
    body('role')
      .optional()
      .isIn(['admin', 'client'])
      .withMessage('El rol debe ser admin o client'),
    validateRequest
  ],
  AuthController.register
);

/**
 * @api {post} /auth/login Login user
 * @apiName LoginUser
 * @apiGroup Auth
 * @apiParam {String} email User's email
 * @apiParam {String} password User's password
 */
router.post('/login',
  [
    body('email')
      .isEmail()
      .withMessage('Must be a valid email'),
    body('password')
      .exists()
      .withMessage('Password is required'),
    validateRequest
  ],
  AuthController.login
);

module.exports = router;