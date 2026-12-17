
import { prisma } from '../lib/prisma.js';

// GET ALL CUSTOMERS
export const getAdminCustomers = async (req, res) => {
  try {
    const customers = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        orders: {
          select: {
            id: true,
            orderNumber: true,
            phone: true,
            totalAmount: true,
            status: true,
            paymentStatus: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const formattedCustomers = customers.map((customer) => {
      const paidOrders = customer.orders.filter(
        (order) => order.paymentStatus === 'PAID'
      );

      const totalSpent = paidOrders.reduce(
        (total, order) => total + Number(order.totalAmount),
        0
      );

      return {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.orders[0]?.phone || 'Not available',
        createdAt: customer.createdAt,
        totalOrders: customer.orders.length,
        totalSpent,
      };
    });

    res.status(200).json({
      customers: formattedCustomers,
    });
  } catch (error) {
    console.error('Get admin customers error:', error);

    res.status(500).json({
      message: 'Unable to fetch customers.',
    });
  }
};

// GET CUSTOMER DETAILS AND ORDER HISTORY
export const getAdminCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    const customer = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        addresses: true,
        orders: {
          include: {
            items: true,
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!customer) {
      return res.status(404).json({
        message: 'Customer not found.',
      });
    }

    const paidOrders = customer.orders.filter(
      (order) => order.paymentStatus === 'PAID'
    );

    const totalSpent = paidOrders.reduce(
      (total, order) => total + Number(order.totalAmount),
      0
    );

    res.status(200).json({
      customer: {
        ...customer,
        phone: customer.orders[0]?.phone || 'Not available',
        totalOrders: customer.orders.length,
        totalSpent,
      },
    });
  } catch (error) {
    console.error('Get admin customer details error:', error);

    res.status(500).json({
      message: 'Unable to fetch customer details.',
    });
  }
};
