import express from "express";

// user-side (auth-protected)
import userAuthRoutes from "./user/auth.routes.js";
import userProfileRoutes from "./user/profile.routes.js";
import userAddressRoutes from "./user/address.routes.js";
import userWishlistRoutes from "./user/wishlist.routes.js";
import userCartRoutes from "./user/cart.routes.js";
import userOrderRoutes from "./user/order.routes.js";
import userReviewRoutes from "./user/review.routes.js";
import userPaymentMethodRoutes from "./user/paymentMethod.routes.js";
import userPreferencesRoutes from "./user/preferences.routes.js";
import userCouponRoutes from "./user/coupon.routes.js";
import userCoinsRoutes from "./user/coins.routes.js";
import userWalletRoutes from "./user/wallet.routes.js";
import razorpayRoutes from "./user/razorpay.routes.js";

// storefront (public, but grouped under user/ folder per project structure)
import productRoutes, { searchProducts } from "./user/product.routes.js";
import categoryRoutes from "./user/category.routes.js";
import siteContentRoutes from "./user/siteContent.routes.js";
import chatRoutes from "./user/chat.routes.js";
import subscribeRoutes from "./user/subscribe.routes.js";
import deliveryRoutes from "./user/delivery.routes.js";
import userFeedbackRoutes from "./user/feedback.routes.js";

// admin-side (auth-protected except /admin/auth)
import adminAuthRoutes from "./admin/auth.routes.js";
import adminProductRoutes from "./admin/product.routes.js";
import adminCategoryRoutes from "./admin/category.routes.js";
import adminOrderRoutes from "./admin/order.routes.js";
import adminCustomerRoutes from "./admin/customer.routes.js";
import adminDashboardRoutes from "./admin/dashboard.routes.js";
import adminSiteContentRoutes from "./admin/siteContent.routes.js";
import adminBroadcastRoutes from "./admin/broadcast.routes.js";
import adminCouponRoutes from "./admin/coupon.routes.js";
import analyticsRoutes from "./admin/analytics.routes.js";
import adminFeedbackRoutes from "./admin/feedback.routes.js";

const router = express.Router();

// ---------- User (account) ----------
router.use("/user/auth", userAuthRoutes);
router.use("/user/profile", userProfileRoutes);
router.use("/user/addresses", userAddressRoutes);
router.use("/user/wishlist", userWishlistRoutes);
router.use("/user/cart", userCartRoutes);
router.use("/user/orders", userOrderRoutes);
router.use("/user/reviews", userReviewRoutes);
router.use("/user/payment-methods", userPaymentMethodRoutes);
router.use("/user/preferences", userPreferencesRoutes);
router.use("/user/coupons", userCouponRoutes);
router.use("/user/coins", userCoinsRoutes);
router.use("/user/wallet", userWalletRoutes);
router.use("/razorpay", razorpayRoutes);   // /razorpay/create-order, /razorpay/verify-payment

// ---------- Storefront (public browsing) ----------
router.use("/user/products", productRoutes);
router.use("/user/categories", categoryRoutes);
router.get("/user/search", searchProducts);
router.use("/content", siteContentRoutes); // /content, /content/:key — generic CMS key/value store (public read)
router.use("/chat", chatRoutes); // /chat — AI shopping assistant
router.use("/user/subscribe", subscribeRoutes); // /user/subscribe — newsletter email subscription (public)
router.use("/user/unsubscribe", subscribeRoutes); // /user/unsubscribe/:token — direct unsubscribe alias
router.use("/user/delivery", deliveryRoutes); // /user/delivery/tat, /user/delivery/serviceability — Delhivery TAT & pincode check (public)
router.use("/user/feedbacks", userFeedbackRoutes); // /user/feedbacks — public customer testimonials

// ---------- Admin ----------
router.use("/admin/auth", adminAuthRoutes);
router.use("/admin/products", adminProductRoutes);
router.use("/admin/categories", adminCategoryRoutes);
router.use("/admin/orders", adminOrderRoutes);
router.use("/admin/customers", adminCustomerRoutes);
router.use("/admin/dashboard", adminDashboardRoutes);
router.use("/admin/content", adminSiteContentRoutes); // /admin/content/:key — generic CMS key/value store (admin write)
router.use("/admin/broadcast", adminBroadcastRoutes);
router.use("/admin/coupons", adminCouponRoutes);
router.use("/admin/feedbacks", adminFeedbackRoutes); // /admin/feedbacks — manage feedbacks/testimonials
router.use("/analytics", analyticsRoutes); // POST /analytics/product-view (public+optional auth), GET /analytics/products, GET /analytics/products/:id/viewers (admin)

export default router;
