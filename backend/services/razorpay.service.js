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

export function computeRazorpaySignature(razorpayOrderId, razorpayPaymentId) {
  const { keySecret } = getRazorpayConfig();
  return crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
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
