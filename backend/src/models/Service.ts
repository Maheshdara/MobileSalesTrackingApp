import mongoose, { Document, Schema } from 'mongoose';

export interface IService extends Document {
  name: string;
  defaultPrice: number;
  defaultProfitPercentage: number;
  isActive: boolean;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const serviceSchema = new Schema<IService>(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      unique: true,
    },
    defaultPrice: {
      type: Number,
      required: [true, 'Default price is required'],
      min: [0, 'Default price cannot be negative'],
    },
    defaultProfitPercentage: {
      type: Number,
      default: 0,
      min: [0, 'Default profit percentage cannot be negative'],
      max: [100, 'Default profit percentage cannot exceed 100%'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

serviceSchema.index({ isActive: 1, name: 1 });

export const Service = mongoose.model<IService>('Service', serviceSchema);
