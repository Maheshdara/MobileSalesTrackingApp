import { Response, NextFunction } from 'express';
import { User } from '../models/User';
import { BusinessSettings } from '../models/BusinessSettings';
import { AuthRequest } from '../middleware/authMiddleware';
import { AppError } from '../middleware/errorMiddleware';

export const getProfile = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const settings = await BusinessSettings.findOne({ userId: req.user._id });

    res.json({
      success: true,
      data: {
        user: {
          id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
        },
        businessSettings: settings
          ? {
              businessName: settings.businessName,
              currency: settings.currency,
              shopAddress: settings.shopAddress || '',
              contactNumber: settings.contactNumber || '',
              gstNumber: settings.gstNumber || '',
              shopLogo: settings.shopLogo || '',
            }
          : {
              businessName: 'My Business',
              currency: 'INR',
              shopAddress: '',
              contactNumber: '',
              gstNumber: '',
              shopLogo: '',
            },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const { name, email } = req.body;
    const normalizedEmail = email.toLowerCase();

    const existingWithEmail = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user._id },
    });

    if (existingWithEmail) {
      throw new AppError('Email is already in use by another account', 409);
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { name, email: normalizedEmail },
      { new: true, runValidators: true }
    );

    if (!updated) {
      throw new AppError('User not found', 404);
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: updated._id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new AppError('Current password is incorrect', 400);
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const updateBusinessSettings = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError('Not authenticated', 401);
    }

    const {
      businessName,
      currency,
      shopAddress,
      contactNumber,
      gstNumber,
      shopLogo,
    } = req.body;

    const settings = await BusinessSettings.findOneAndUpdate(
      { userId: req.user._id },
      {
        businessName,
        currency,
        shopAddress: shopAddress ?? '',
        contactNumber: contactNumber ?? '',
        gstNumber: gstNumber ?? '',
        shopLogo: shopLogo ?? '',
        userId: req.user._id,
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Business settings updated successfully',
      data: {
        businessName: settings.businessName,
        currency: settings.currency,
        shopAddress: settings.shopAddress || '',
        contactNumber: settings.contactNumber || '',
        gstNumber: settings.gstNumber || '',
        shopLogo: settings.shopLogo || '',
      },
    });
  } catch (error) {
    next(error);
  }
};
