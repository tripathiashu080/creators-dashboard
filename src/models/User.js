
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // Creator profile
    name: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },
    firstName: {
      type: String,
      trim: true,
      maxlength: 50,
      default: "",
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: 50,
      default: "",
    },
    username: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
      maxlength: 30,
    },
    profilePhoto: {
      type: String,
      default: "",
    },

    // Account details
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["creator"],
      default: "creator",
    },

    // Password reset
    resetPasswordTokenHash: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

export default mongoose.models.User ||
  mongoose.model("User", userSchema);
