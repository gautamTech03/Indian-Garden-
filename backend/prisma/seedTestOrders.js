
import { prisma } from '../lib/prisma.js';

const seedTestOrders = async () => {
  try {
    // Create or reuse a test customer
    const customer = await prisma.user.upsert({
      where: {
        email: 'testcustomer@indiangarden.com',
      },
      update: {},
      create: {
        name: 'Aarav Sharma',
        email: 'testcustomer@indiangarden.com',
      },
    });

    // Get existing products
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      take: 5,
    });

    if (products.length === 0) {
      throw new Error('No active products found. Seed your products first.');
    }

    // Remove previous test orders for this customer
    await prisma.order.deleteMany({
      where: {
        userId: customer.id,
        orderNumber: {
          startsWith: 'IG-TEST-',
        },
      },
    });

    const sampleOrders = [
      { status: 'PENDING', paymentStatus: 'PENDING' },
      { status: 'CONFIRMED', paymentStatus: 'PENDING' },
      { status: 'PROCESSING', paymentStatus: 'PAID' },
      { status: 'SHIPPED', paymentStatus: 'PAID' },
      { status: 'DELIVERED', paymentStatus: 'PAID' },
    ];

    for (let i = 0; i < sampleOrders.length; i++) {
      const product = products[i % products.length];
      const quantity = i % 2 === 0 ? 1 : 2;
      const unitPrice = Number(product.price);
      const subtotal = unitPrice * quantity;

      const orderNumber = `IG-TEST-${Date.now()}-${i + 1}`;

      await prisma.order.create({
        data: {
          orderNumber,
          userId: customer.id,

          customerName: customer.name,
          email: customer.email,
          phone: '9876543210',

          address: '12 Rose Garden Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',

          subtotal,
          deliveryCharge: 0,
          totalAmount: subtotal,

          status: sampleOrders[i].status,
          paymentStatus: sampleOrders[i].paymentStatus,

          items: {
            create: [
              {
                productId: product.id,
                productName: product.name,
                productImage: product.image,
                unitPrice,
                quantity,
                totalPrice: subtotal,
              },
            ],
          },

          ...(sampleOrders[i].status === 'SHIPPED'
            ? {
                shipment: {
                  create: {
                    status: 'IN_TRANSIT',
                    courierName: 'Sample Courier',
                    awbCode: 'TEST123456',
                  },
                },
              }
            : {}),
        },
      });
    }

    console.log('Successfully created 5 Indian Garden test orders!');
  } catch (error) {
    console.error('Test order seeding error:', error);
  } finally {
    await prisma.$disconnect();
  }
};

seedTestOrders();
