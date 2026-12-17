
import { prisma } from '../lib/prisma.js';

// GET ALL ORDERS
export const getAdminOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: true,
        shipment: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json({
      orders,
    });
  } catch (error) {
    console.error('Get admin orders error:', error);

    res.status(500).json({
      message: 'Unable to fetch orders.',
    });
  }
};

// GET ORDER DETAILS
export const getAdminOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        shipment: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({
        message: 'Order not found.',
      });
    }

    res.status(200).json({
      order,
    });
  } catch (error) {
    console.error('Get admin order details error:', error);

    res.status(500).json({
      message: 'Unable to fetch order details.',
    });
  }
};

// UPDATE ORDER STATUS
export const updateAdminOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = [
      'PENDING',
      'CONFIRMED',
      'PROCESSING',
      'SHIPPED',
      'DELIVERED',
      'CANCELLED',
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Invalid order status.',
      });
    }

    const existingOrder = await prisma.order.findUnique({
      where: { id },
    });

    if (!existingOrder) {
      return res.status(404).json({
        message: 'Order not found.',
      });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status },
      include: {
        items: true,
        shipment: true,
      },
    });

    res.status(200).json({
      message: 'Order status updated successfully.',
      order: updatedOrder,
    });
  } catch (error) {
    console.error('Update admin order status error:', error);

    res.status(500).json({
      message: 'Unable to update order status.',
    });
  }
};
