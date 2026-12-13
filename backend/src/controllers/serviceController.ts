import { Request, Response, NextFunction } from 'express';
import { Service } from '../models/Service';
import { Sale } from '../models/Sale';
import { AppError } from '../middleware/errorMiddleware';

export const createService = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, defaultPrice, defaultProfitPercentage, isActive } = req.body;
    const existing = await Service.findOne({
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    });

    if (existing) {
      throw new AppError('A service with this name already exists', 409);
    }

    const service = await Service.create({
      name,
      defaultPrice,
      defaultProfitPercentage: defaultProfitPercentage ?? 0,
      isActive: isActive ?? true,
    });

    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllServices = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const services = await Service.find().sort({ createdAt: -1 }).lean();

    // Attach sales count per service so UI knows which can be deleted vs deactivated
    const usageCounts = await Sale.aggregate([
      { $group: { _id: '$serviceId', salesCount: { $sum: 1 } } },
    ]);
    const usageMap = new Map<string, number>(
      usageCounts.map((u) => [u._id.toString(), u.salesCount])
    );

    const enriched = services.map((s) => ({
      ...s,
      salesCount: usageMap.get(s._id.toString()) ?? 0,
    }));

    res.json({
      success: true,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
};

export const getActiveServices = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const services = await Service.find({ isActive: true })
      .sort({ name: 1 })
      .lean();

    res.json({
      success: true,
      data: services,
    });
  } catch (error) {
    next(error);
  }
};

export const updateService = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, defaultPrice, defaultProfitPercentage, isActive } = req.body;

    const duplicate = await Service.findOne({
      name: { $regex: `^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
      _id: { $ne: id },
    });
    if (duplicate) {
      throw new AppError('Another service with this name already exists', 409);
    }

    const updatePayload: Record<string, unknown> = {
      name,
      defaultPrice,
      defaultProfitPercentage: defaultProfitPercentage ?? 0,
    };
    if (typeof isActive === 'boolean') {
      updatePayload.isActive = isActive;
    }

    const service = await Service.findByIdAndUpdate(id, updatePayload, {
      new: true,
      runValidators: true,
    });

    if (!service) {
      throw new AppError('Service not found', 404);
    }

    res.json({
      success: true,
      message: 'Service updated successfully',
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

export const updateServiceStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    const service = await Service.findByIdAndUpdate(
      id,
      { isActive },
      { new: true }
    );

    if (!service) {
      throw new AppError('Service not found', 404);
    }

    res.json({
      success: true,
      message: `Service ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: service,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteService = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const referencedCount = await Sale.countDocuments({ serviceId: id });

    if (referencedCount > 0) {
      throw new AppError(
        `Cannot delete service because it is referenced by ${referencedCount} sales ${
          referencedCount === 1 ? 'entry' : 'entries'
        }. Deactivate it instead.`,
        400
      );
    }

    const deleted = await Service.findByIdAndDelete(id);
    if (!deleted) {
      throw new AppError('Service not found', 404);
    }

    res.json({
      success: true,
      message: 'Service deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
