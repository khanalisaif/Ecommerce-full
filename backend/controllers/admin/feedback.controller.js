import Feedback from "../../models/admin/Feedback.model.js";
import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";

export const INITIAL_DUMMY_FEEDBACKS = [
  {
    name: "Priya Sharma",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    note: "Zenpha Ashwagandha Gummies have genuinely changed my daily routine! Better focus at work and much more relaxed sleep. 100% recommended!",
    rating: 5,
    designation: "Verified Buyer • Delhi",
    isActive: true,
    order: 1,
  },
  {
    name: "Rahul Verma",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    note: "Lung Detox Tea tastes surprisingly refreshing and mild. Great aroma, helped me breathe easier after long commutes in the city.",
    rating: 5,
    designation: "Verified Buyer • Mumbai",
    isActive: true,
    order: 2,
  },
  {
    name: "Ananya Patel",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    note: "The Weight Management Herbal Tea has become my favorite morning ritual. Natural ingredients and zero bitter aftertaste!",
    rating: 5,
    designation: "Verified Buyer • Ahmedabad",
    isActive: true,
    order: 3,
  },
  {
    name: "Vikram Malhotra",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    note: "Super fast delivery and elegant packaging. These gummies are tasty yet effective. Love the transparent ingredient list.",
    rating: 5,
    designation: "Fitness Enthusiast • Bengaluru",
    isActive: true,
    order: 4,
  },
  {
    name: "Sneha Reddy",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    note: "Women's Period Care Tea has been such a soothing relief during cramps. The hibiscus rose blend is soothing and very calming.",
    rating: 5,
    designation: "Verified Customer • Hyderabad",
    isActive: true,
    order: 5,
  },
  {
    name: "Arjun Kapoor",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
    note: "Top-notch Ayurvedic products. No artificial sugar rush in gummies, just clean and authentic herbal goodness.",
    rating: 5,
    designation: "Verified Buyer • Pune",
    isActive: true,
    order: 6,
  },
  {
    name: "Pooja Nair",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    note: "Customer service is truly 24/7 and helpful! My order reached within 2 days. The Ashwagandha gummies are exceptional.",
    rating: 5,
    designation: "Verified Buyer • Kerala",
    isActive: true,
    order: 7,
  },
  {
    name: "Rohan Joshi",
    avatar: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80",
    note: "Very impressed with the quality. Usually skeptical about online herbal brands, but Zenpha won my trust completely.",
    rating: 5,
    designation: "Verified Customer • Jaipur",
    isActive: true,
    order: 8,
  },
  {
    name: "Kavita Mehta",
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
    note: "Packaging is gorgeous and the teas taste authentic without any artificial flavors. Will definitely order again!",
    rating: 5,
    designation: "Verified Buyer • Kolkata",
    isActive: true,
    order: 9,
  },
  {
    name: "Amitabh Singhania",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    note: "Great experience from ordering to delivery. Products are authentic, clean and deliver tangible wellness results.",
    rating: 5,
    designation: "Verified Buyer • Chandigarh",
    isActive: true,
    order: 10,
  },
];

// Helper to seed 10 default dummy feedbacks if collection has none
async function ensureSeedFeedbacks() {
  const count = await Feedback.countDocuments();
  if (count === 0) {
    await Feedback.insertMany(INITIAL_DUMMY_FEEDBACKS);
  }
}

// Public: GET /api/user/feedbacks
export const getPublicFeedbacks = asyncHandler(async (req, res) => {
  await ensureSeedFeedbacks();
  const feedbacks = await Feedback.find().sort({ order: 1, createdAt: -1 });
  return res.status(200).json(new ApiResponse(200, { feedbacks }, "Feedbacks retrieved successfully"));
});

// Admin: GET /api/admin/feedbacks
export const getAllFeedbacksAdmin = asyncHandler(async (req, res) => {
  await ensureSeedFeedbacks();
  const feedbacks = await Feedback.find().sort({ order: 1, createdAt: -1 });
  return res.status(200).json(new ApiResponse(200, { feedbacks }, "All feedbacks retrieved successfully"));
});

// Admin: POST /api/admin/feedbacks
export const createFeedback = asyncHandler(async (req, res) => {
  const { name, note, avatar, rating, designation, isActive, order } = req.body;
  if (!name || !note) {
    throw new ApiError(400, "Name and note are required");
  }

  const feedback = await Feedback.create({
    name: name.trim(),
    note: note.trim(),
    avatar: avatar || "",
    rating: rating ? Number(rating) : 5,
    designation: designation ? designation.trim() : "Verified Buyer",
    isActive: isActive !== undefined ? !!isActive : true,
    order: order ? Number(order) : 0,
  });

  return res.status(201).json(new ApiResponse(201, { feedback }, "Feedback created successfully"));
});

// Admin: PUT /api/admin/feedbacks/:id
export const updateFeedback = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, note, avatar, rating, designation, isActive, order } = req.body;

  const feedback = await Feedback.findById(id);
  if (!feedback) {
    throw new ApiError(404, "Feedback not found");
  }

  if (name !== undefined) feedback.name = name.trim();
  if (note !== undefined) feedback.note = note.trim();
  if (avatar !== undefined) feedback.avatar = avatar;
  if (rating !== undefined) feedback.rating = Number(rating);
  if (designation !== undefined) feedback.designation = designation.trim();
  if (isActive !== undefined) feedback.isActive = !!isActive;
  if (order !== undefined) feedback.order = Number(order);

  await feedback.save();
  return res.status(200).json(new ApiResponse(200, { feedback }, "Feedback updated successfully"));
});

// Admin: DELETE /api/admin/feedbacks/:id
export const deleteFeedback = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const feedback = await Feedback.findById(id);
  if (!feedback) {
    throw new ApiError(404, "Feedback not found");
  }

  await Feedback.findByIdAndDelete(id);
  return res.status(200).json(new ApiResponse(200, { id }, "Feedback deleted successfully"));
});
