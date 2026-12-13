import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IBusinessSettings extends Document {
  businessName: string;
  currency: string;
  shopAddress?: string;
  contactNumber?: string;
  gstNumber?: string;
  shopLogo?: string;
  userId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const businessSettingsSchema = new Schema<IBusinessSettings>(
  {
    businessName: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
      default: 'My Business',
    },
    currency: {
      type: String,
      required: [true, 'Currency is required'],
      trim: true,
      default: 'INR',
    },
    shopAddress: {
      type: String,
      trim: true,
      default: '',
    },
    contactNumber: {
      type: String,
      trim: true,
      default: '',
    },
    gstNumber: {
      type: String,
      trim: true,
      default: '',
    },
    shopLogo: {
      type: String,
      trim: true,
      default: '',
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

export const BusinessSettings = mongoose.model<IBusinessSettings>(
  'BusinessSettings',
  businessSettingsSchema
);
