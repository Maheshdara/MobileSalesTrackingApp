import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ISale extends Document {
  serviceId: Types.ObjectId;
  serviceName: string;
  defaultPrice: number;
  defaultProfitPercentage: number;
  amount: number;
  profitPercentage: number;
  profitAmount: number;
  customerName?: string;
  customerPhone?: string;
  remarks?: string;
  paymentDetails?: string;
  saleDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const saleSchema = new Schema<ISale>(
  {
    serviceId: {
      type: Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Service is required'],
    },
    serviceName: {
      type: String,
      required: [true, 'Service name snapshot is required'],
      trim: true,
    },
    defaultPrice: {
      type: Number,
      required: [true, 'Default price snapshot is required'],
      min: [0, 'Default price cannot be negative'],
    },
    defaultProfitPercentage: {
      type: Number,
      default: 0,
      min: [0, 'Default profit percentage cannot be negative'],
    },
    amount: {
      type: Number,
      required: [true, 'Sales amount is required'],
      min: [0, 'Sales amount cannot be negative'],
    },
    profitPercentage: {
      type: Number,
      default: 0,
      min: [0, 'Profit percentage cannot be negative'],
      max: [100, 'Profit percentage cannot exceed 100%'],
    },
    profitAmount: {
      type: Number,
      default: 0,
      min: [0, 'Profit amount cannot be negative'],
    },
    customerName: {
      type: String,
      trim: true,
      default: '',
    },
    customerPhone: {
      type: String,
      trim: true,
      default: '',
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
    paymentDetails: {
      type: String,
      trim: true,
      default: '',
    },
    saleDate: {
      type: Date,
      required: [true, 'Sale date is required'],
    },
  },
  {
    timestamps: true,
  }
);

saleSchema.index({ saleDate: -1 });
saleSchema.index({ serviceId: 1 });
saleSchema.index({ customerName: 'text' });

export const Sale = mongoose.model<ISale>('Sale', saleSchema);
