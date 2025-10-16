const OrderService = require('../services/order.service');
const logger = require('../utils/logger');

class OrderController {
  /**
   * @api {post} /api/orders Create a new order
   * @apiName CreateOrder
   * @apiGroup Orders
   * @apiPermission client
   * @apiParam {Array} products Array of products with productId and quantity
   */
  static async createOrder(req, res) {
    try {
      const orderId = await OrderService.createOrder(req.user.id, req.body.products);
      
      // Obtener los detalles de la orden creada (factura)
      const orderDetails = await OrderService.getOrderDetails(orderId, req.user.id);
      
      res.status(201).json({
        status: 'success',
        message: 'Orden creada exitosamente',
        data: {
          orderId,
          invoice: orderDetails
        }
      });
    } catch (error) {
      logger.error('Create order controller error:', error);
      
      if (error.message.includes('Insufficient stock') || 
          error.message.includes('Product not found')) {
        return res.status(400).json({
          status: 'error',
          message: error.message.includes('Insufficient stock') ? 
            'Stock insuficiente' : 
            'Producto no encontrado'
        });
      }

      res.status(500).json({
        status: 'error',
        message: 'Error al crear la orden'
      });
    }
  }

  /**
   * @api {get} /api/orders/:id Get order details (invoice)
   * @apiName GetOrderDetails
   * @apiGroup Orders
   * @apiPermission client
   * @apiParam {Number} id Order's unique ID
   */
  static async getOrderDetails(req, res) {
    try {
      const order = await OrderService.getOrderDetails(req.params.id, req.user.id);
      
      res.json({
        status: 'success',
        data: order
      });
    } catch (error) {
      logger.error('Get order details controller error:', error);
      
      if (error.message === 'Order not found') {
        return res.status(404).json({
          status: 'error',
          message: 'Orden no encontrada'
        });
      }

      res.status(500).json({
        status: 'error',
        message: 'Error al obtener los detalles de la orden'
      });
    }
  }

  /**
   * @api {get} /api/orders/history Get user order history
   * @apiName GetOrderHistory
   * @apiGroup Orders
   * @apiPermission client
   */
  static async getUserOrders(req, res) {
    try {
      const orders = await OrderService.getUserOrders(req.user.id);
      
      res.json({
        status: 'success',
        data: orders
      });
    } catch (error) {
      logger.error('Get user orders controller error:', error);
      
      res.status(500).json({
        status: 'error',
        message: 'Error fetching order history'
      });
    }
  }

  /**
   * @api {get} /api/orders/admin/all Get all orders (admin only)
   * @apiName GetAllOrders
   * @apiGroup Orders
   * @apiPermission admin
   */
  static async getAllOrders(req, res) {
    try {
      const orders = await OrderService.getAllOrders();
      
      res.json({
        status: 'success',
        data: orders
      });
    } catch (error) {
      logger.error('Get all orders controller error:', error);
      
      res.status(500).json({
        status: 'error',
        message: 'Error fetching all orders'
      });
    }
  }
}

module.exports = OrderController;