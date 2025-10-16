const User = require('./user');
const Product = require('./product');
const { Order, OrderDetail } = require('./order');

// Relaciones entre User y Order
User.hasMany(Order);
Order.belongsTo(User);

// Relaciones entre Order y OrderDetail
Order.hasMany(OrderDetail);
OrderDetail.belongsTo(Order);

// Relaciones entre Product y OrderDetail
Product.hasMany(OrderDetail);
OrderDetail.belongsTo(Product);

module.exports = {
  User,
  Product,
  Order,
  OrderDetail
};