const { Order, OrderDetail, Product, User } = require('../models');
const logger = require('../utils/logger');
const sequelize = require('../config/database');

class OrderService {
  static async createOrder(userId, products) {
    const t = await sequelize.transaction();
    
    try {
      // Crear la orden
      const order = await Order.create({
        userId,
        totalPrice: 0
      }, { transaction: t });

      let totalPrice = 0;

      // Procesar cada producto
      for (const item of products) {
        const product = await Product.findByPk(item.productId, { transaction: t });
        
        if (!product) {
          throw new Error(`Product with id ${item.productId} not found`);
        }

        if (product.quantity < item.quantity) {
          throw new Error(`Insufficient stock for product ${product.name}`);
        }

        // Crear detalle de orden
        await OrderDetail.create({
          orderId: order.id,
          productId: product.id,
          quantity: item.quantity,
          priceAtPurchase: product.price
        }, { transaction: t });

        // Actualizar stock del producto
        await product.update({
          quantity: product.quantity - item.quantity
        }, { transaction: t });

        totalPrice += product.price * item.quantity;
      }

      // Actualizar precio total de la orden
      await order.update({
        totalPrice
      }, { transaction: t });

      await t.commit();
      return order.id;
    } catch (error) {
      await t.rollback();
      logger.error('Error creating order:', error);
      throw error;
    }
  }

  static async getOrderDetails(orderId, userId) {
    try {
      const order = await Order.findOne({
        where: { id: orderId, userId },
        include: [
          {
            model: OrderDetail,
            include: [
              {
                model: Product,
                attributes: ['name', 'lotNumber']
              }
            ]
          },
          {
            model: User,
            attributes: ['username', 'email']
          }
        ]
      });

      if (!order) {
        throw new Error('Order not found');
      }

      return order;
    } catch (error) {
      logger.error('Error fetching order details:', error);
      throw error;
    }
  }

  static async getUserOrders(userId) {
    try {
      const orders = await Order.findAll({
        where: { userId },
        include: [
          {
            model: OrderDetail,
            include: [
              {
                model: Product,
                attributes: ['name', 'lotNumber']
              }
            ]
          }
        ],
        order: [['createdAt', 'DESC']]
      });

      return orders;
    } catch (error) {
      logger.error('Error fetching user orders:', error);
      throw error;
    }
  }

  static async getAllOrders() {
    try {
      const orders = await Order.findAll({
        include: [
          {
            model: OrderDetail,
            include: [
              {
                model: Product,
                attributes: ['name', 'lotNumber']
              }
            ]
          },
          {
            model: User,
            attributes: ['username', 'email']
          }
        ],
        order: [['createdAt', 'DESC']]
      });

      return orders;
    } catch (error) {
      logger.error('Error fetching all orders:', error);
      throw error;
    }
  }
}

module.exports = OrderService;