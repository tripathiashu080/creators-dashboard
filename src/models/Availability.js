
import mongoose from "mongoose";

const TimeSlotSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    start: { type: String, required: true },
    end: { type: String, required: true },
  },
  { _id: false }
);

const DaySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    enabled: { type: Boolean, default: false },
    slots: { type: [TimeSlotSchema], default: [] },
  },
  { _id: false }
);

const BookingRulesSchema = new mongoose.Schema(
  {
    breakBetweenCalls: { type: String, default: "15 min" },
    noticeBeforeBooking: { type: String, default: "24 hours" },
    bookUpTo: { type: String, default: "30 days ahead" },
  },
  { _id: false }
);

const UnavailableDateNoteSchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },
  },
  { _id: false }
);

const AvailabilitySchema = new mongoose.Schema(
  {
    creator: { type: String, required: true, unique: true, index: true },
    timezone: { type: String, default: "Asia/Kolkata" },
    days: { type: [DaySchema], default: [] },
    unavailableDates: { type: [String], default: [] },
    unavailableDateNotes: {
      type: [UnavailableDateNoteSchema],
      default: [],
    },
    bookingRules: { type: BookingRulesSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export default mongoose.models.Availability ||
  mongoose.model("Availability", AvailabilitySchema);
