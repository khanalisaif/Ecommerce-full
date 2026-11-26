import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    note: { type: String, required: true, trim: true },
    avatar: { type: String, default: "" },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    designation: { type: String, default: "Verified Buyer", trim: true },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Feedback = mongoose.model("CustomerFeedback", feedbackSchema, "customer_feedbacks");
export default Feedback;
