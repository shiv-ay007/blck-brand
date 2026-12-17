import crypto from "crypto";

const DUMMY_KEY_ID = "rzp_test_dummy_blck_key";
const DUMMY_KEY_SECRET = "blck_dummy_razorpay_secret_key";

export function getRazorpayConfig() {
  const keyId = (process.env.RAZORPAY_KEY_ID || DUMMY_KEY_ID).trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || DUMMY_KEY_SECRET).trim();
  const isDummyMode =
    !process.env.RAZORPAY_KEY_ID ||
    !process.env.RAZORPAY_KEY_SECRET ||
    keyId.includes("dummy") ||
    keySecret.includes("dummy");

  return { keyId, keySecret, isDummyMode };
}

export async function createRazorpayOrder({ amountPaise, receipt, notes = {} }) {
  const { keyId, keySecret, isDummyMode } = getRazorpayConfig();

  if (isDummyMode) {
    const dummyOrderId = `order_dummy_${Date.now().toString(36)}_${crypto.randomBytes(3).toString("hex")}`;
    return {
      keyId,
      isDummyMode: true,
      order: {
        id: dummyOrderId,
        amount: amountPaise,
        currency: "INR",
        receipt,
        status: "created",
      },
    };
  }

  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${authHeader}`,
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes,
    }),
  });

  const payload = await response.json();
  if (!response.ok || !payload?.id) {
    throw new Error(
      payload?.error?.description || "Unable to create Razorpay payment order"
    );
  }

  return {
    keyId,
    isDummyMode: false,
    order: payload,
  };
}

export async function createRazorpayRefund({ paymentId, amountPaise, receipt, notes = {} }) {
  const { keyId, keySecret, isDummyMode } = getRazorpayConfig();

  if (isDummyMode) {
    return {
      isDummyMode: true,
      refund: {
        id: `rfnd_dummy_${crypto.randomBytes(8).toString("hex")}`,
        payment_id: paymentId,
        amount: amountPaise,
        status: "processed",
        receipt,
      },
    };
  }

  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  let response;
  try {
    response = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/refund`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${authHeader}`,
        },
        body: JSON.stringify({
          amount: amountPaise,
          receipt,
          notes,
        }),
        signal: AbortSignal.timeout(15000),
      }
    );
  } catch (error) {
    error.refundOutcomeUnknown = true;
    throw error;
  }

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    error.refundOutcomeUnknown = response.ok;
    throw error;
  }
  if (!response.ok || !payload?.id) {
    const error = new Error(
      payload?.error?.description || "Unable to initiate Razorpay refund"
    );
    error.refundOutcomeUnknown = response.ok || response.status >= 500;
    throw error;
  }

  return { isDummyMode: false, refund: payload };
}

export function computeRazorpaySignature(razorpayOrderId, razorpayPaymentId) {
  const { keySecret } = getRazorpayConfig();
  return crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
}

export function verifyRazorpayWebhookSignature({ rawBody, signature, webhookSecret }) {
  if (!rawBody || !signature || !webhookSecret) return false;
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(String(signature), "utf8");
  return (
    expectedBuf.length === receivedBuf.length &&
    crypto.timingSafeEqual(expectedBuf, receivedBuf)
  );
}

export function verifyRazorpaySignature({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) {
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }

  const expected = computeRazorpaySignature(razorpayOrderId, razorpayPaymentId);
  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(String(razorpaySignature), "utf8");

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
