import { DEFAULT_SHIPPING_BOX, normalizeBoxDimensions } from "../utils/shippingBox.js";

const DEFAULT_BASE_URL = "https://staging-express.delhivery.com";
const DEFAULT_PICKUP_LOCATION = "BLCK Warehouse";

export function getDelhiveryConfig() {
  const token = (process.env.DELHIVERY_API_TOKEN || "dummy_delhivery_api_token").trim();
  const baseUrl = (process.env.DELHIVERY_BASE_URL || DEFAULT_BASE_URL)
    .trim()
    .replace(/\/$/, "");
  const pickupLocation = (
    process.env.DELHIVERY_PICKUP_LOCATION || DEFAULT_PICKUP_LOCATION
  ).trim();
  const isDummyMode =
    !process.env.DELHIVERY_API_TOKEN ||
    token.toLowerCase().includes("dummy");

  return { token, baseUrl, pickupLocation, isDummyMode };
}

export async function checkDelhiveryServiceability(pincode) {
  const { token, baseUrl, isDummyMode } = getDelhiveryConfig();
  if (!/^[1-8]\d{5}$/.test(String(pincode || ""))) {
    throw new Error("Enter a valid 6-digit PIN code");
  }
  if (isDummyMode) {
    throw new Error("Delhivery serviceability is unavailable until a valid API token is configured");
  }

  const url = new URL(`${baseUrl}/c/api/pin-codes/json/`);
  url.searchParams.set("filter_codes", pincode);
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      Authorization: `Token ${token}`,
    },
    signal: AbortSignal.timeout(10000),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.detail || payload?.error || "Delhivery serviceability check failed");
  }

  const records = Array.isArray(payload)
    ? payload
    : payload?.delivery_codes?.map((entry) => entry?.postal_code).filter(Boolean) ||
      payload?.data ||
      [];
  const pin = records.find((entry) => String(entry?.pin || entry?.pincode || "") === pincode);
  const prepaidFlag = pin?.pre_paid ?? pin?.prepaid ?? pin?.prepaid_delivery;
  const serviceable = ["y", "yes", "true", "1"].includes(
    String(prepaidFlag ?? "").toLowerCase()
  );

  return {
    pincode,
    serviceable,
    district: pin?.district || pin?.city || "",
    state: pin?.state || pin?.state_code || "",
    prepaid: serviceable,
    cod: ["y", "yes", "true", "1"].includes(String(pin?.cod ?? "").toLowerCase()),
  };
}

