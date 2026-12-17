
import { prisma } from '../lib/prisma.js';

// Validate additional category IDs
const validateCategoryIds = async (categoryIds) => {
  if (!Array.isArray(categoryIds)) {
    return false;
  }

  if (categoryIds.some(
    (id) => typeof id !== 'string' || !id.trim()
  )) {
    return false;
  }

  const uniqueIds = [...new Set(categoryIds)];

  const count = await prisma.category.count({
    where: {
      id: { in: uniqueIds },
    },
  });

  return count === uniqueIds.length;
};

// GET ALL PRODUCTS
export const getAdminProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        categories: {
          select: {
            id: true,
            name: true,
            type: true,
            isActive: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json({ products });
  } catch (error) {
    console.error('Get admin products error:', error);

    res.status(500).json({
      message: 'Unable to fetch products.',
    });
  }
};

// ADD NEW PRODUCT
export const addAdminProduct = async (req, res) => {
  try {
    const {
      id,
      name,
      category,
      categoryIds = [],
      price,
      originalPrice,
      rating,
      image,
      badge,
      stock,
      isAvailable,
      isActive,
    } = req.body;

    if (
      !id?.trim() ||
      !name?.trim() ||
      !category?.trim() ||
      !image?.trim() ||
      price === undefined ||
      price === null
    ) {
      return res.status(400).json({
        message: 'Please provide product ID, name, category, price and image.',
      });
    }

    const validCategoryIds = await validateCategoryIds(categoryIds);

    if (!validCategoryIds) {
      return res.status(400).json({
        message: 'One or more selected categories are invalid.',
      });
    }

    const product = await prisma.product.create({
      data: {
        id: id.trim(),
        name: name.trim(),
        category: category.trim(),

        // Additional sections selected by admin
        categories: {
          connect: [...new Set(categoryIds)].map((categoryId) => ({
            id: categoryId,
          })),
        },

        price: Number(price),
        originalPrice:
          originalPrice === '' || originalPrice == null
            ? null
            : Number(originalPrice),
        rating: rating === undefined ? 0 : Number(rating),
        image: image.trim(),
        badge: badge?.trim() || null,
        stock: stock === undefined ? 0 : Number(stock),
        isAvailable: isAvailable ?? true,
        isActive: isActive ?? true,
      },
      include: {
        categories: true,
      },
    });

    return res.status(201).json({
      message: 'Product added successfully!',
      product,
    });
  } catch (error) {
    console.error('Add admin product error:', error);

    if (error.code === 'P2002') {
      return res.status(409).json({
        message: 'A product with this ID already exists.',
      });
    }

    return res.status(500).json({
      message: 'Unable to add product.',
    });
  }
};

// UPDATE PRODUCT
export const updateAdminProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      category,
      categoryIds,
      price,
      originalPrice,
      rating,
      image,
      badge,
      stock,
      isAvailable,
      isActive,
    } = req.body;

    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return res.status(404).json({
        message: 'Product not found.',
      });
    }

    const data = {};

    if (name !== undefined) data.name = name.trim();
    if (category !== undefined) data.category = category.trim();
    if (price !== undefined) data.price = Number(price);

    if (originalPrice !== undefined) {
      data.originalPrice =
        originalPrice === '' || originalPrice === null
          ? null
          : Number(originalPrice);
    }

    if (rating !== undefined) data.rating = Number(rating);
    if (image !== undefined) data.image = image.trim();
    if (badge !== undefined) data.badge = badge?.trim() || null;
    if (stock !== undefined) data.stock = Number(stock);
    if (isAvailable !== undefined) data.isAvailable = isAvailable;
    if (isActive !== undefined) data.isActive = isActive;

    // Replace additional category assignments when provided
    if (categoryIds !== undefined) {
      const validCategoryIds = await validateCategoryIds(categoryIds);

      if (!validCategoryIds) {
        return res.status(400).json({
          message: 'One or more selected categories are invalid.',
        });
      }

      data.categories = {
        set: [...new Set(categoryIds)].map((categoryId) => ({
          id: categoryId,
        })),
      };
    }

    const product = await prisma.product.update({
      where: { id },
      data,
      include: {
        categories: true,
      },
    });

    return res.status(200).json({
      message: 'Product updated successfully!',
      product,
    });
  } catch (error) {
    console.error('Update admin product error:', error);

    return res.status(500).json({
      message: 'Unable to update product.',
    });
  }
};

// DELETE PRODUCT
export const deleteAdminProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return res.status(404).json({
        message: 'Product not found.',
      });
    }

    await prisma.product.delete({
      where: { id },
    });

    return res.status(200).json({
      message: 'Product deleted successfully!',
    });
  } catch (error) {
    console.error('Delete admin product error:', error);

    return res.status(500).json({
      message: 'Unable to delete product.',
    });
  }
};
