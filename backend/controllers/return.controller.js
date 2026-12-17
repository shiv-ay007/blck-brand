import mongoose from "mongoose";
import Order from "../models/order.model.js";
import Payment from "../models/payment.model.js";
import ReturnRequest from "../models/return.model.js";
import {
  createDelhiveryReturnPickup,
  trackDelhiveryShipment,
} from "../services/delhivery.service.js";
import { createRazorpayRefund } from "../services/razorpay.service.js";
import { ensurePaymentRecord } from "../services/payment-record.service.js";
import { recordPaymentRefund } from "../services/payment-refund.service.js";

const RETURN_WINDOW_DAYS = 7;
const RETURNABLE_STATUSES = [
  "Requested",
  "Approval Processing",
  "Approved",
  "Pickup Scheduled",
  "Pickup Failed",
  "In Transit",
  "Received",
  "Refund Processing",
  "Refunded",
];

function getDeliveredAt(order) {
  if (order.deliveredAt) return new Date(order.deliveredAt);
  const deliveredEvent = [...(order.delhivery?.trackingHistory || [])]
    .reverse()
    .find((event) => /delivered/i.test(event.status));
  if (deliveredEvent?.timestamp) return new Date(deliveredEvent.timestamp);
  if (order.orderStatus === "Delivered") return new Date(order.updatedAt || order.createdAt);
  return null;
}

function returnItemKey(item) {
  return [item.itemType, item.itemId, item.size || "Free Size"].join("|");
}

export const getMyReturns = async (req, res) => {
  try {
    const returns = await ReturnRequest.find({ customer: req.customer._id })
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, count: returns.length, data: returns });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const createReturnRequest = async (req, res) => {
  try {
    const { orderId, items: requestedItems, reason } = req.body;
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ success: false, message: "Invalid order ID" });
    }
    if (!Array.isArray(requestedItems) || !requestedItems.length) {
      return res.status(400).json({ success: false, message: "Select at least one item to return" });
    }
    if (typeof reason !== "string" || !reason.trim() || reason.trim().length > 500) {
      return res.status(400).json({ success: false, message: "Add a return reason (up to 500 characters)" });
    }

    const order = await Order.findOne({
      _id: orderId,
      customer: req.customer._id,
      "payment.status": "Paid",
    }).lean();
    if (!order) return res.status(404).json({ success: false, message: "Paid order not found" });
    if (order.orderStatus !== "Delivered") {
      return res.status(400).json({ success: false, message: "Returns can only be requested after delivery" });
    }
    if (await ReturnRequest.exists({ order: order._id, active: true })) {
      return res.status(409).json({
        success: false,
        message: "An active return request already exists for this order",
      });
    }

    const deliveredAt = getDeliveredAt(order);
    if (!deliveredAt || Date.now() - deliveredAt.getTime() > RETURN_WINDOW_DAYS * 86400000) {
      return res.status(400).json({
        success: false,
        message: `Return requests must be submitted within ${RETURN_WINDOW_DAYS} days of delivery`,
      });
    }

    const previousReturns = await ReturnRequest.find({
      order: order._id,
      status: { $in: RETURNABLE_STATUSES },
    }).select("items");
    const alreadyRequested = new Map();
    previousReturns.forEach((request) => {
      request.items.forEach((item) => {
        const key = returnItemKey(item);
        alreadyRequested.set(key, (alreadyRequested.get(key) || 0) + item.qty);
      });
    });

    const resolvedItems = [];
    const requestedKeys = new Set();
    const subtotal = Number(order.pricing?.subtotal || 0);
    const discountFactor = subtotal > 0
      ? Math.max(0, (subtotal - Number(order.pricing?.discountAmount || 0)) / subtotal)
      : 1;
    let amount = 0;

    for (const requested of requestedItems) {
      const qty = Number(requested?.qty);
      if (!Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ success: false, message: "Return quantity must be a positive whole number" });
      }
      const item = order.items.find((line) =>
        line.itemId === String(requested.itemId) &&
        line.itemType === requested.itemType &&
        (line.size || "Free Size") === (String(requested.size || "Free Size"))
      );
      if (!item) return res.status(400).json({ success: false, message: "Selected item is not part of this order" });
      const key = returnItemKey(item);
      if (requestedKeys.has(key)) {
        return res.status(400).json({ success: false, message: "Each item/size can only be selected once per request" });
      }
      requestedKeys.add(key);
      if ((alreadyRequested.get(key) || 0) + qty > item.qty) {
        return res.status(400).json({
          success: false,
          message: `Only ${Math.max(0, item.qty - (alreadyRequested.get(key) || 0))} unit(s) of ${item.name} remain eligible for return`,
        });
      }
      const itemRefund = Math.round(Number(item.unitPrice) * qty * discountFactor * 100) / 100;
      amount += itemRefund;
      resolvedItems.push({
        itemId: item.itemId,
        itemType: item.itemType,
        name: item.name,
        image: item.image,
        size: item.size,
        qty,
        refundAmount: itemRefund,
      });
    }

    if (amount <= 0) {
      return res.status(400).json({ success: false, message: "No refundable item value was found" });
    }

    const returnRequest = await ReturnRequest.create({
      order: order._id,
      customer: req.customer._id,
      orderNumber: order.orderNumber,
      customerSnapshot: {
        name: order.customerSnapshot?.name || "",
        email: order.customerSnapshot?.email || "",
        phone: order.customerSnapshot?.phone || "",
      },
      items: resolvedItems,
      amount,
      reason: reason.trim(),
    });
    return res.status(201).json({
      success: true,
      message: "Return request submitted for review",
      data: returnRequest,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An active return request already exists for this order",
      });
    }
    return res.status(500).json({ success: false, message: error.message || "Unable to submit return request" });
  }
};

