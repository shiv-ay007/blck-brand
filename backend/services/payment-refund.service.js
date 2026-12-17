import Payment from "../models/payment.model.js";

export async function recordPaymentRefund({
  razorpayPaymentId,
  refundId,
  amountPaise,
  status,
  reason = "",
  failureReason = "",
}) {
  const payment = await Payment.findOne({ razorpayPaymentId });
  if (!payment) return null;

  await Payment.updateOne(
    {
      _id: payment._id,
      "refunds.razorpayRefundId": { $ne: refundId },
    },
    {
      $push: {
        refunds: {
          razorpayRefundId: refundId,
          amountPaise,
          status,
          reason,
          processedAt: status === "Processed" ? new Date() : null,
          failureReason,
        },
      },
    }
  );
  await Payment.updateOne(
    {
      _id: payment._id,
      "refunds.razorpayRefundId": refundId,
      "refunds.status": "Pending",
    },
    {
      $set: {
        "refunds.$.status": status,
        "refunds.$.processedAt": status === "Processed" ? new Date() : null,
        "refunds.$.failureReason": failureReason,
      },
    }
  );

  const latestPayment = await Payment.findById(payment._id);
  const processedPaise = latestPayment.refunds
    .filter((refund) => refund.status === "Processed")
    .reduce((sum, refund) => sum + refund.amountPaise, 0);
  const nextStatus = processedPaise >= latestPayment.amountPaise
    ? "Refunded"
    : processedPaise > 0
      ? "Partially Refunded"
      : "Paid";

  if (nextStatus === "Refunded") {
    await Payment.updateOne(
      { _id: latestPayment._id, status: { $ne: "Refunded" } },
      { $set: { status: nextStatus } }
    );
  } else if (nextStatus === "Partially Refunded") {
    await Payment.updateOne(
      { _id: latestPayment._id, status: { $nin: ["Partially Refunded", "Refunded"] } },
      { $set: { status: nextStatus } }
    );
  }

  return Payment.findById(latestPayment._id);
}
