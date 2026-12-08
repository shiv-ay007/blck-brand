import jwt from "jsonwebtoken";
import Customer from "../models/customer.model.js";

const signCustomerToken = (id) =>
  jwt.sign({ id, type: "customer" }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "30d",
  });

const normalizePhone = (phone = "") => phone.replace(/\D/g, "").slice(-10);
const escapeRegex = (str = "") => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// POST /api/customers/save  (Checkout Save Details -> creates or logs in customer & saves address)
export const saveCustomer = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      pincode,
      city,
      state,
      address,
      apartment,
      country,
      label,
    } = req.body;

    if (!firstName?.trim() || !lastName?.trim() || !email?.trim() || !phone?.trim()) {
      return res.status(400).json({
        success: false,
        message: "First name, last name, email, and phone are required",
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const hasAddress = Boolean(pincode?.trim() && city?.trim() && state?.trim() && address?.trim());

    const addressPayload = hasAddress
      ? {
          label: label?.trim() || "Home",
          pincode: pincode.trim(),
          city: city.trim(),
          state: state.trim(),
          address: address.trim(),
          apartment: apartment?.trim() || "",
          country: country?.trim() || "India",
          isDefault: false,
        }
      : null;

    let customer = await Customer.findOne({ email: cleanEmail });
    let isNew = false;

    if (customer) {
      if (!customer.isActive) {
        return res.status(403).json({
          success: false,
          message: "This customer account is deactivated",
        });
      }

      customer.firstName = firstName.trim();
      customer.lastName = lastName.trim();
      customer.phone = phone.trim();

      if (addressPayload) {
        const duplicate = customer.shippingAddresses.some(
          (item) =>
            item.pincode === addressPayload.pincode &&
            item.address.toLowerCase() === addressPayload.address.toLowerCase()
        );
        if (!duplicate) {
          if (customer.shippingAddresses.length === 0) {
            addressPayload.isDefault = true;
          }
          customer.shippingAddresses.push(addressPayload);
        }
      }

      await customer.save();
    } else {
      isNew = true;
      if (addressPayload) {
        addressPayload.isDefault = true;
      }

      customer = await Customer.create({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        shippingAddresses: addressPayload ? [addressPayload] : [],
      });
    }

    const token = signCustomerToken(customer._id);

    return res.status(isNew ? 201 : 200).json({
      success: true,
      message: isNew ? "Account created & details saved" : "Details saved & logged in",
      data: {
        token,
        user: customer,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Customer with this email already exists",
      });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/customers/login  (Login with email + phone)
export const loginCustomer = async (req, res) => {
  try {
    const { email, phone } = req.body;

    if (!email?.trim() || !phone?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email and phone number are required",
      });
    }

    const customer = await Customer.findOne({ email: email.trim().toLowerCase() });
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "No account found with this email",
      });
    }

    if (!customer.isActive) {
      return res.status(403).json({
        success: false,
        message: "Account is deactivated. Please contact support.",
      });
    }

    if (normalizePhone(customer.phone) !== normalizePhone(phone)) {
      return res.status(401).json({
        success: false,
        message: "Phone number does not match this account",
      });
    }

    const token = signCustomerToken(customer._id);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: customer,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/customers/profile  (Protected customer)
export const getCustomerProfile = async (req, res) => {
  return res.status(200).json({
    success: true,
    data: req.customer,
  });
};

// PATCH /api/customers/profile  (Protected customer)
export const updateCustomerProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone } = req.body;
    const customer = req.customer;

    if (firstName?.trim()) customer.firstName = firstName.trim();
    if (lastName?.trim()) customer.lastName = lastName.trim();
    if (phone?.trim()) customer.phone = phone.trim();

    await customer.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated",
      data: customer,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/customers/addresses  (Protected customer)
export const addShippingAddress = async (req, res) => {
  try {
    const { pincode, city, state, address, apartment, country, label, isDefault } = req.body;

    if (!pincode?.trim() || !city?.trim() || !state?.trim() || !address?.trim()) {
      return res.status(400).json({
        success: false,
        message: "PIN code, city, state, and street address are required",
      });
    }

    const customer = req.customer;

    if (isDefault) {
      customer.shippingAddresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    customer.shippingAddresses.push({
      label: label?.trim() || "Home",
      pincode: pincode.trim(),
      city: city.trim(),
      state: state.trim(),
      address: address.trim(),
      apartment: apartment?.trim() || "",
      country: country?.trim() || "India",
      isDefault: Boolean(isDefault) || customer.shippingAddresses.length === 0,
    });

    await customer.save();

    return res.status(201).json({
      success: true,
      message: "Shipping address added",
      data: customer,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/customers/addresses/:addressId  (Protected customer)
export const deleteShippingAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const customer = req.customer;

    const target = customer.shippingAddresses.id(addressId);
    if (!target) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    target.deleteOne();
    if (customer.shippingAddresses.length > 0 && !customer.shippingAddresses.some((a) => a.isDefault)) {
      customer.shippingAddresses[0].isDefault = true;
    }

    await customer.save();

    return res.status(200).json({
      success: true,
      message: "Address removed",
      data: customer,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/customers  (Protected Admin - with backend pagination, filter, and search)
export const getAllCustomers = async (req, res) => {
  try {
    const query = {};

    if (req.query.filter === "Ordered") {
      query.activeBuyer = true;
    } else if (req.query.filter === "NoOrder") {
      query.activeBuyer = false;
    }

    if (req.query.isActive === "true" || req.query.isActive === "false") {
      query.isActive = req.query.isActive === "true";
    }

    if (req.query.search?.trim()) {
      const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
      query.$or = [
        { customerId: regex },
        { name: regex },
        { email: regex },
        { phone: regex },
        { "shippingAddresses.city": regex },
        { "shippingAddresses.state": regex },
      ];
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const [customers, total, totalRegistered, activeBuyers] = await Promise.all([
      Customer.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Customer.countDocuments(query),
      Customer.countDocuments(),
      Customer.countDocuments({ activeBuyer: true }),
    ]);

    return res.status(200).json({
      success: true,
      count: customers.length,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      stats: {
        totalRegistered,
        activeBuyers,
        leadsOnly: Math.max(0, totalRegistered - activeBuyers),
      },
      data: customers,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/customers/:id/status  (Protected Admin)
export const toggleCustomerStatus = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: "Customer not found" });
    }

    customer.isActive = !customer.isActive;
    await customer.save();

    return res.status(200).json({
      success: true,
      message: `Customer ${customer.isActive ? "activated" : "deactivated"}`,
      data: customer,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
