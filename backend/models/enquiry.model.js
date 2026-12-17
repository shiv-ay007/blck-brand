import mongoose from "mongoose";
import Counter from "./counter.model.js";

const enquirySchema = new mongoose.Schema(
  {
    enquiryCode: {
      type: String,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["New", "In Progress", "Resolved"],
      default: "New",
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

enquirySchema.pre("save", async function () {
  if (!this.isNew || this.enquiryCode) return;
  const counter = await Counter.findByIdAndUpdate(
    "enquiryNumber",
    { $inc: { seq: 1 } },
    { returnDocument: "after", upsert: true }
  );
  this.enquiryCode = `ENQ-${1000 + (counter?.seq || 1)}`;
});

const Enquiry = mongoose.model("Enquiry", enquirySchema);

export default Enquiry;