function formatDelhiveryDateTime(dateInput) {
  const dt = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(dt.getTime())) return undefined;
  const pad = (n) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}`;
}

function normalizePhone10(rawPhone = "") {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function sanitizeDelhiveryText(str = "") {
  return String(str || "")
    .replace(/[&;%#\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function addDaysFormatted(days = 4) {
  const dt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return dt.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export async function createDelhiveryShipment({
  order,
  pickupLocationOverride,
  weightGramsOverride,
  dimensionsOverride,
}) {
  const { token, baseUrl, pickupLocation, isDummyMode } = getDelhiveryConfig();
  const chosenPickup = pickupLocationOverride?.trim() || pickupLocation;
  const chosenWeight = Math.max(100, Number(weightGramsOverride) || order.totalWeightGrams || 100);
  const chosenDims = normalizeBoxDimensions(
    dimensionsOverride || order.shippingDimensions,
    DEFAULT_SHIPPING_BOX
  );

  if (isDummyMode) {
    const awb = `DLV${Date.now().toString().slice(-8)}${Math.floor(100 + Math.random() * 899)}`;
    const now = new Date();
    return {
      isDummyMode: true,
      awb,
      courierName: "Delhivery",
      status: "Manifested",
      location: `${chosenPickup} (New Delhi)`,
      pickupLocation: chosenPickup,
      weightGrams: chosenWeight,
      dimensions: chosenDims,
      expectedDelivery: addDaysFormatted(4),
      shippedAt: now,
      trackingHistory: [
        {
          status: "Manifested",
          location: `${chosenPickup}, Delhi NCR`,
          remarks: `Prepaid order ${order.orderNumber} manifested via Delhivery (${chosenWeight}g · ${chosenDims.lengthCm}x${chosenDims.widthCm}x${chosenDims.heightCm} cm)`,
          timestamp: now,
        },
      ],
      rawResponse: {
        success: true,
        dummy: true,
        waybill: awb,
        weightGrams: chosenWeight,
        dimensions: chosenDims,
      },
    };
  }

  const productsDesc = order.items
    .map((item) => {
      if (
        item.itemType === "comboPair" &&
        Array.isArray(item.selectedItems) &&
        item.selectedItems.length > 0
      ) {
        const pickedSummary = item.selectedItems
          .map((sub) => (sub.qty > 1 ? `${sub.name} x${sub.qty}` : sub.name))
          .join(" + ");
        return `${item.name} [${pickedSummary}] x${item.qty}`;
      }
      return `${item.name} x${item.qty}`;
    })
    .join(", ");
  const totalQty = order.items.reduce((sum, item) => sum + item.qty, 0);
  const cleanPhone = normalizePhone10(order.customerSnapshot?.phone || "");
  const cleanPin = String(order.shippingAddress?.pincode || "").replace(/\D/g, "").slice(0, 6);
  const formattedOrderDate = formatDelhiveryDateTime(order.createdAt);

  const isCodOrder = String(order.payment?.status || "").toUpperCase() === "COD";
  const codAmountValue = isCodOrder ? String(Math.round(Number(order.pricing?.total || 0))) : "0";

  const shipmentObj = {
    name: sanitizeDelhiveryText(order.customerSnapshot?.name || "Customer"),
    add: sanitizeDelhiveryText(
      [order.shippingAddress.address, order.shippingAddress.apartment]
        .filter(Boolean)
        .join(", ")
    ),
    pin: cleanPin,
    city: sanitizeDelhiveryText(order.shippingAddress.city),
    state: sanitizeDelhiveryText(order.shippingAddress.state),
    country: sanitizeDelhiveryText(order.shippingAddress.country || "India"),
    phone: cleanPhone,
    order: order.orderNumber,
    payment_mode: isCodOrder ? "COD" : "Prepaid",
    products_desc: sanitizeDelhiveryText(productsDesc).slice(0, 200),
    cod_amount: codAmountValue,
    total_amount: String(order.pricing?.total || 0),
    seller_name: "BLCK",
    seller_inv: order.orderNumber,
    quantity: String(totalQty),
    shipment_length: String(chosenDims.lengthCm),
    shipment_width: String(chosenDims.widthCm),
    shipment_height: String(chosenDims.heightCm),
    weight: String(chosenWeight),
    shipping_mode: "Surface",
    address_type: order.shippingAddress.label === "Work" ? "office" : "home",
  };
  if (process.env.DELHIVERY_CLIENT_NAME?.trim()) {
    shipmentObj.client = process.env.DELHIVERY_CLIENT_NAME.trim();
  }

  if (formattedOrderDate) {
    shipmentObj.order_date = formattedOrderDate;
  }

  const shipmentPayload = {
    shipments: [shipmentObj],
    pickup_location: {
      name: chosenPickup,
    },
  };

  const formBody = new URLSearchParams({
    format: "json",
    data: JSON.stringify(shipmentPayload),
  });

  const response = await fetch(`${baseUrl}/api/cmu/create.json`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Token ${token}`,
    },
    body: formBody.toString(),
    signal: AbortSignal.timeout(15000),
  });

  const result = await response.json();
  const pkg = result?.packages?.[0];

  if (!response.ok || !result?.success || !pkg?.waybill) {
    const rawMsg =
      (Array.isArray(pkg?.remarks) ? pkg.remarks.join(" ") : pkg?.remarks) ||
      result?.rmk ||
      result?.error ||
      "Delhivery shipment creation failed";

    const needsContextHint =
      String(rawMsg).includes("end_date") ||
      String(rawMsg).toLowerCase().includes("warehouse") ||
      String(rawMsg).toLowerCase().includes("pickup") ||
      String(rawMsg).toLowerCase().includes("shipment list contains no data");

    const finalMessage = needsContextHint
      ? `${rawMsg} [Client: "${process.env.DELHIVERY_CLIENT_NAME || 'token-default'}" · Pickup: "${chosenPickup}" · Endpoint: ${baseUrl} — Check exact DELHIVERY_CLIENT_NAME, DELHIVERY_PICKUP_LOCATION warehouse name, DELHIVERY_BASE_URL, or Delhivery account contract/wallet status.]`
      : rawMsg;

    throw new Error(finalMessage);
  }

  const now = new Date();
  return {
    isDummyMode: false,
    awb: pkg.waybill,
    courierName: "Delhivery",
    status: "Manifested",
    location: chosenPickup,
    pickupLocation: chosenPickup,
    weightGrams: chosenWeight,
    dimensions: chosenDims,
    expectedDelivery: addDaysFormatted(4),
    shippedAt: now,
    trackingHistory: [
      {
        status: "Manifested",
        location: chosenPickup,
        remarks: "Shipment manifested with Delhivery Express",
        timestamp: now,
      },
    ],
    rawResponse: result,
  };
}

