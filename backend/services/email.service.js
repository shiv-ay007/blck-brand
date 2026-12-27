import nodemailer from "nodemailer";

const STOREFRONT_URL = (process.env.STOREFRONT_URL || "https://blckofficial.com").replace(/\/+$/, "");

let cachedTransporter = null;
let cachedCredKey = "";

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

export function getMailerConfig() {
  const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? String(process.env.SMTP_SECURE).toLowerCase() === "true"
      : port === 465;

  const user = (process.env.SMTP_USER || process.env.GMAIL_USER || "").trim();
  const pass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "")
    .replace(/\s+/g, "")
    .trim();

  const fromName = (process.env.MAIL_FROM_NAME || "BLCK Official").trim();
  const replyTo = (process.env.MAIL_REPLY_TO || "contact@blckofficial.com").trim();
  const adminAlertEmail = (process.env.ADMIN_ALERT_EMAIL || "").trim();

  const isPlaceholder =
    !user ||
    !pass ||
    pass.toLowerCase().includes("your_") ||
    pass.toLowerCase().includes("paste_");

  return {
    host,
    port,
    secure,
    user,
    pass,
    fromName,
    replyTo,
    adminAlertEmail,
    isConfigured: !isPlaceholder,
  };
}

function getTransporter() {
  const cfg = getMailerConfig();
  if (!cfg.isConfigured) return null;

  const credKey = `${cfg.host}|${cfg.port}|${cfg.secure}|${cfg.user}|${cfg.pass}`;
  if (cachedTransporter && cachedCredKey === credKey) {
    return cachedTransporter;
  }

  cachedTransporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  });
  cachedCredKey = credKey;
  return cachedTransporter;
}

async function sendMailSafe({ to, subject, html, text }) {
  const recipient = String(to || "").trim();
  if (!recipient) return { skipped: true, reason: "Missing recipient email" };

  const cfg = getMailerConfig();
  const transporter = getTransporter();
  if (!transporter) {
    console.warn("[Mail] SMTP_USER or SMTP_PASS is not configured yet. Skipping email:", subject);
    return { skipped: true, reason: "SMTP credentials not configured" };
  }

  const info = await transporter.sendMail({
    from: `"${cfg.fromName}" <${cfg.user}>`,
    to: recipient,
    ...(cfg.replyTo ? { replyTo: cfg.replyTo } : {}),
    subject,
    text,
    html,
  });

  return { sent: true, messageId: info.messageId };
}

