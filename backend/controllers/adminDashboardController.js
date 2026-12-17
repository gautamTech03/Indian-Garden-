
import { prisma } from '../lib/prisma.js';

export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalOrders,
      totalCustomers,
      salesResult,
      totalProducts,
    ] = await Promise.all([
      prisma.order.count(),

      prisma.user.count(),

      prisma.order.aggregate({
        where: {
          paymentStatus: 'PAID',
          status: {
            not: 'CANCELLED',
          },
        },
        _sum: {
          totalAmount: true,
        },
      }),

      prisma.product.count({
        where: {
          isActive: true,
        },
      }),
    ]);

    const totalSales = Number(
      salesResult._sum.totalAmount || 0
    );

    res.status(200).json({
      totalSales,
      totalOrders,
      totalCustomers,
      totalProducts,
    });
  } catch (error) {
    console.error('Dashboard statistics error:', error);

    res.status(500).json({
      message: 'Unable to load dashboard statistics.',
    });
  }
};
