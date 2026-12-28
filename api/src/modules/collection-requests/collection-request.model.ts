import mongoose from "mongoose";

export const REQUEST_STATUSES = {
  REQUESTED: "REQUESTED",
  APPROVED: "APPROVED",
  SCHEDULED: "SCHEDULED",
  COLLECTED: "COLLECTED",
  AWAITING_PAYMENT: "AWAITING_PAYMENT",
  COMPLETED: "COMPLETED",
  REJECTED: "REJECTED",
  CANCELLED: "CANCELLED",
} as const;

export const PAYMENT_STATUSES = {
  UNPAID: "UNPAID",
  PENDING: "PENDING",
  PAID: "PAID",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED",
} as const;

export const COLLECTION_TIME_SLOTS = [
  "MORNING",
  "AFTERNOON",
  "EVENING",
] as const;

export interface ICollectionCategory {
  categoryId: string;
  categoryName: string;
  pricePerKg: number;
  estimatedWeight: number;
  actualWeight?: number;
  recyclableWeight?: number;
  nonRecyclableWeight?: number;
}

export interface ICollectionRequest {
  requestNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;

  categories: ICollectionCategory[];

  description?: string;
  wasteImage?: string;

  pickupAddress: string;
  city: string;
  serviceAreaId: string;
  serviceAreaName: string;

  preferredDate: Date;
  preferredTimeSlot: string;
  scheduledDate?: Date;
  scheduledTimeSlot?: string;

  instructions?: string;

  status: string;
  paymentStatus: string;

  estimatedFee: number;
  finalFee?: number;
  amountPaid: number;

  assignedOperatorId?: string;

  collectionDate?: Date;
  collectionNotes?: string;
  collectionProofImage?: string;

  rejectionReason?: string;

  recyclingCenter?: string;
  recyclingNotes?: string;
  recyclingStatus: "PENDING" | "PROCESSED";
}

const collectionCategorySchema = new mongoose.Schema<ICollectionCategory>(
  {
    categoryId: {
      type: String,
      required: true,
    },
    categoryName: {
      type: String,
      required: true,
      trim: true,
    },
    pricePerKg: {
      type: Number,
      required: true,
      min: 0,
    },
    estimatedWeight: {
      type: Number,
      required: true,
      min: 0.01,
    },
    actualWeight: {
      type: Number,
      min: 0,
    },
    recyclableWeight: {
      type: Number,
      min: 0,
    },
    nonRecyclableWeight: {
      type: Number,
      min: 0,
    },
  },
  { _id: false },
);

const collectionRequestSchema = new mongoose.Schema<ICollectionRequest>(
  {
    requestNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // Better Auth user IDs are stored as strings.
    customerId: {
      type: String,
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },

    categories: {
      type: [collectionCategorySchema],
      required: true,
      validate: {
        validator: (value: ICollectionCategory[]) => value.length > 0,
        message: "At least one waste category is required.",
      },
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    wasteImage: {
      type: String,
      trim: true,
    },

    pickupAddress: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    serviceAreaId: {
      type: String,
      required: true,
    },
    serviceAreaName: {
      type: String,
      required: true,
      trim: true,
    },

    preferredDate: {
      type: Date,
      required: true,
    },
    preferredTimeSlot: {
      type: String,
      enum: COLLECTION_TIME_SLOTS,
      required: true,
    },
    scheduledDate: Date,
    scheduledTimeSlot: {
      type: String,
      enum: COLLECTION_TIME_SLOTS,
    },

    instructions: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: Object.values(REQUEST_STATUSES),
      default: REQUEST_STATUSES.REQUESTED,
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUSES),
      default: PAYMENT_STATUSES.UNPAID,
      required: true,
    },

    estimatedFee: {
      type: Number,
      required: true,
      min: 0,
    },
    finalFee: {
      type: Number,
      min: 0,
    },
    amountPaid: {
      type: Number,
      default: 0,
      min: 0,
    },

    assignedOperatorId: {
      type: String,
      index: true,
    },

    collectionDate: Date,
    collectionNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    collectionProofImage: {
      type: String,
      trim: true,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    recyclingCenter: {
      type: String,
      trim: true,
    },
    recyclingNotes: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    recyclingStatus: {
      type: String,
      enum: ["PENDING", "PROCESSED"],
      default: "PENDING",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Customer dashboard queries and request history.
collectionRequestSchema.index({
  customerId: 1,
  createdAt: -1,
});

collectionRequestSchema.index({
  customerId: 1,
  status: 1,
});

// Operator assigned request queries.
collectionRequestSchema.index({
  assignedOperatorId: 1,
  status: 1,
});

const CollectionRequest =
  mongoose.models.CollectionRequest ||
  mongoose.model<ICollectionRequest>(
    "CollectionRequest",
    collectionRequestSchema,
  );

export default CollectionRequest;
