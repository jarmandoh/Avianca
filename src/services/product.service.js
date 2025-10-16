const { Product } = require('../models');
const logger = require('../utils/logger');

class ProductService {
  static async createProduct(productData) {
    try {
      const product = await Product.create(productData);
      return product;
    } catch (error) {
      logger.error('Error creating product:', error);
      throw error;
    }
  }

  static async getAllProducts() {
    try {
      const products = await Product.findAll({
        order: [['createdAt', 'DESC']]
      });
      return products;
    } catch (error) {
      logger.error('Error fetching products:', error);
      throw error;
    }
  }

  static async getProductById(id) {
    try {
      const product = await Product.findByPk(id);
      if (!product) {
        throw new Error('Product not found');
      }
      return product;
    } catch (error) {
      logger.error('Error fetching product:', error);
      throw error;
    }
  }

  static async updateProduct(id, updateData) {
    try {
      const product = await Product.findByPk(id);
      if (!product) {
        throw new Error('Product not found');
      }
      
      await product.update(updateData);
      return product;
    } catch (error) {
      logger.error('Error updating product:', error);
      throw error;
    }
  }

  static async deleteProduct(id) {
    try {
      const product = await Product.findByPk(id);
      if (!product) {
        throw new Error('Product not found');
      }
      
      await product.destroy();
      return true;
    } catch (error) {
      logger.error('Error deleting product:', error);
      throw error;
    }
  }
}