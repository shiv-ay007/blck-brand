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
}) {
  const { token, baseUrl, pickupLocation, isDummyMode } = getDelhiveryConfig();
  const chosenPickup = pickupLocationOverride?.trim() || pickupLocation;
  const chosenWeight = Math.max(100, Number(weightGramsOverride) || order.totalWeightGrams || 100);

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
      expectedDelivery: addDaysFormatted(4),
      shippedAt: now,
      trackingHistory: [
        {
          status: "Manifested",
          location: `${chosenPickup}, Delhi NCR`,
          remarks: `Prepaid order ${order.orderNumber} manifested via Delhivery (${chosenWeight}g)`,
          timestamp: now,
        },
      ],
      rawResponse: {
        success: true,
        dummy: true,
        waybill: awb,
        weightGrams: chosenWeight,
      },
    };
  }

  const productsDesc = order.items.map((item) => `${item.name} x${item.qty}`).join(", ");
  const totalQty = order.items.reduce((sum, item) => sum + item.qty, 0);
  const cleanPhone = normalizePhone10(order.customerSnapshot?.phone || "");
  const cleanPin = String(order.shippingAddress?.pincode || "").replace(/\D/g, "").slice(0, 6);
  const formattedOrderDate = formatDelhiveryDateTime(order.createdAt);

  const shipmentObj = {
    name: order.customerSnapshot?.name || "Customer",
    add: [order.shippingAddress.address, order.shippingAddress.apartment]
      .filter(Boolean)
      .join(", "),
    pin: cleanPin,
    city: order.shippingAddress.city,
    state: order.shippingAddress.state,
    country: order.shippingAddress.country || "India",
    phone: cleanPhone,
    order: order.orderNumber,
    payment_mode: "Prepaid",
    products_desc: productsDesc.slice(0, 200),
    cod_amount: "0",
    total_amount: String(order.pricing?.total || 0),
    seller_name: "BLCK",
    seller_inv: order.orderNumber,
    quantity: String(totalQty),
    shipment_length: "25",
    shipment_width: "15",
    shipment_height: "10",
    weight: String(chosenWeight),
    shipping_mode: "Surface",
    address_type: order.shippingAddress.label === "Work" ? "office" : "home",
  };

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
      String(rawMsg).toLowerCase().includes("pickup");

    const finalMessage = needsContextHint
      ? `${rawMsg} [Pickup: "${chosenPickup}" · Endpoint: ${baseUrl} — Check exact DELHIVERY_PICKUP_LOCATION warehouse name, DELHIVERY_BASE_URL (use https://track.delhivery.com for live token vs https://staging-express.delhivery.com for staging), or Delhivery account contract/wallet status.]`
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