export const getAdminReturns = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== "All") filter.status = req.query.status;
    const returns = await ReturnRequest.find(filter).sort({ createdAt: -1 }).lean();
    return res.status(200).json({ success: true, count: returns.length, data: returns });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const approveReturn = async (req, res) => {
  const returnRequest = await ReturnRequest.findOneAndUpdate(
    { _id: req.params.id, status: { $in: ["Requested", "Pickup Failed"] } },
    { $set: { status: "Approval Processing", adminNote: "" } },
    { new: true }
  );
  if (!returnRequest) {
    return res.status(409).json({ success: false, message: "Return is not awaiting approval" });
  }

  try {
    const order = await Order.findById(returnRequest.order);
    if (!order) throw new Error("Original order was not found");
    const pickup = await createDelhiveryReturnPickup({ returnRequest, order });
    returnRequest.status = "Pickup Scheduled";
    returnRequest.delhivery = {
      awb: pickup.awb,
      status: pickup.status,
      pickupLocation: pickup.pickupLocation,
      lastTrackedAt: new Date(),
      isDummyMode: pickup.isDummyMode,
      trackingHistory: pickup.trackingHistory,
      rawResponse: pickup.rawResponse,
    };
    await returnRequest.save();
    return res.status(200).json({
      success: true,
      message: `Return approved and Delhivery pickup scheduled · AWB ${pickup.awb}`,
      data: returnRequest,
    });
  } catch (error) {
    returnRequest.status = "Requested";
    returnRequest.adminNote = `Pickup could not be created: ${error.message}`;
    await returnRequest.save();
    return res.status(502).json({ success: false, message: error.message || "Could not create Delhivery return pickup" });
  }
};

export const rejectReturn = async (req, res) => {
  const note = String(req.body?.adminNote || "").trim();
  const returnRequest = await ReturnRequest.findOneAndUpdate(
    { _id: req.params.id, status: "Requested" },
    { $set: { status: "Rejected", active: false, adminNote: note || "Return request rejected by admin" } },
    { new: true }
  );
  if (!returnRequest) {
    return res.status(409).json({ success: false, message: "Return is not awaiting review" });
  }
  return res.status(200).json({ success: true, message: "Return request rejected", data: returnRequest });
};

export const markReturnReceived = async (req, res) => {
  const returnRequest = await ReturnRequest.findOneAndUpdate(
    { _id: req.params.id, status: { $in: ["Pickup Scheduled", "In Transit"] } },
    {
      $set: {
        status: "Received",
        adminNote: String(req.body?.adminNote || "Returned items received and inspected").trim(),
      },
      $push: {
        "delhivery.trackingHistory": {
          status: "Received at BLCK",
          location: "BLCK Returns",
          remarks: "Return parcel received and inspected by admin",
          timestamp: new Date(),
        },
      },
    },
    { new: true, runValidators: true }
  );
  if (!returnRequest) {
    return res.status(409).json({ success: false, message: "Only an approved return in pickup/transit can be marked received" });
  }
  return res.status(200).json({ success: true, message: "Return marked received; refund is ready to initiate", data: returnRequest });
};

