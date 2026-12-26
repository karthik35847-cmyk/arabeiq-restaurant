import { Router } from 'express';
import { Category } from '../models/Category.js';
import { MenuItem } from '../models/MenuItem.js';
import { RestaurantInfo } from '../models/RestaurantInfo.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { AppError, isObjectId, paramStr } from '../utils/errors.js';

export const menuRouter = Router();

menuRouter.get(
  '/restaurant-info',
  asyncHandler(async (_req, res) => {
    const info = await RestaurantInfo.findOne({ slug: 'arabeiq-tirupati' });
    if (!info) {
      throw new AppError(404, 'Restaurant information is not initialized.', 'INFO_NOT_FOUND');
    }
    res.json({ success: true, data: { info } });
  }),
);

menuRouter.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 });
    res.json({ success: true, data: { categories } });
  }),
);

menuRouter.get(
  '/menu',
  asyncHandler(async (req, res) => {
    const { category, search, veg, available, featured, signature, spice } = req.query;

    const filter: Record<string, unknown> = {};

    if (typeof category === 'string' && category !== 'all' && category.trim()) {
      const trimmed = category.trim();
      if (isObjectId(trimmed)) {
        filter.category = trimmed;
      } else {
        const foundCat = await Category.findOne({ slug: trimmed.toLowerCase(), isActive: true });
        if (!foundCat) {
          res.json({ success: true, data: { items: [], total: 0 } });
          return;
        }
        filter.category = foundCat._id;
      }
    }

    if (veg === 'true') filter.isVegetarian = true;
    if (veg === 'false') filter.isVegetarian = false;
    if (available === 'true') filter.isAvailable = true;
    if (featured === 'true') filter.isFeatured = true;
    if (signature === 'true') filter.isSignature = true;

    if (typeof spice === 'string' && ['mild', 'medium', 'spicy'].includes(spice)) {
      filter.spiceLevel = spice;
    }

    if (typeof search === 'string' && search.trim()) {
      const escaped = search.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ name: regex }, { shortDescription: regex }, { description: regex }, { tags: regex }];
    }

    const items = await MenuItem.find(filter)
      .populate('category', 'name slug sortOrder')
      .sort({ isSignature: -1, isFeatured: -1, sortOrder: 1, name: 1 });

    res.json({
      success: true,
      data: { items, total: items.length },
    });
  }),
);

menuRouter.get(
  '/menu/:idOrSlug',
  asyncHandler(async (req, res) => {
    const idOrSlug = paramStr(req.params.idOrSlug);
    const item = isObjectId(idOrSlug)
      ? await MenuItem.findById(idOrSlug).populate('category', 'name slug description')
      : await MenuItem.findOne({ slug: idOrSlug.toLowerCase() }).populate(
          'category',
          'name slug description',
        );

    if (!item) {
      throw new AppError(404, 'Dish not found.', 'MENU_ITEM_NOT_FOUND');
    }

    res.json({ success: true, data: { item } });
  }),
);
