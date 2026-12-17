
import { prisma } from '../lib/prisma.js';

// GET ALL SAVED ADDRESSES
export const getAddresses = async (req, res) => {
  try {
    const addresses = await prisma.address.findMany({
      where: {
        userId: req.user.userId,
      },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return res.status(200).json({ addresses });
  } catch (error) {
    console.error('Get addresses error:', error);

    return res.status(500).json({
      message: 'Unable to fetch saved addresses.',
    });
  }
};

// ADD NEW ADDRESS
export const addAddress = async (req, res) => {
  try {
    const {
      label,
      fullName,
      phone,
      address,
      city,
      state,
      pincode,
      isDefault,
    } = req.body;

    if (
      typeof fullName !== 'string' ||
      typeof phone !== 'string' ||
      typeof address !== 'string' ||
      typeof city !== 'string' ||
      typeof state !== 'string' ||
      typeof pincode !== 'string' ||
      !fullName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !state.trim() ||
      !/^\d{6}$/.test(pincode.trim())
    ) {
      return res.status(400).json({
        message: 'Please provide all required address details and a valid 6-digit pincode.',
      });
    }

    const userId = req.user.userId;

    const existingCount = await prisma.address.count({
      where: { userId },
    });

    const makeDefault = Boolean(isDefault) || existingCount === 0;

    const newAddress = await prisma.$transaction(async (tx) => {
      if (makeDefault) {
        await tx.address.updateMany({
          where: { userId },
          data: { isDefault: false },
        });
      }

      return tx.address.create({
        data: {
          userId,
          label:
            typeof label === 'string' && label.trim()
              ? label.trim()
              : 'Home',
          fullName: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
          isDefault: makeDefault,
        },
      });
    });

    return res.status(201).json({
      message: 'Address saved successfully!',
      address: newAddress,
    });
  } catch (error) {
    console.error('Add address error:', error);

    return res.status(500).json({
      message: 'Unable to save address.',
    });
  }
};

// UPDATE SAVED ADDRESS
export const updateAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      label,
      fullName,
      phone,
      address,
      city,
      state,
      pincode,
      isDefault,
    } = req.body;

    const userId = req.user.userId;

    const existingAddress = await prisma.address.findFirst({
      where: { id, userId },
    });

    if (!existingAddress) {
      return res.status(404).json({
        message: 'Address not found.',
      });
    }

    if (
      typeof fullName !== 'string' ||
      typeof phone !== 'string' ||
      typeof address !== 'string' ||
      typeof city !== 'string' ||
      typeof state !== 'string' ||
      typeof pincode !== 'string' ||
      !fullName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !state.trim() ||
      !/^\d{6}$/.test(pincode.trim())
    ) {
      return res.status(400).json({
        message: 'Please provide all required address details and a valid 6-digit pincode.',
      });
    }

    const makeDefault = Boolean(isDefault);

    const updatedAddress = await prisma.$transaction(async (tx) => {
      if (makeDefault) {
        await tx.address.updateMany({
          where: { userId },
          data: { isDefault: false },
        });
      }

      return tx.address.update({
        where: { id },
        data: {
          label:
            typeof label === 'string' && label.trim()
              ? label.trim()
              : 'Home',
          fullName: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
          ...(makeDefault ? { isDefault: true } : {}),
        },
      });
    });

    return res.status(200).json({
      message: 'Address updated successfully!',
      address: updatedAddress,
    });
  } catch (error) {
    console.error('Update address error:', error);

    return res.status(500).json({
      message: 'Unable to update address.',
    });
  }
};

// DELETE SAVED ADDRESS
export const deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const existingAddress = await prisma.address.findFirst({
      where: { id, userId },
    });

    if (!existingAddress) {
      return res.status(404).json({
        message: 'Address not found.',
      });
    }

    await prisma.address.delete({
      where: { id },
    });

    return res.status(200).json({
      message: 'Address deleted successfully!',
    });
  } catch (error) {
    console.error('Delete address error:', error);

    return res.status(500).json({
      message: 'Unable to delete address.',
    });
  }
};

// SET DEFAULT ADDRESS
export const setDefaultAddress = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const existingAddress = await prisma.address.findFirst({
      where: { id, userId },
    });

    if (!existingAddress) {
      return res.status(404).json({
        message: 'Address not found.',
      });
    }

    await prisma.$transaction(async (tx) => {
      await tx.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });

      await tx.address.update({
        where: { id },
        data: { isDefault: true },
      });
    });

    return res.status(200).json({
      message: 'Default address updated successfully!',
    });
  } catch (error) {
    console.error('Set default address error:', error);

    return res.status(500).json({
      message: 'Unable to update default address.',
    });
  }
};