export async function createDelhiveryReturnPickup({ returnRequest, order }) {
  const { token, baseUrl, pickupLocation, isDummyMode } = getDelhiveryConfig();
  if (isDummyMode) {
    const awb = `DLR${Date.now().toString().slice(-8)}${Math.floor(100 + Math.random() * 899)}`;
    const now = new Date();
    return {
      isDummyMode: true,
      awb,
      status: "Pickup Scheduled",
      pickupLocation,
      trackingHistory: [{
        status: "Pickup Scheduled",
        location: order.shippingAddress?.city || "",
        remarks: "Simulated Delhivery reverse pickup created",
        timestamp: now,
      }],
      rawResponse: { dummy: true, waybill: awb },
    };
  }

  const returnAddress = {
    name: (process.env.DELHIVERY_RETURN_NAME || "BLCK Returns").trim(),
    add: (process.env.DELHIVERY_RETURN_ADDRESS || "").trim(),
    pin: (process.env.DELHIVERY_RETURN_PIN || "").trim(),
    city: (process.env.DELHIVERY_RETURN_CITY || "").trim(),
    state: (process.env.DELHIVERY_RETURN_STATE || "").trim(),
    phone: normalizePhone10(process.env.DELHIVERY_RETURN_PHONE || ""),
  };
  if (!returnAddress.add || !/^\d{6}$/.test(returnAddress.pin) || !returnAddress.city || !returnAddress.state || !returnAddress.phone) {
    throw new Error("Configure DELHIVERY_RETURN_ADDRESS, DELHIVERY_RETURN_PIN, DELHIVERY_RETURN_CITY, DELHIVERY_RETURN_STATE and DELHIVERY_RETURN_PHONE before approving returns");
  }

  const customerAddress = order.shippingAddress;
  const phone = normalizePhone10(order.customerSnapshot?.phone || "");
  const items = returnRequest.items.map((item) => `${item.name} x${item.qty}`).join(", ");
  const shipment = {
    name: order.customerSnapshot?.name || "Customer",
    add: [customerAddress.address, customerAddress.apartment].filter(Boolean).join(", "),
    pin: String(customerAddress.pincode).replace(/\D/g, "").slice(0, 6),
    city: customerAddress.city,
    state: customerAddress.state,
    country: customerAddress.country || "India",
    phone,
    order: `RETURN-${returnRequest.returnNumber}`,
    payment_mode: "Pickup",
    products_desc: items.slice(0, 200),
    cod_amount: "0",
    total_amount: String(returnRequest.amount),
    return_name: returnAddress.name,
    return_add: returnAddress.add,
    return_pin: returnAddress.pin,
    return_city: returnAddress.city,
    return_state: returnAddress.state,
    return_country: "India",
    return_phone: returnAddress.phone,
    quantity: String(returnRequest.items.reduce((sum, item) => sum + item.qty, 0)),
    weight: String(Math.max(100, order.totalWeightGrams)),
  };
  if (process.env.DELHIVERY_CLIENT_NAME?.trim()) {
    shipment.client = process.env.DELHIVERY_CLIENT_NAME.trim();
  }
  const requestUrl = process.env.DELHIVERY_RETURN_API_URL || `${baseUrl}/api/cmu/create.json`;
  const body = new URLSearchParams({
    format: "json",
    data: JSON.stringify({
      shipments: [shipment],
      pickup_location: { name: pickupLocation },
    }),
  });
  const response = await fetch(requestUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Token ${token}`,
    },
    body: body.toString(),
    signal: AbortSignal.timeout(15000),
  });
  const result = await response.json();
  const pkg = result?.packages?.[0];
  if (!response.ok || !result?.success || !pkg?.waybill) {
    const reason = (Array.isArray(pkg?.remarks) ? pkg.remarks.join(" ") : pkg?.remarks) ||
      result?.rmk || result?.error || "Delhivery reverse pickup creation failed";
    throw new Error(reason);
  }

  const now = new Date();
  return {
    isDummyMode: false,
    awb: pkg.waybill,
    status: "Pickup Scheduled",
    pickupLocation: customerAddress.city,
    trackingHistory: [{
      status: "Pickup Scheduled",
      location: customerAddress.city,
      remarks: "Delhivery reverse pickup created",
      timestamp: now,
    }],
    rawResponse: result,
  };
}

function mapDelhiveryStatusToOrderStatus(delhiveryStatus = "") {
  const normalized = delhiveryStatus.toLowerCase();
  if (normalized.includes("delivered")) return "Delivered";
  if (normalized.includes("out for delivery") || normalized.includes("dispatched")) {
    return "Out for Delivery";
  }
  if (normalized.includes("in transit") || normalized.includes("pending") || normalized.includes("reached")) {
    return "In Transit";
  }
  if (normalized.includes("cancel") || normalized.includes("rto")) return "Cancelled";
  return "Shipped";
}

function buildSimulatedNextScan(order) {
  const existing = Array.isArray(order.delhivery?.trackingHistory)
    ? [...order.delhivery.trackingHistory]
    : [];
  const destCity = order.shippingAddress?.city || "Destination City";

  const stages = [
    {
      orderStatus: "Shipped",
      status: "Picked Up",
      location: `${order.delhivery?.pickupLocation || "BLCK Warehouse"}, New Delhi`,
      remarks: "Package picked up by Delhivery courier executive",
    },
    {
      orderStatus: "In Transit",
      status: "In Transit",
      location: "Delhi NCR Gateway Hub",
      remarks: `Bagged & dispatched toward ${destCity}`,
    },
    {
      orderStatus: "In Transit",
      status: "Reached Destination Hub",
      location: `${destCity} Sort Facility`,
      remarks: `Arrived at ${destCity} delivery centre`,
    },
    {
      orderStatus: "Out for Delivery",
      status: "Out for Delivery",
      location: `${destCity} Local Hub`,
      remarks: "Shipment out for delivery to customer address",
    },
    {
      orderStatus: "Delivered",
      status: "Delivered",
      location: `${destCity}, ${order.shippingAddress?.pincode || ""}`,
      remarks: "Delivered cleanly & signed by recipient",
    },
  ];

  // Progress one checkpoint per sync call if still in progress
  const currentStatuses = new Set(existing.map((e) => e.status));
  const nextStage = stages.find((st) => !currentStatuses.has(st.status));

  if (nextStage) {
    const event = {
      status: nextStage.status,
      location: nextStage.location,
      remarks: nextStage.remarks,
      timestamp: new Date(),
    };
    const updatedHistory = [...existing, event];
    return {
      isDummyMode: true,
      awb: order.delhivery.awb,
      status: nextStage.status,
      orderStatus: nextStage.orderStatus,
      location: nextStage.location,
      trackingHistory: updatedHistory,
      lastTrackedAt: new Date(),
    };
  }

  const latest = existing[existing.length - 1];
  return {
    isDummyMode: true,
    awb: order.delhivery.awb,
    status: latest?.status || order.delhivery?.status || "Delivered",
    orderStatus: order.orderStatus,
    location: latest?.location || order.delhivery?.location || "",
    trackingHistory: existing,
    lastTrackedAt: new Date(),
  };
}

export async function trackDelhiveryShipment({ awb, order }) {
  const { token, baseUrl, isDummyMode } = getDelhiveryConfig();

  if (isDummyMode) {
    return buildSimulatedNextScan(order);
  }

  const response = await fetch(
    `${baseUrl}/api/v1/packages/json/?waybill=${encodeURIComponent(awb)}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Token ${token}`,
      },
    }
  );

  const payload = await response.json();
  const shipment = payload?.ShipmentData?.[0]?.Shipment;
  if (!response.ok || !shipment) {
    throw new Error("Tracking details unavailable from Delhivery for this AWB");
  }

  const currentStatus = shipment.Status?.Status || "In Transit";
  const currentLocation = shipment.Status?.StatusLocation || "";
  const scans = (shipment.Scans || [])
    .map((entry) => entry?.ScanDetail)
    .filter(Boolean)
    .map((scan) => ({
      status: scan.Scan || currentStatus,
      location: scan.ScannedLocation || "",
      remarks: scan.Instructions || "",
      timestamp: scan.ScanDateTime ? new Date(scan.ScanDateTime) : new Date(),
    }));

  return {
    isDummyMode: false,
    awb,
    status: currentStatus,
    orderStatus: mapDelhiveryStatusToOrderStatus(currentStatus),
    location: currentLocation,
    trackingHistory: scans.length ? scans : order.delhivery?.trackingHistory || [],
    lastTrackedAt: new Date(),
  };
}

export function normalizeDelhiveryWebhookEvent(payload) {
  const shipment = payload?.Shipment || payload?.shipment || payload;
  const scans = shipment?.Scans || shipment?.scans || payload?.Scans || [];
  const scan = scans[scans.length - 1]?.ScanDetail || scans[scans.length - 1] || {};
  const status =
    scan.Scan || scan.status || shipment?.Status?.Status || shipment?.status ||
    payload?.status || payload?.Status || "";
  const awb =
    shipment?.AWB || shipment?.waybill || shipment?.awb ||
    payload?.AWB || payload?.waybill || payload?.awb || "";
  if (!awb || !status) return null;

  const timestampValue =
    scan.ScanDateTime || scan.timestamp || shipment?.Status?.StatusDateTime ||
    payload?.timestamp || new Date();
  const timestamp = new Date(timestampValue);
  return {
    awb: String(awb),
    status: String(status),
    location: String(scan.ScannedLocation || scan.location || shipment?.Status?.StatusLocation || ""),
    remarks: String(scan.Instructions || scan.remarks || payload?.remarks || ""),
    timestamp: Number.isNaN(timestamp.getTime()) ? new Date() : timestamp,
  };
}
