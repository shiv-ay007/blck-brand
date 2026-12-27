const DEFAULT_AISENSY_URL = "https://backend.aisensy.com/campaign/t1/api/v2";

const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

export function normalizeWhatsAppPhone(phone = "") {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  if (digits.length > 10 && digits.startsWith("0")) {
    const tail = digits.slice(-10);
    return tail.length === 10 ? `+91${tail}` : "";
  }
  return `+${digits}`;
}

export function getAiSensyConfig() {
  const apiKey = (process.env.AISENSY_API_KEY || "").trim();
  const apiUrl = (process.env.AISENSY_API_URL || DEFAULT_AISENSY_URL).trim();
  const abandonedCampaign = (process.env.AISENSY_ABANDONED_CAMPAIGN || "").trim();
  const orderCampaign = (process.env.AISENSY_ORDER_CAMPAIGN || "").trim();
  const shippedCampaign = (process.env.AISENSY_SHIPPED_CAMPAIGN || "").trim();
  const abandonedDelayMinutes = Math.max(
    1,
    Number(process.env.AISENSY_ABANDONED_DELAY_MINUTES || 15)
  );
  const useUrlButtonParam =
    String(process.env.AISENSY_ABANDONED_BUTTON_PARAM || "false").toLowerCase() === "true";
  const storefrontUrl = (process.env.STOREFRONT_URL || "https://blckofficial.com").replace(
    /\/+$/,
    ""
  );

  const isPlaceholderKey =
    !apiKey ||
    apiKey.toLowerCase().includes("your_") ||
    apiKey.toLowerCase().includes("paste_");

  return {
    apiKey,
    apiUrl,
    abandonedCampaign,
    orderCampaign,
    shippedCampaign,
    abandonedDelayMinutes,
    useUrlButtonParam,
    storefrontUrl,
    hasApiKey: !isPlaceholderKey,
  };
}

export async function sendAiSensyCampaign({
  campaignName,
  phone,
  userName,
  templateParams = [],
  buttons,
  source = "blck-storefront",
}) {
  const cfg = getAiSensyConfig();
  if (!cfg.hasApiKey) {
    return { skipped: true, reason: "AISENSY_API_KEY is not configured" };
  }

  const campaign = String(campaignName || "").trim();
  if (!campaign) {
    return { skipped: true, reason: "Campaign name is not configured" };
  }

  const destination = normalizeWhatsAppPhone(phone);
  if (!destination) {
    return { skipped: true, reason: "Invalid customer WhatsApp number" };
  }

  const payload = {
    apiKey: cfg.apiKey,
    campaignName: campaign,
    destination,
    userName: String(userName || "BLCK Customer").trim() || "BLCK Customer",
    source,
    templateParams: templateParams.map((val) => String(val ?? "")),
  };

  if (Array.isArray(buttons) && buttons.length > 0) {
    payload.buttons = buttons;
  }

  const response = await fetch(cfg.apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });

  const rawText = await response.text();
  let parsed = null;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    parsed = { raw: rawText };
  }

  if (!response.ok || parsed?.success === false) {
    throw new Error(
      parsed?.message || parsed?.error || `AiSensy API error (${response.status})`
    );
  }

  return {
    sent: true,
    destination,
    campaignName: campaign,
    response: parsed,
  };
}

function summarizeOrderOrCartItems(items = []) {
  if (!Array.isArray(items) || !items.length) return "BLCK Socks";
  const parts = items.slice(0, 3).map((item) => {
    const qty = Number(item.qty || 1);
    const label = qty > 1 ? `${item.name} ×${qty}` : item.name;
    return label;
  });
  if (items.length > 3) {
    parts.push(`+${items.length - 3} more`);
  }
  return parts.join(", ");
}

export async function sendAbandonedCartWhatsApp(cartDoc) {
  const cfg = getAiSensyConfig();
  if (!cfg.abandonedCampaign) {
    return { skipped: true, reason: "AISENSY_ABANDONED_CAMPAIGN is not configured" };
  }

  const firstName =
    cartDoc.firstName || String(cartDoc.customerName || "there").split(" ")[0];
  const itemsSummary = summarizeOrderOrCartItems(cartDoc.items);
  const totalText = formatINR(cartDoc.subtotal || 0);
  const recoveryPath = `checkout?recover=${cartDoc.recoveryToken}`;
  const recoveryUrl = `${cfg.storefrontUrl}/${recoveryPath}`;

  const buttons = cfg.useUrlButtonParam
    ? [
        {
          type: "button",
          sub_type: "url",
          index: 0,
          parameters: [{ type: "text", text: recoveryPath }],
        },
      ]
    : undefined;

  return sendAiSensyCampaign({
    campaignName: cfg.abandonedCampaign,
    phone: cartDoc.phone,
    userName: cartDoc.customerName || firstName,
    templateParams: [firstName, itemsSummary, totalText, recoveryUrl],
    buttons,
    source: "blck-abandoned-cart",
  });
}

export async function sendOrderConfirmedWhatsApp(order) {
  const cfg = getAiSensyConfig();
  if (!cfg.orderCampaign) {
    return { skipped: true, reason: "AISENSY_ORDER_CAMPAIGN is not configured" };
  }

  const firstName =
    order.customerSnapshot?.firstName ||
    String(order.customerSnapshot?.name || "there").split(" ")[0];
  const itemsSummary = summarizeOrderOrCartItems(order.items);
  const totalText = formatINR(order.pricing?.total || 0);

  return sendAiSensyCampaign({
    campaignName: cfg.orderCampaign,
    phone: order.customerSnapshot?.phone,
    userName: order.customerSnapshot?.name || firstName,
    templateParams: [
      firstName,
      order.orderNumber || String(order._id),
      itemsSummary,
      totalText,
    ],
    source: "blck-order-confirmed",
  });
}

export async function sendOrderShippedWhatsApp(order) {
  const cfg = getAiSensyConfig();
  if (!cfg.shippedCampaign) {
    return { skipped: true, reason: "AISENSY_SHIPPED_CAMPAIGN is not configured" };
  }
  if (!order?.delhivery?.awb) {
    return { skipped: true, reason: "Order has no Delhivery AWB" };
  }

  const firstName =
    order.customerSnapshot?.firstName ||
    String(order.customerSnapshot?.name || "there").split(" ")[0];
  const trackingUrl = `${cfg.storefrontUrl}/profile`;

  return sendAiSensyCampaign({
    campaignName: cfg.shippedCampaign,
    phone: order.customerSnapshot?.phone,
    userName: order.customerSnapshot?.name || firstName,
    templateParams: [
      firstName,
      order.orderNumber || String(order._id),
      order.delhivery.awb,
      trackingUrl,
    ],
    source: "blck-order-shipped",
  });
}
