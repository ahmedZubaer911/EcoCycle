import mongoose, { Schema, type Document } from "mongoose";

export interface ICategory extends Document {
  name: string;
  description: string;
  image: string;
  acceptedWaste: string[];
  pricePerKg?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
      trim: true,
    },
    acceptedWaste: {
      type: [String],
      default: [],
    },
    pricePerKg: {
      type: Number,
      min: 0,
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

const Category =
  mongoose.models.Category ||
  mongoose.model<ICategory>("Category", categorySchema);

export default Category;
