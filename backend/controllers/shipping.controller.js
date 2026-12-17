import { checkDelhiveryServiceability } from "../services/delhivery.service.js";

export const checkDeliveryServiceability = async (req, res) => {
  try {
    const result = await checkDelhiveryServiceability(String(req.params.pincode || ""));
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Unable to check Delhivery delivery serviceability",
    });
  }
};
