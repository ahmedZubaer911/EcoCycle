import mongoose from "mongoose";

export interface IServiceArea {
  name: string;
  city: string;
  district: string;
  description: string;
  postalCode?: string;
  isActive: boolean;
}

const serviceAreaSchema = new mongoose.Schema<IServiceArea>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    district: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 300,
    },
    postalCode: {
      type: String,
      trim: true,
      maxlength: 20,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

serviceAreaSchema.index({ name: 1, city: 1, district: 1 }, { unique: true });

const ServiceArea =
  mongoose.models.ServiceArea ||
  mongoose.model<IServiceArea>("ServiceArea", serviceAreaSchema);

export default ServiceArea;
