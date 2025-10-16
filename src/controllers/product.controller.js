const ProductService = require('../services/product.service');
const logger = require('../utils/logger');

class ProductController {
  /**
   * @api {post} /api/products Create a new product
   * @apiName CreateProduct
   * @apiGroup Products
   * @apiPermission admin
   * @apiParam {String} lotNumber Product's lot number
   * @apiParam {String} name Product's name
   * @apiParam {Number} price Product's price
   * @apiParam {Number} quantity Product's available quantity
   */
  static async createProduct(req, res) {
    try {
      const product = await ProductService.createProduct(req.body);
      res.status(201).json({
        status: 'success',
        data: product
      });
    } catch (error) {
      logger.error('Create product controller error:', error);
      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({
          status: 'error',
          message: 'El número de lote ya existe'
        });
      }
      res.status(500).json({
        status: 'error',
        message: 'Error al crear el producto'
      });
    }
  }

  /**
   * @api {get} /api/products Get all products
   * @apiName GetProducts
   * @apiGroup Products
   * @apiPermission admin
   */
  static async getAllProducts(req, res) {
    try {
      const products = await ProductService.getAllProducts();
      res.json({
        status: 'success',
        data: products
      });
    } catch (error) {
      logger.error('Get products controller error:', error);
      res.status(500).json({
        status: 'error',
        message: 'Error fetching products'
      });
    }
  }

  /**
   * @api {get} /api/products/:id Get product by ID
   * @apiName GetProduct
   * @apiGroup Products
   * @apiPermission admin
   * @apiParam {Number} id Product's unique ID
   */
  static async getProductById(req, res) {
    try {
      const product = await ProductService.getProductById(req.params.id);
      res.json({
        status: 'success',
        data: product
      });
    } catch (error) {
      logger.error('Get product controller error:', error);
      if (error.message === 'Product not found') {
        return res.status(404).json({
          status: 'error',
          message: 'Producto no encontrado'
        });
      }
      res.status(500).json({
        status: 'error',
        message: 'Error al obtener el producto'
      });
    }
  }

  /**
   * @api {put} /api/products/:id Update product
   * @apiName UpdateProduct
   * @apiGroup Products
   * @apiPermission admin
   * @apiParam {Number} id Product's unique ID
   * @apiParam {String} [lotNumber] Product's lot number
   * @apiParam {String} [name] Product's name
   * @apiParam {Number} [price] Product's price
   * @apiParam {Number} [quantity] Product's available quantity
   */
  static async updateProduct(req, res) {
    try {
      const product = await ProductService.updateProduct(req.params.id, req.body);
      res.json({
        status: 'success',
        data: product
      });
    } catch (error) {
      logger.error('Update product controller error:', error);
      if (error.message === 'Product not found') {
        return res.status(404).json({
          status: 'error',
          message: 'Product not found'
        });
      }
      res.status(500).json({
        status: 'error',
        message: 'Error updating product'
      });
    }
  }

  /**
   * @api {delete} /api/products/:id Delete product
   * @apiName DeleteProduct
   * @apiGroup Products
   * @apiPermission admin
   * @apiParam {Number} id Product's unique ID
   */
  static async deleteProduct(req, res) {
    try {
      await ProductService.deleteProduct(req.params.id);
      res.json({
        status: 'success',
        message: 'Product deleted successfully'
      });
    } catch (error) {
      logger.error('Delete product controller error:', error);
      if (error.message === 'Product not found') {
        return res.status(404).json({
          status: 'error',
          message: 'Product not found'
        });
      }
      res.status(500).json({
        status: 'error',
        message: 'Error deleting product'
      });
    }
  }
}

module.exports = ProductController;