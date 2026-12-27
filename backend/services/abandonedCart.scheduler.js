import AbandonedCart from "../models/abandonedCart.model.js";
import { getAiSensyConfig, sendAbandonedCartWhatsApp } from "./aisensy.service.js";

let schedulerTimer = null;
let isProcessing = false;

export async function processDueAbandonedCarts() {
  if (isProcessing) return;
  const cfg = getAiSensyConfig();
  if (!cfg.hasApiKey || !cfg.abandonedCampaign) return;

  isProcessing = true;
  try {
    const now = new Date();
    const dueCarts = await AbandonedCart.find({
      status: "pending",
      reminderScheduledFor: { $lte: now },
      phone: { $ne: "" },
      "items.0": { $exists: true },
    })
      .sort({ reminderScheduledFor: 1 })
      .limit(20)
      .lean();

    for (const candidate of dueCarts) {
      const locked = await AbandonedCart.findOneAndUpdate(
        { _id: candidate._id, status: "pending" },
        { $inc: { attempts: 1 } },
        { returnDocument: "after" }
      );
      if (!locked) continue;

      try {
        const result = await sendAbandonedCartWhatsApp(locked);
        if (result?.sent) {
          locked.status = "reminded";
          locked.remindedAt = new Date();
          locked.lastError = "";
        } else if (result?.skipped) {
          locked.lastError = result.reason || "Skipped";
        }
        await locked.save();
      } catch (err) {
        locked.status = locked.attempts >= 3 ? "failed" : "pending";
        locked.reminderScheduledFor = new Date(Date.now() + 10 * 60 * 1000);
        locked.lastError = err.message || "AiSensy send failed";
        await locked.save();
      }
    }
  } catch (err) {
    console.warn("[AiSensy Scheduler] Run error:", err.message);
  } finally {
    isProcessing = false;
  }
}

export function startAbandonedCartScheduler() {
  if (schedulerTimer) return;
  schedulerTimer = setInterval(() => {
    processDueAbandonedCarts().catch(() => {});
  }, 60 * 1000);
  if (typeof schedulerTimer.unref === "function") {
    schedulerTimer.unref();
  }
}
