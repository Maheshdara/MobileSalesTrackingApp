import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { BusinessSettings } from '../models/BusinessSettings';
import { AuthRequest } from '../middleware/authMiddleware';
import { AppError } from '../middleware/errorMiddleware';

const signToken = (userId: string): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign({ userId }, secret, {
    expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'],
  });
};

const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? 'none' : 'lax') as 'none' | 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+password'
    );

    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = signToken(user._id.toString());
    res.cookie('token', token, getCookieOptions());

    const settings = await BusinessSettings.findOne({ userId: user._id });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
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

export const logout = async (
  _req: Request,
  res: Response
): Promise<void> => {
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie('token', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
  });

  res.json({
    success: true,
    message: 'Logged out successfully',
  });
};

export const getMe = async (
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
