
import { prisma } from '../lib/prisma.js';

// GET CUSTOMER PROFILE
export const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: req.user.userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        message: 'Customer not found.',
      });
    }

    return res.status(200).json({
      message: 'Profile retrieved successfully!',
      user,
    });

  } catch (error) {
    console.error('Profile error:', error);

    return res.status(500).json({
      message: 'Something went wrong while retrieving your profile.',
    });
  }
};


// UPDATE CUSTOMER NAME
export const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;

    // Validate name
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        message: 'Please enter a valid name.',
      });
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: req.user.userId,
      },
      data: {
        name: name.trim(),
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return res.status(200).json({
      message: 'Profile updated successfully!',
      user: updatedUser,
    });

  } catch (error) {
    console.error('Update profile error:', error);

    if (error.code === 'P2025') {
      return res.status(404).json({
        message: 'Customer not found.',
      });
    }

    return res.status(500).json({
      message: 'Something went wrong while updating your profile.',
    });
  }
};
