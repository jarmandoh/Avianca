const jwt = require('jsonwebtoken');
const { User } = require('../models');
const logger = require('../utils/logger');

class AuthService {
  static async register(userData) {
    try {
      const user = await User.create(userData);
      const token = this.generateToken(user);
      
      return {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        },
        token
      };
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  static async login(email, password) {
    try {
      const user = await User.findOne({ where: { email } });
      
      if (!user) {
        throw new Error('User not found');
      }

      const isValidPassword = await user.validatePassword(password);
      
      if (!isValidPassword) {
        throw new Error('Invalid password');
      }

      const token = this.generateToken(user);
      
      return {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        },
        token
      };
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  static generateToken(user) {
    return jwt.sign(
      { 
        id: user.id,
        role: user.role 
      },
      process.env.JWT_SECRET,
      { 
        expiresIn: '24h' 
      }
    );
  }
}

module.exports = AuthService;