export const initiateReturnRefund = async (req, res) => {
  const eligibleReturn = await ReturnRequest.findOne({
    _id: req.params.id,
    status: "Received",
    "refund.status": { $in: ["Not Initiated", "Failed"] },
  });
  if (!eligibleReturn) {
    return res.status(409).json({ success: false, message: "Return must be received and not already refunded before initiating a refund" });
  }
  const returnRequest = await ReturnRequest.findOneAndUpdate(
    { _id: req.params.id, status: "Received", "refund.status": { $in: ["Not Initiated", "Failed"] } },
    {
      $set: {
        status: "Refund Processing",
        "refund.status": "Pending",
        "refund.amount": eligibleReturn.amount,
        "refund.failureReason": "",
        "refund.initiatedAt": new Date(),
      },
    },
    { new: true }
  );
  if (!returnRequest) {
    return res.status(409).json({ success: false, message: "Return refund is already being processed" });
  }

  let payment;
  let requestedPaise;
  let alreadyRefunded;
  let result;
  try {
    const order = await Order.findById(returnRequest.order);
    if (!order) throw new Error("The original order was not found");
    payment = await Payment.findOne({ order: returnRequest.order }) ||
      await ensurePaymentRecord(order);
    alreadyRefunded = payment.refunds.reduce(
      (sum, refund) => sum + (refund.status === "Failed" ? 0 : refund.amountPaise),
      0
    );
    requestedPaise = Math.round(returnRequest.amount * 100);
    const refundablePaise = payment.amountPaise - alreadyRefunded;
    if (requestedPaise < 1 || requestedPaise > refundablePaise) {
      throw new Error("Refund amount exceeds the remaining captured payment");
    }

    result = await createRazorpayRefund({
      paymentId: payment.razorpayPaymentId,
      amountPaise: requestedPaise,
      receipt: returnRequest.returnNumber,
      notes: {
        orderNumber: order.orderNumber,
        returnNumber: returnRequest.returnNumber,
      },
    });
  } catch (error) {
    if (error.refundOutcomeUnknown) {
      const message =
        "Razorpay response was interrupted. Check Razorpay Dashboard/webhook before retrying.";
      await ReturnRequest.updateOne(
        {
          _id: returnRequest._id,
          status: "Refund Processing",
          "refund.gatewayRefundId": "",
        },
        { $set: { "refund.failureReason": message } }
      );
      return res.status(502).json({ success: false, message });
    }
    returnRequest.status = "Received";
    returnRequest.refund.status = "Failed";
    returnRequest.refund.failureReason = error.message;
    await returnRequest.save();
    return res.status(502).json({ success: false, message: error.message || "Razorpay refund could not be initiated" });
  }

  const gatewayRefund = result.refund;
  const refundStatus = gatewayRefund.status === "processed" ? "Processed" : "Pending";
  try {
    await recordPaymentRefund({
      razorpayPaymentId: payment.razorpayPaymentId,
      refundId: gatewayRefund.id,
      amountPaise: requestedPaise,
      status: refundStatus,
      reason: returnRequest.reason,
    });
    const savedReturn = await ReturnRequest.findOneAndUpdate(
      {
        _id: returnRequest._id,
        status: "Refund Processing",
        "refund.gatewayRefundId": { $in: ["", null, gatewayRefund.id] },
      },
      {
        $set: {
          status: refundStatus === "Processed" ? "Refunded" : "Refund Processing",
          active: refundStatus !== "Processed",
          "refund.status": refundStatus,
          "refund.amount": requestedPaise / 100,
          "refund.gatewayRefundId": gatewayRefund.id,
          "refund.processedAt": refundStatus === "Processed" ? new Date() : null,
          "refund.isDummyMode": result.isDummyMode,
          "refund.failureReason": "",
        },
      },
      { new: true }
    );
    if (!savedReturn) {
      const latestReturn = await ReturnRequest.findById(returnRequest._id);
      if (latestReturn?.refund.gatewayRefundId === gatewayRefund.id) {
        if (latestReturn.refund.status === "Failed") {
          return res.status(502).json({
            success: false,
            message: latestReturn.refund.failureReason || "Razorpay marked the refund as failed",
          });
        }
        return res.status(200).json({
          success: true,
          message: latestReturn.refund.status === "Processed"
            ? "Refund processed successfully"
            : "Refund submitted; awaiting Razorpay confirmation",
          data: latestReturn,
        });
      }
      return res.status(409).json({ success: false, message: "Refund status changed while processing" });
    }
    return res.status(200).json({
      success: true,
      message: refundStatus === "Processed" ? "Refund processed successfully" : "Refund submitted; awaiting Razorpay confirmation",
      data: savedReturn,
    });
  } catch (error) {
    const message = `Razorpay accepted the refund, but the local payment ledger could not be updated: ${error.message}`;
    await ReturnRequest.updateOne(
      { _id: returnRequest._id, status: "Refund Processing" },
      { $set: { "refund.failureReason": message } }
    );
    return res.status(500).json({
      success: false,
      message,
    });
  }
};

