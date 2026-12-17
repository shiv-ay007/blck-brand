import crypto from "crypto";
import Order from "../models/order.model.js";
import Payment from "../models/payment.model.js";
import ReturnRequest from "../models/return.model.js";
import {
  normalizeDelhiveryWebhookEvent,
} from "../services/delhivery.service.js";
import { verifyRazorpayWebhookSignature } from "../services/razorpay.service.js";
import { recordPaymentRefund } from "../services/payment-refund.service.js";

function secretMatches(received, expected) {
  if (!received || !expected) return false;
  const left = Buffer.from(String(received));
  const right = Buffer.from(String(expected));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function eventAlreadyStored(history, event) {
  return (history || []).some((scan) =>
    scan.status === event.status &&
    scan.location === event.location &&
    new Date(scan.timestamp).getTime() === event.timestamp.getTime()
  );
}

function isLatestEvent(history, event) {
  const latestTime = (history || []).reduce(
    (latest, scan) => Math.max(latest, new Date(scan.timestamp).getTime()),
    0
  );
  return event.timestamp.getTime() >= latestTime;
}

function mapShipmentStatus(status) {
  const normalized = String(status || "").toLowerCase();
  if (normalized.includes("delivered")) return "Delivered";
  if (normalized.includes("out for delivery") || normalized.includes("dispatched")) return "Out for Delivery";
  if (normalized.includes("in transit") || normalized.includes("picked up") || normalized.includes("reached")) return "In Transit";
  if (normalized.includes("cancel") || normalized.includes("rto")) return "Cancelled";
  return "Shipped";
}

export const handleDelhiveryWebhook = async (req, res) => {
  const secret = process.env.DELHIVERY_WEBHOOK_SECRET;
  const supplied = req.get("x-delhivery-webhook-secret");
  if (!secret) {
    return res.status(503).json({ success: false, message: "Delhivery webhook secret is not configured" });
  }
  if (!secretMatches(supplied, secret)) {
    return res.status(401).json({ success: false, message: "Invalid Delhivery webhook secret" });
  }

  try {
    const rawBody = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : "";
    const payload = JSON.parse(rawBody);
    const event = normalizeDelhiveryWebhookEvent(payload);
    if (!event) return res.status(400).json({ success: false, message: "Webhook payload has no AWB/status" });

    const returnRequest = await ReturnRequest.findOne({ "delhivery.awb": event.awb });
    if (returnRequest) {
      const isLatest = isLatestEvent(returnRequest.delhivery.trackingHistory, event);
      if (!eventAlreadyStored(returnRequest.delhivery.trackingHistory, event)) {
        returnRequest.delhivery.trackingHistory.push(event);
      }
      returnRequest.delhivery.trackingHistory.sort(
        (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
      );
      if (isLatest) {
        returnRequest.delhivery.status = event.status;
        returnRequest.delhivery.lastTrackedAt = new Date();
        const status = event.status.toLowerCase();
        const canAdvance = !["Received", "Refund Processing", "Refunded", "Rejected"].includes(returnRequest.status);
        if (canAdvance && /delivered|dto|received/.test(status)) returnRequest.status = "Received";
        else if (canAdvance && /pickup failed|pickup cancelled|cancelled/.test(status)) returnRequest.status = "Pickup Failed";
        else if (canAdvance && /in transit|picked up|dispatched/.test(status) && returnRequest.status === "Pickup Scheduled") {
          returnRequest.status = "In Transit";
        }
      }
      await returnRequest.save();
      return res.status(200).json({ success: true, message: "Return tracking event saved" });
    }

    const order = await Order.findOne({ "delhivery.awb": event.awb });
    if (!order) return res.status(404).json({ success: false, message: "No order or return matches this AWB" });
    const isLatest = isLatestEvent(order.delhivery.trackingHistory, event);
    if (!eventAlreadyStored(order.delhivery.trackingHistory, event)) {
      order.delhivery.trackingHistory.push(event);
    }
    order.delhivery.trackingHistory.sort(
      (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
    );
    if (isLatest) {
      order.delhivery.status = event.status;
      order.delhivery.location = event.location;
      order.delhivery.lastTrackedAt = new Date();
      order.orderStatus = mapShipmentStatus(event.status);
      if (order.orderStatus === "Delivered" && !order.deliveredAt) {
        order.deliveredAt = event.timestamp;
      }
    }
    await order.save();
    return res.status(200).json({ success: true, message: "Shipment tracking event saved" });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message || "Invalid Delhivery webhook payload" });
  }
};

export const handleRazorpayWebhook = async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    return res.status(503).json({ success: false, message: "Razorpay webhook secret is not configured" });
  }
  const signature = req.get("x-razorpay-signature");
  if (!verifyRazorpayWebhookSignature({
    rawBody: req.body,
    signature,
    webhookSecret: secret,
  })) {
    return res.status(401).json({ success: false, message: "Invalid Razorpay webhook signature" });
  }

  try {
    const payload = JSON.parse(req.body.toString("utf8"));
    const eventName = payload?.event;
    if (!["refund.processed", "refund.failed"].includes(eventName)) {
      return res.status(200).json({ success: true, message: "Webhook event ignored" });
    }

    const refund = payload?.payload?.refund?.entity;
    if (!refund?.id || !refund?.payment_id) {
      return res.status(400).json({ success: false, message: "Refund webhook is missing refund/payment IDs" });
    }
    const status = eventName === "refund.processed" ? "Processed" : "Failed";
    const payment = await Payment.findOne({ razorpayPaymentId: refund.payment_id });
    if (!payment) return res.status(404).json({ success: false, message: "Payment record not found" });
    await recordPaymentRefund({
      razorpayPaymentId: refund.payment_id,
      refundId: refund.id,
      amountPaise: Number(refund.amount) || 0,
      status,
      failureReason: status === "Failed" ? "Razorpay marked refund as failed" : "",
    });

    const returnNumber = refund.notes?.returnNumber || refund.receipt;
    const returnFilter = {
      "refund.gatewayRefundId": { $in: [refund.id, "", null] },
    };
    if (returnNumber) returnFilter.returnNumber = returnNumber;
    else returnFilter["refund.gatewayRefundId"] = refund.id;
    await ReturnRequest.findOneAndUpdate(
      returnFilter,
      {
        $set: {
          "refund.status": status,
          "refund.amount": Number(refund.amount) / 100,
          "refund.gatewayRefundId": refund.id,
          "refund.processedAt": status === "Processed" ? new Date() : null,
          "refund.failureReason": status === "Failed" ? "Razorpay marked refund as failed" : "",
          status: status === "Processed" ? "Refunded" : "Received",
          active: status !== "Processed",
        },
      },
      { new: true }
    );

    return res.status(200).json({ success: true, message: `Refund marked ${status.toLowerCase()}` });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message || "Invalid Razorpay webhook payload" });
  }
};
