import Payment from "../models/payment.model.js";
import Order from "../models/order.model.js";
import { ensurePaymentRecord } from "../services/payment-record.service.js";

export const getAdminPayments = async (req, res) => {
  try {
    const paidOrders = await Order.find({ "payment.status": "Paid" }).lean();
    const existingPaymentIds = new Set(
      (await Payment.find({}, { razorpayPaymentId: 1 }).lean())
        .map((payment) => payment.razorpayPaymentId)
    );
    const missingRecords = paidOrders.filter((order) =>
      !existingPaymentIds.has(order.payment?.razorpayPaymentId)
    );
    await Promise.all(missingRecords.map(ensurePaymentRecord));

    const { status, search } = req.query;
    const filter = {};
    if (status && status !== "All") filter.status = status;
    if (search?.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { orderNumber: regex },
        { razorpayPaymentId: regex },
        { razorpayOrderId: regex },
        { "customerSnapshot.name": regex },
        { "customerSnapshot.email": regex },
      ];
    }

    const payments = await Payment.find(filter).sort({ paidAt: -1 }).lean();
    return res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to load payment records",
    });
  }
};