async function syncReturnTracking(returnRequest) {
  const order = await Order.findById(returnRequest.order).lean();
  if (!order) throw new Error("Original order was not found");
  order.delhivery = {
    ...order.delhivery,
    awb: returnRequest.delhivery.awb,
    status: returnRequest.delhivery.status,
    location: returnRequest.delhivery.pickupLocation,
    trackingHistory: returnRequest.delhivery.trackingHistory,
    pickupLocation: returnRequest.delhivery.pickupLocation,
  };
  const tracking = await trackDelhiveryShipment({
    awb: returnRequest.delhivery.awb,
    order,
  });
  returnRequest.delhivery.status = tracking.status;
  returnRequest.delhivery.lastTrackedAt = tracking.lastTrackedAt;
  const known = new Set(returnRequest.delhivery.trackingHistory.map((event) =>
    `${event.status}|${event.location}|${new Date(event.timestamp).toISOString()}`
  ));
  for (const event of tracking.trackingHistory || []) {
    const key = `${event.status}|${event.location}|${new Date(event.timestamp).toISOString()}`;
    if (!known.has(key)) {
      returnRequest.delhivery.trackingHistory.push(event);
      known.add(key);
    }
    returnRequest.delhivery.trackingHistory.sort(
      (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
    );
  }
  if (/delivered|dto|received/i.test(tracking.status)) returnRequest.status = "Received";
  else if (/pickup failed|pickup cancelled|cancelled/i.test(tracking.status)) {
    returnRequest.status = "Pickup Failed";
  } else if (/in transit|picked up|dispatched/i.test(tracking.status) && returnRequest.status === "Pickup Scheduled") {
    returnRequest.status = "In Transit";
  }
  await returnRequest.save();
  return returnRequest;
}

export const trackMyReturn = async (req, res) => {
  try {
    const returnRequest = await ReturnRequest.findOne({
      _id: req.params.id,
      customer: req.customer._id,
    });
    if (!returnRequest) return res.status(404).json({ success: false, message: "Return request not found" });
    if (!returnRequest.delhivery?.awb) {
      return res.status(200).json({ success: true, message: "Return pickup has not been scheduled yet", data: returnRequest });
    }
    const data = await syncReturnTracking(returnRequest);
    return res.status(200).json({ success: true, message: "Return tracking synced", data });
  } catch (error) {
    return res.status(502).json({ success: false, message: error.message || "Unable to fetch return tracking" });
  }
};

export const trackAdminReturn = async (req, res) => {
  try {
    const returnRequest = await ReturnRequest.findById(req.params.id);
    if (!returnRequest) return res.status(404).json({ success: false, message: "Return request not found" });
    if (!returnRequest.delhivery?.awb) {
      return res.status(400).json({ success: false, message: "Return pickup has not been scheduled" });
    }
    const data = await syncReturnTracking(returnRequest);
    return res.status(200).json({ success: true, message: "Return tracking synced", data });
  } catch (error) {
    return res.status(502).json({ success: false, message: error.message || "Unable to fetch return tracking" });
  }
};
