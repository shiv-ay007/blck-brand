import Category from "../models/category.model.js";
import Product from "../models/product.model.js";
import Customer from "../models/customer.model.js";
import Discount from "../models/discount.model.js";
import ComboPair from "../models/comboPair.model.js";
import BundleCombo from "../models/bundleCombo.model.js";
import Gallery from "../models/gallery.model.js";
import Blog from "../models/blog.model.js";
import Order from "../models/order.model.js";
import Payment from "../models/payment.model.js";

// GET /api/dashboard (Single Admin Dashboard API)
export const getDashboardStats = async (_req, res) => {
  try {
    const [
      totalCategories,
      activeCategories,
      totalProducts,
      activeProducts,
      lowStockProducts,
      totalCustomers,
      activeCustomers,
      activeBuyers,
      totalDiscounts,
      activeDiscounts,
      totalComboPairs,
      totalBundleCombos,
      totalGallery,
      activeGallery,
      totalBlogs,
      activeBlogs,
      orderSummary,
      paymentSummary,
      categoryDistribution,
      recentCustomers,
    ] = await Promise.all([
      Category.countDocuments({ isDeleted: false }),
      Category.countDocuments({ isDeleted: false, isActive: true }),
      Product.countDocuments({ isDeleted: false }),
      Product.countDocuments({ isDeleted: false, isActive: true }),
      Product.countDocuments({ isDeleted: false, stock: { $lte: 5 } }),
      Customer.countDocuments(),
      Customer.countDocuments({ isActive: true }),
      Customer.countDocuments({ activeBuyer: true }),
      Discount.countDocuments({ isDeleted: false }),
      Discount.countDocuments({ isDeleted: false, isActive: true }),
      ComboPair.countDocuments({ isDeleted: false }),
      BundleCombo.countDocuments({ isDeleted: false }),
      Gallery.countDocuments({ isDeleted: false }),
      Gallery.countDocuments({ isDeleted: false, isActive: true }),
      Blog.countDocuments({ isDeleted: false }),
      Blog.countDocuments({ isDeleted: false, isActive: true }),
      Order.aggregate([
        { $match: { "payment.status": "Paid" } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            revenue: { $sum: { $ifNull: ["$pricing.total", 0] } },
          },
        },
      ]),
      Payment.aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            paidAmountPaise: { $sum: "$amountPaise" },
          },
        },
      ]),
      Product.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
        {
          $lookup: {
            from: "categories",
            localField: "_id",
            foreignField: "_id",
            as: "cat",
          },
        },
        { $unwind: { path: "$cat", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 0,
            name: { $ifNull: ["$cat.name", "Uncategorized"] },
            count: 1,
          },
        },
        { $sort: { count: -1 } },
      ]),
      Customer.find()
        .select("customerId name email phone activeBuyer totalOrders totalSpent createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const orders = orderSummary[0] || {};
    const payments = paymentSummary[0] || {};

    return res.status(200).json({
      success: true,
      data: {
        categories: {
          total: totalCategories,
          active: activeCategories,
          inactive: Math.max(0, totalCategories - activeCategories),
        },
        products: {
          total: totalProducts,
          active: activeProducts,
          inactive: Math.max(0, totalProducts - activeProducts),
          lowStock: lowStockProducts,
        },
        customers: {
          total: totalCustomers,
          active: activeCustomers,
          inactive: Math.max(0, totalCustomers - activeCustomers),
          activeBuyers,
        },
        discounts: {
          total: totalDiscounts,
          active: activeDiscounts,
          inactive: Math.max(0, totalDiscounts - activeDiscounts),
        },
        combos: {
          comboPairs: totalComboPairs,
          bundleCombos: totalBundleCombos,
          total: totalComboPairs + totalBundleCombos,
        },
        gallery: {
          total: totalGallery,
          active: activeGallery,
        },
        blogs: {
          total: totalBlogs,
          active: activeBlogs,
        },
        orders: {
          total: orders.total || 0,
          revenue: orders.revenue || 0,
        },
        payments: {
          total: payments.total || 0,
          paidAmount: (payments.paidAmountPaise || 0) / 100,
        },
        charts: {
          categoryDistribution,
          inventoryOverview: [
            { name: "Active", value: activeProducts },
            { name: "Low Stock", value: lowStockProducts },
            { name: "Inactive", value: Math.max(0, totalProducts - activeProducts) },
          ],
        },
        recentCustomers,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
