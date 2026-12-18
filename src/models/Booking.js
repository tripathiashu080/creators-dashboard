
import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema(
  {
    creator: {
      type: String,
      required: true,
      index: true,
    },

    reference: {
      type: String,
      required: true,
      unique: true,
    },

    date: {
      type: String,
      required: true,
    },

    time: {
      type: String,
      required: true,
    },

    startMinutes: {
      type: Number,
      required: true,
    },

    duration: {
      type: Number,
      required: true,
      default: 30,
    },

    customer: {
      name: {
        type: String,
        required: true,
        trim: true,
      },

      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
      },

      message: {
        type: String,
        default: "",
        maxlength: 2000,
      },
    },

    amount: {
      type: Number,
      required: true,
      default: 999,
    },

    status: {
      type: String,
      enum: ["Pending", "Confirmed", "Cancelled"],
      default: "Pending",
    },

    cancellationReason: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },

    cancellationMessage: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

BookingSchema.index(
  { creator: 1, date: 1, startMinutes: 1 },
  { unique: true }
);

const Booking =
  mongoose.models.Booking ||
  mongoose.model("Booking", BookingSchema);

export default Booking;
