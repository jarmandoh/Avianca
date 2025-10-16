const axios = require('axios');
const assert = require('assert');

const API_URL = 'http://localhost:3000/api';
let adminToken = '';
let clientToken = '';
let testProductId = '';
let testOrderId = '';

const testData = {
  admin: {
    username: 'admin_test',
    email: 'admin@test.com',
    password: 'admin123',
    role: 'admin'
  },
  client: {
    username: 'client_test',
    email: 'client@test.com',
    password: 'client123',
    role: 'client'
  },
  product: {
    lotNumber: 'LOT123',
    name: 'Test Product',
    price: 100,
    quantity: 50
  }
};

const api = axios.create({
  baseURL: API_URL,
  validateStatus: () => true // No lanzar errores por códigos de estado
});

async function runTests() {
  try {
    console.log('🚀 Iniciando pruebas del sistema...\n');

    // 1. Pruebas de Autenticación
    console.log('1️⃣ Pruebas de Autenticación:');
    await testAuthentication();

    // 2. Pruebas de Productos (CRUD)
    console.log('\n2️⃣ Pruebas de Productos (CRUD):');
    await testProducts();

    // 3. Pruebas de Órdenes
    console.log('\n3️⃣ Pruebas de Órdenes:');
    await testOrders();

    console.log('\n✅ Todas las pruebas completadas exitosamente!');
  } catch (error) {
    console.error('\n❌ Error durante las pruebas:', error.message);
  }
}

async function testAuthentication() {
  // Registro de administrador
  const adminRegister = await api.post('/auth/register', testData.admin);
  assert.strictEqual(adminRegister.status, 201);
  console.log('✅ Registro de administrador exitoso');

  // Registro de cliente
  const clientRegister = await api.post('/auth/register', testData.client);
  assert.strictEqual(clientRegister.status, 201);
  console.log('✅ Registro de cliente exitoso');

  // Login de administrador
  const adminLogin = await api.post('/auth/login', {
    email: testData.admin.email,
    password: testData.admin.password
  });
  assert.strictEqual(adminLogin.status, 200);
  adminToken = adminLogin.data.data.token;
  console.log('✅ Login de administrador exitoso');

  // Login de cliente
  const clientLogin = await api.post('/auth/login', {
    email: testData.client.email,
    password: testData.client.password
  });
  assert.strictEqual(clientLogin.status, 200);
  clientToken = clientLogin.data.data.token;
  console.log('✅ Login de cliente exitoso');
}

async function testProducts() {
  // Crear producto (como admin)
  const createProduct = await api.post('/products', testData.product, {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.strictEqual(createProduct.status, 201);
  testProductId = createProduct.data.data.id;
  console.log('✅ Creación de producto exitosa');

  // Obtener todos los productos
  const getProducts = await api.get('/products', {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.strictEqual(getProducts.status, 200);
  console.log('✅ Obtención de productos exitosa');

  // Actualizar producto
  const updateProduct = await api.put(`/products/${testProductId}`,
    { ...testData.product, price: 120 },
    { headers: { Authorization: `Bearer ${adminToken}` } }
  );
  assert.strictEqual(updateProduct.status, 200);
  console.log('✅ Actualización de producto exitosa');

  // Verificar que cliente no puede crear productos
  const clientCreateProduct = await api.post('/products', testData.product, {
    headers: { Authorization: `Bearer ${clientToken}` }
  });
  assert.strictEqual(clientCreateProduct.status, 403);
  console.log('✅ Verificación de permisos exitosa');
}

async function testOrders() {
  // Crear orden (como cliente)
  const createOrder = await api.post('/orders', {
    products: [{
      productId: testProductId,
      quantity: 2
    }]
  }, {
    headers: { Authorization: `Bearer ${clientToken}` }
  });
  assert.strictEqual(createOrder.status, 201);
  testOrderId = createOrder.data.data.orderId;
  console.log('✅ Creación de orden exitosa');

  // Obtener detalles de la orden (factura)
  const getOrderDetails = await api.get(`/orders/${testOrderId}`, {
    headers: { Authorization: `Bearer ${clientToken}` }
  });
  assert.strictEqual(getOrderDetails.status, 200);
  console.log('✅ Obtención de factura exitosa');

  // Obtener historial de órdenes del cliente
  const getOrderHistory = await api.get('/orders/history', {
    headers: { Authorization: `Bearer ${clientToken}` }
  });
  assert.strictEqual(getOrderHistory.status, 200);
  console.log('✅ Obtención de historial de órdenes exitosa');

  // Verificar vista de administrador de todas las órdenes
  const getAllOrders = await api.get('/orders/admin/all', {
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert.strictEqual(getAllOrders.status, 200);
  console.log('✅ Vista de administrador de órdenes exitosa');
}

module.exports = runTests;