function wrapBrandedLayout({ preheader, badge, headline, introHtml, bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(headline)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4ef;font-family:Arial,Helvetica,sans-serif;color:#112340;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f4ef;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background-color:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #deded8;">
          <tr>
            <td style="background-color:#04161d;padding:26px 28px;text-align:left;">
              <div style="font-size:24px;font-weight:900;letter-spacing:0.18em;color:#ffffff;margin-bottom:8px;">BLCK&trade;</div>
              <div style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#068F8F;color:#ffffff;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;">${escapeHtml(badge)}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#04161d;">${escapeHtml(headline)}</h1>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#334155;">${introHtml}</p>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#fafaf7;border-top:1px solid #ecece6;padding:18px 28px;font-size:12px;line-height:1.6;color:#64748b;">
              <strong style="color:#04161d;">BLCK Official</strong> · Premium Streetwear Socks<br/>
              Need help? Reply to this email or WhatsApp us on <a href="https://wa.me/919899733351" style="color:#068F8F;text-decoration:none;">+91 9899733351</a> · <a href="${STOREFRONT_URL}" style="color:#068F8F;text-decoration:none;">${STOREFRONT_URL}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildOrderItemsHtml(items = []) {
  return items
    .map((item) => {
      const selectedHtml =
        Array.isArray(item.selectedItems) && item.selectedItems.length > 0
          ? `<div style="margin-top:6px;padding:6px 10px;border-left:2px solid #068F8F;background-color:#f7fafa;font-size:12px;color:#0f172a;">
              <strong style="color:#068F8F;">Picked Socks:</strong> ${item.selectedItems
                .map((sub) =>
                  `${escapeHtml(sub.name)}${sub.qty > 1 ? ` ×${sub.qty}` : ""}${
                    sub.skuCode ? ` (${escapeHtml(sub.skuCode)})` : ""
                  }`
                )
                .join(" · ")}
            </div>`
          : "";

      return `<tr>
        <td style="padding:12px 0;border-bottom:1px solid #ecece6;vertical-align:top;">
          <div style="font-size:14px;font-weight:700;color:#04161d;">${escapeHtml(item.name)}</div>
          <div style="font-size:12px;color:#64748b;margin-top:2px;">Size: ${escapeHtml(item.size || "One Size")} &middot; Qty: ${Number(item.qty || 1)}</div>
          ${selectedHtml}
        </td>
        <td align="right" style="padding:12px 0;border-bottom:1px solid #ecece6;vertical-align:top;font-size:14px;font-weight:700;color:#04161d;white-space:nowrap;">
          ${formatINR(item.lineTotal)}
        </td>
      </tr>`;
    })
    .join("");
}

export async function sendOrderConfirmationEmail(order) {
  const email = order?.customerSnapshot?.email;
  if (!email) return { skipped: true, reason: "No customer email on order" };

  const firstName = order.customerSnapshot?.firstName || order.customerSnapshot?.name || "there";
  const orderNo = order.orderNumber || String(order._id);
  const addr = order.shippingAddress || {};
  const pricing = order.pricing || {};
  const trackingSection = order.delhivery?.awb
    ? `<div style="margin:18px 0;padding:14px 16px;border-radius:12px;background-color:#eef9f8;border:1px solid #b8e4e0;font-size:13px;color:#04161d;">
        <strong>Delhivery AWB Assigned:</strong> <span style="font-family:monospace;">${escapeHtml(order.delhivery.awb)}</span>
      </div>`
    : `<div style="margin:18px 0;padding:12px 16px;border-radius:12px;background-color:#f8fafc;border:1px solid #e2e8f0;font-size:13px;color:#475569;">
        Your order is confirmed and queued for dispatch from our New Delhi studio. We will email your tracking details once shipped.
      </div>`;

  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#fafaf7;border:1px solid #ecece6;border-radius:12px;padding:14px 16px;margin-bottom:18px;font-size:13px;">
      <tr>
        <td style="padding:4px 0;color:#64748b;">Order Number</td>
        <td align="right" style="padding:4px 0;font-weight:700;color:#04161d;font-family:monospace;">${escapeHtml(orderNo)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;color:#64748b;">Payment Status</td>
        <td align="right" style="padding:4px 0;font-weight:700;color:#059669;">Paid (${escapeHtml(order.payment?.method || "Razorpay Prepaid")})</td>
      </tr>
      <tr>
        <td style="padding:4px 0;color:#64748b;">Total Paid</td>
        <td align="right" style="padding:4px 0;font-weight:800;color:#04161d;">${formatINR(pricing.total)}</td>
      </tr>
    </table>

    <div style="font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#64748b;margin-bottom:6px;">Items Ordered</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:16px;">
      ${buildOrderItemsHtml(order.items || [])}
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;margin-bottom:18px;">
      <tr>
        <td style="padding:3px 0;color:#64748b;">Subtotal</td>
        <td align="right" style="padding:3px 0;color:#04161d;">${formatINR(pricing.subtotal)}</td>
      </tr>
      ${
        Number(pricing.discountAmount) > 0
          ? `<tr>
              <td style="padding:3px 0;color:#059669;">Discount (${escapeHtml(pricing.discountCode || "PROMO")})</td>
              <td align="right" style="padding:3px 0;color:#059669;">-${formatINR(pricing.discountAmount)}</td>
            </tr>`
          : ""
      }
      <tr>
        <td style="padding:3px 0;color:#64748b;">Shipping</td>
        <td align="right" style="padding:3px 0;color:#04161d;">${Number(pricing.shippingFee) > 0 ? formatINR(pricing.shippingFee) : "FREE"}</td>
      </tr>
      <tr>
        <td style="padding:8px 0 0;border-top:1px solid #deded8;font-size:15px;font-weight:800;color:#04161d;">Order Total</td>
        <td align="right" style="padding:8px 0 0;border-top:1px solid #deded8;font-size:15px;font-weight:800;color:#068F8F;">${formatINR(pricing.total)}</td>
      </tr>
    </table>

    <div style="padding:14px 16px;border-radius:12px;border:1px solid #ecece6;background-color:#ffffff;font-size:13px;line-height:1.6;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#64748b;margin-bottom:4px;">Delivery Address</div>
      <strong style="color:#04161d;">${escapeHtml(order.customerSnapshot?.name || firstName)}</strong><br/>
      ${escapeHtml(addr.address || "")}${addr.apartment ? `, ${escapeHtml(addr.apartment)}` : ""}<br/>
      ${escapeHtml(addr.city || "")}, ${escapeHtml(addr.state || "")} — ${escapeHtml(addr.pincode || "")}<br/>
      Phone: ${escapeHtml(order.customerSnapshot?.phone || "")}
    </div>

    ${trackingSection}

    <div style="text-align:center;margin-top:22px;">
      <a href="${STOREFRONT_URL}/profile" style="display:inline-block;padding:12px 24px;border-radius:10px;background-color:#04161d;color:#ffffff;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;">View &amp; Track Order</a>
    </div>
  `;

  const html = wrapBrandedLayout({
    preheader: `Your BLCK order ${orderNo} (${formatINR(pricing.total)}) is confirmed!`,
    badge: "Order Confirmed",
    headline: `Thank you for your order, ${firstName}!`,
    introHtml: `Your prepaid order <strong>${escapeHtml(orderNo)}</strong> has been confirmed. Thank you for shopping with BLCK.`,
    bodyHtml,
  });

  const text = [
    `Thank you for your BLCK order, ${firstName}!`,
    `Order Number: ${orderNo}`,
    `Total Paid: ${formatINR(pricing.total)}`,
    `Track your order: ${STOREFRONT_URL}/profile`,
  ].join("\n");

  return sendMailSafe({
    to: email,
    subject: `Order Confirmed: ${orderNo} | BLCK Official`,
    html,
    text,
  });
}

export async function sendOrderShippedEmail(order) {
  const email = order?.customerSnapshot?.email;
  if (!email || !order?.delhivery?.awb) {
    return { skipped: true, reason: "Missing email or AWB" };
  }

  const firstName = order.customerSnapshot?.firstName || order.customerSnapshot?.name || "there";
  const orderNo = order.orderNumber || String(order._id);
  const awb = order.delhivery.awb;

  const bodyHtml = `
    <div style="padding:18px;border-radius:12px;background-color:#04161d;color:#ffffff;margin-bottom:18px;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#7CC5BE;margin-bottom:4px;">Delhivery Express AWB</div>
      <div style="font-size:20px;font-weight:800;font-family:monospace;letter-spacing:0.08em;">${escapeHtml(awb)}</div>
      <div style="font-size:12px;color:#cbd5e1;margin-top:6px;">Order: ${escapeHtml(orderNo)} &middot; Status: ${escapeHtml(order.delhivery.status || "Manifested")}</div>
    </div>

    <div style="text-align:center;margin-top:20px;">
      <a href="${STOREFRONT_URL}/profile" style="display:inline-block;padding:12px 24px;border-radius:10px;background-color:#068F8F;color:#ffffff;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;">Track Live Shipment</a>
    </div>
  `;

  const html = wrapBrandedLayout({
    preheader: `Order ${orderNo} shipped via Delhivery — AWB ${awb}`,
    badge: "Order Shipped",
    headline: `Your BLCK order is on the way!`,
    introHtml: `Hi ${escapeHtml(firstName)}, great news! Your order <strong>${escapeHtml(orderNo)}</strong> has been dispatched via Delhivery.`,
    bodyHtml,
  });

  const text = `Hi ${firstName}, your BLCK order ${orderNo} has shipped! Delhivery AWB: ${awb}. Track it at ${STOREFRONT_URL}/profile`;

  return sendMailSafe({
    to: email,
    subject: `Order Shipped: ${orderNo} (AWB ${awb}) | BLCK Official`,
    html,
    text,
  });
}

export async function sendAdminNewOrderAlert(order) {
  const { adminAlertEmail } = getMailerConfig();
  if (!adminAlertEmail) return { skipped: true, reason: "ADMIN_ALERT_EMAIL not configured" };

  const orderNo = order.orderNumber || String(order._id);
  const itemsText = (order.items || [])
    .map((item) => {
      const picks =
        Array.isArray(item.selectedItems) && item.selectedItems.length
          ? ` [${item.selectedItems.map((s) => `${s.name} x${s.qty}`).join(", ")}]`
          : "";
      return `<li><strong>${escapeHtml(item.name)}</strong> ×${item.qty}${escapeHtml(picks)} — ${formatINR(item.lineTotal)}</li>`;
    })
    .join("");

  const html = wrapBrandedLayout({
    preheader: `New Paid Order ${orderNo} (${formatINR(order.pricing?.total)})`,
    badge: "New Paid Order",
    headline: `New Order ${orderNo} Received`,
    introHtml: `Customer <strong>${escapeHtml(order.customerSnapshot?.name || "")}</strong> (${escapeHtml(order.customerSnapshot?.phone || "")}) placed a prepaid order of <strong>${formatINR(order.pricing?.total)}</strong>.`,
    bodyHtml: `<ul style="padding-left:18px;font-size:13px;line-height:1.7;">${itemsText}</ul>`,
  });

  return sendMailSafe({
    to: adminAlertEmail,
    subject: `[BLCK New Order] ${orderNo} — ${formatINR(order.pricing?.total)}`,
    html,
    text: `New paid order ${orderNo} from ${order.customerSnapshot?.name} (${order.customerSnapshot?.phone}) for ${formatINR(order.pricing?.total)}.`,
  });
}

export async function sendAdminContactAlert(enquiry) {
  const { adminAlertEmail } = getMailerConfig();
  if (!adminAlertEmail) return { skipped: true, reason: "ADMIN_ALERT_EMAIL not configured" };

  const html = wrapBrandedLayout({
    preheader: `New Contact Enquiry: ${enquiry.subject}`,
    badge: "Contact Form",
    headline: `New Enquiry: ${enquiry.subject}`,
    introHtml: `<strong>From:</strong> ${escapeHtml(enquiry.name)} (${escapeHtml(enquiry.email)})`,
    bodyHtml: `<div style="padding:14px 16px;border-radius:12px;background-color:#fafaf7;border:1px solid #ecece6;font-size:13px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(enquiry.message)}</div>`,
  });

  return sendMailSafe({
    to: adminAlertEmail,
    subject: `[BLCK Contact] ${enquiry.subject} — ${enquiry.name}`,
    html,
    text: `From: ${enquiry.name} (${enquiry.email})\nSubject: ${enquiry.subject}\n\n${enquiry.message}`,
  });
}
