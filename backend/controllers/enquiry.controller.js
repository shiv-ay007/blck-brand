import mongoose from "mongoose";
import Enquiry from "../models/enquiry.model.js";
import { sendAdminContactAlert } from "../services/email.service.js";

const escapeRegex = (str = "") => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// POST /api/enquiries (Public - Storefront Contact Form)
export const createEnquiry = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body || {};

    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please fill name, email, subject, and message",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    const enquiry = await Enquiry.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
      status: "New",
    });

    sendAdminContactAlert(enquiry).catch((mailErr) => {
      console.warn("[Mail] Contact enquiry alert failed:", mailErr.message);
    });

    return res.status(201).json({
      success: true,
      message: "Message submitted successfully! We will get back to you within 24 hours.",
      data: enquiry,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to submit enquiry",
    });
  }
};

// GET /api/enquiries (Admin Protected)
export const getAllEnquiries = async (req, res) => {
  try {
    const filter = { isDeleted: false };
    const { status, search } = req.query;

    if (status && status !== "All") {
      filter.status = status;
    }

    if (search?.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [
        { enquiryCode: regex },
        { name: regex },
        { email: regex },
        { subject: regex },
        { message: regex },
      ];
    }

    const [enquiries, total, newCount, inProgressCount, resolvedCount] =
      await Promise.all([
        Enquiry.find(filter).sort({ createdAt: -1 }).lean(),
        Enquiry.countDocuments({ isDeleted: false }),
        Enquiry.countDocuments({ isDeleted: false, status: "New" }),
        Enquiry.countDocuments({ isDeleted: false, status: "In Progress" }),
        Enquiry.countDocuments({ isDeleted: false, status: "Resolved" }),
      ]);

    return res.status(200).json({
      success: true,
      count: enquiries.length,
      stats: {
        total,
        newCount,
        inProgressCount,
        resolvedCount,
      },
      data: enquiries,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load enquiries",
    });
  }
};

// PATCH /api/enquiries/:id/status (Admin Protected)
export const updateEnquiryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    const validStatuses = ["New", "In Progress", "Resolved"];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid enquiry ID" });
    }

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value" });
    }

    const enquiry = await Enquiry.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: { status } },
      { returnDocument: "after" }
    );

    if (!enquiry) {
      return res.status(404).json({ success: false, message: "Enquiry not found" });
    }

    return res.status(200).json({
      success: true,
      message: `Enquiry marked as ${status}`,
      data: enquiry,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update status",
    });
  }
};

// DELETE /api/enquiries/:id (Admin Protected - Soft delete)
export const deleteEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid enquiry ID" });
    }

    const enquiry = await Enquiry.findOneAndUpdate(
      { _id: id, isDeleted: false },
      { $set: { isDeleted: true } },
      { returnDocument: "after" }
    );

    if (!enquiry) {
      return res.status(404).json({ success: false, message: "Enquiry not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry deleted",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete enquiry",
    });
  }
};
