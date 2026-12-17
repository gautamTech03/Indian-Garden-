
import { prisma } from '../lib/prisma.js';

// GET ALL CATEGORIES - ADMIN
export const getAdminCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
      orderBy: [
        { type: 'asc' },
        { sortOrder: 'asc' },
        { name: 'asc' },
      ],
    });

    res.status(200).json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Unable to fetch categories.' });
  }
};

// GET PUBLIC CATEGORIES - CUSTOMER WEBSITE
export const getPublicCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: {
        isActive: true,
      },
      orderBy: [
        { type: 'asc' },
        { sortOrder: 'asc' },
        { name: 'asc' },
      ],
      select: {
        id: true,
        name: true,
        type: true,
        sortOrder: true,
      },
    });

    res.status(200).json({ categories });
  } catch (error) {
    console.error('Get public categories error:', error);
    res.status(500).json({ message: 'Unable to fetch categories.' });
  }
};

// CREATE CATEGORY
export const createAdminCategory = async (req, res) => {
  try {
    const { name, type, isActive = true, sortOrder = 0 } = req.body;

    const validTypes = ['FLOWER_TYPE', 'OCCASION'];

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Category name is required.',
      });
    }

    if (!validTypes.includes(type)) {
      return res.status(400).json({
        message: 'Invalid category type.',
      });
    }

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        message: 'isActive must be true or false.',
      });
    }

    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      return res.status(400).json({
        message: 'sortOrder must be a non-negative integer.',
      });
    }

    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        type,
        isActive,
        sortOrder,
      },
    });

    res.status(201).json({
      message: 'Category created successfully.',
      category,
    });
  } catch (error) {
    console.error('Create category error:', error);

    if (error.code === 'P2002') {
      return res.status(409).json({
        message: 'This category already exists for this type.',
      });
    }

    res.status(500).json({
      message: 'Unable to create category.',
    });
  }
};

// UPDATE CATEGORY
export const updateAdminCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, isActive, sortOrder } = req.body;

    const validTypes = ['FLOWER_TYPE', 'OCCASION'];

    const existingCategory = await prisma.category.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      return res.status(404).json({
        message: 'Category not found.',
      });
    }

    const data = {};

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          message: 'Category name cannot be empty.',
        });
      }
      data.name = name.trim();
    }

    if (type !== undefined) {
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          message: 'Invalid category type.',
        });
      }
      data.type = type;
    }

    if (isActive !== undefined) {
      if (typeof isActive !== 'boolean') {
        return res.status(400).json({
          message: 'isActive must be true or false.',
        });
      }
      data.isActive = isActive;
    }

    if (sortOrder !== undefined) {
      if (!Number.isInteger(sortOrder) || sortOrder < 0) {
        return res.status(400).json({
          message: 'sortOrder must be a non-negative integer.',
        });
      }
      data.sortOrder = sortOrder;
    }

    const category = await prisma.category.update({
      where: { id },
      data,
    });

    res.status(200).json({
      message: 'Category updated successfully.',
      category,
    });
  } catch (error) {
    console.error('Update category error:', error);

    if (error.code === 'P2002') {
      return res.status(409).json({
        message: 'This category already exists for this type.',
      });
    }

    res.status(500).json({
      message: 'Unable to update category.',
    });
  }
};

// DELETE CATEGORY
export const deleteAdminCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const existingCategory = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    if (!existingCategory) {
      return res.status(404).json({
        message: 'Category not found.',
      });
    }

    const primaryProductCount =
      existingCategory.type === 'FLOWER_TYPE'
        ? await prisma.product.count({
            where: {
              category: existingCategory.name,
            },
          })
        : 0;

    if (
      existingCategory._count.products > 0 ||
      primaryProductCount > 0
    ) {
      return res.status(400).json({
        message: 'Remove this category from its products before deleting it.',
      });
    }

    await prisma.category.delete({
      where: { id },
    });

    res.status(200).json({
      message: 'Category deleted successfully.',
    });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({
      message: 'Unable to delete category.',
    });
  }
};
