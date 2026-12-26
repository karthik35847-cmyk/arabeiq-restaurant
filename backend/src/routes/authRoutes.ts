import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validate } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimit.js';
import {
  clearSessionCookie,
  requireAuth,
  setSessionCookie,
  signSessionToken,
} from '../middleware/auth.js';
import {
  addressSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from '../validators/schemas.js';
import { AppError, isObjectId, paramStr } from '../utils/errors.js';
import { recordAuditLog } from '../utils/audit.js';

export const authRouter = Router();

authRouter.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, phone, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      throw new AppError(409, 'An account with this email already exists.', 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
    const user = await User.create({
      name,
      email,
      phone,
      passwordHash,
      role: 'customer', // Always assign lowest-privilege role on public signup
      lastLoginAt: new Date(),
    });

    const token = signSessionToken({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    });
    setSessionCookie(res, token);

    await recordAuditLog({
      req,
      actorId: user._id.toString(),
      actorEmail: user.email,
      actorRole: user.role,
      action: 'USER_REGISTER',
      entityType: 'User',
      entityId: user._id.toString(),
      summary: `Customer registered: ${user.email}`,
    });

    res.status(201).json({
      success: true,
      data: { user: user.toJSON() },
    });
  }),
);

authRouter.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !user.isActive) {
      throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signSessionToken({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    });
    setSessionCookie(res, token);

    await recordAuditLog({
      req,
      actorId: user._id.toString(),
      actorEmail: user.email,
      actorRole: user.role,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user._id.toString(),
      summary: `${user.role} signed in: ${user.email}`,
    });

    res.json({
      success: true,
      data: { user: user.toJSON() },
    });
  }),
);

authRouter.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ success: true, data: { message: 'Signed out successfully.' } });
});

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user!.id);
    if (!user) {
      throw new AppError(404, 'Account not found.', 'USER_NOT_FOUND');
    }
    res.json({ success: true, data: { user: user.toJSON() } });
  }),
);

authRouter.patch(
  '/profile',
  requireAuth,
  validate(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const updates: Record<string, unknown> = {};
    if (req.body.name !== undefined) updates.name = req.body.name;
    if (req.body.phone !== undefined) updates.phone = req.body.phone;

    const user = await User.findByIdAndUpdate(req.user!.id, { $set: updates }, { new: true });
    if (!user) {
      throw new AppError(404, 'Account not found.', 'USER_NOT_FOUND');
    }
    res.json({ success: true, data: { user: user.toJSON() } });
  }),
);

authRouter.post(
  '/addresses',
  requireAuth,
  validate(addressSchema),
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user!.id);
    if (!user) {
      throw new AppError(404, 'Account not found.', 'USER_NOT_FOUND');
    }
    if (user.addresses.length >= 10) {
      throw new AppError(400, 'Maximum of 10 saved addresses reached.', 'ADDRESS_LIMIT');
    }

    const shouldBeDefault = req.body.isDefault || user.addresses.length === 0;
    if (shouldBeDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }

    user.addresses.push({ ...req.body, isDefault: shouldBeDefault });
    await user.save();

    res.status(201).json({ success: true, data: { addresses: user.addresses } });
  }),
);

authRouter.patch(
  '/addresses/:addressId',
  requireAuth,
  validate(addressSchema),
  asyncHandler(async (req, res) => {
    const addressId = paramStr(req.params.addressId);
    if (!isObjectId(addressId)) {
      throw new AppError(400, 'Invalid address ID.', 'INVALID_ID');
    }

    const user = await User.findById(req.user!.id);
    if (!user) {
      throw new AppError(404, 'Account not found.', 'USER_NOT_FOUND');
    }

    const addr = user.addresses.find((a) => a._id?.toString() === addressId);
    if (!addr) {
      throw new AppError(404, 'Address not found.', 'ADDRESS_NOT_FOUND');
    }

    if (req.body.isDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }

    Object.assign(addr, req.body);
    await user.save();
    res.json({ success: true, data: { addresses: user.addresses } });
  }),
);

authRouter.delete(
  '/addresses/:addressId',
  requireAuth,
  asyncHandler(async (req, res) => {
    const addressId = paramStr(req.params.addressId);
    if (!isObjectId(addressId)) {
      throw new AppError(400, 'Invalid address ID.', 'INVALID_ID');
    }

    const user = await User.findById(req.user!.id);
    if (!user) {
      throw new AppError(404, 'Account not found.', 'USER_NOT_FOUND');
    }

    const initialLength = user.addresses.length;
    user.addresses = user.addresses.filter((a) => a._id?.toString() !== addressId);
    if (user.addresses.length === initialLength) {
      throw new AppError(404, 'Address not found.', 'ADDRESS_NOT_FOUND');
    }

    if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }

    await user.save();
    res.json({ success: true, data: { addresses: user.addresses } });
  }),
);
