const AuthService = require('../services/auth.service');
const logger = require('../utils/logger');

class AuthController {
  static async register(req, res) {
    try {
      const result = await AuthService.register(req.body);
      
      res.status(201).json({
        status: 'success',
        data: result
      });
    } catch (error) {
      logger.error('Registration controller error:', error);
      
      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({
          status: 'error',
          message: 'El nombre de usuario o email ya existe'
        });
      }

      res.status(500).json({
        status: 'error',
        message: 'Error al crear el usuario'
      });
    }
  }

  static async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.login(email, password);
      
      res.json({
        status: 'success',
        data: result
      });
    } catch (error) {
      logger.error('Login controller error:', error);
      
      if (error.message === 'User not found' || error.message === 'Invalid password') {
        return res.status(401).json({
          status: 'error',
          message: 'Credenciales inválidas'
        });
      }

      res.status(500).json({
        status: 'error',
        message: 'Error durante el inicio de sesión'
      });
    }
  }
}

module.exports = AuthController;