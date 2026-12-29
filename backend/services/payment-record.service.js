import Payment from "../models/payment.model.js";

export async function ensurePaymentRecord(order) {
  const payment = order.payment;
  return Payment.findOneAndUpdate(
    { razorpayPaymentId: payment.razorpayPaymentId },
    {
      $setOnInsert: {
        order: order._id,
        customer: order.customer,
        orderNumber: order.orderNumber,
        customerSnapshot: {
          name: order.customerSnapshot?.name || "",
          email: order.customerSnapshot?.email || "",
          phone: order.customerSnapshot?.phone || "",
        },
        gateway: payment.gateway || "Razorpay",
        method: payment.method || "Razorpay Prepaid",
        amountPaise: Math.round(Number(order.pricing?.total || 0) * 100),
        currency: "INR",
        status: payment.status === "COD" ? "COD" : "Paid",
        razorpayOrderId: payment.razorpayOrderId,
        razorpayPaymentId: payment.razorpayPaymentId,
        isDummyMode: Boolean(payment.isDummyMode),
        paidAt: payment.paidAt || order.createdAt || new Date(),
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}
