// Shared Pan-India PIN Code lookup helper (India Post API + regional prefix fallback)
const PIN_REGION_FALLBACK = {
  11: { district: 'New Delhi', state: 'Delhi' },
  12: { district: 'Gurugram Region', state: 'Haryana' },
  13: { district: 'Ambala / Karnal Region', state: 'Haryana' },
  14: { district: 'Ludhiana / Amritsar Region', state: 'Punjab' },
  15: { district: 'Bathinda / Jalandhar Region', state: 'Punjab' },
  16: { district: 'Chandigarh', state: 'Chandigarh' },
  17: { district: 'Shimla', state: 'Himachal Pradesh' },
  18: { district: 'Jammu', state: 'Jammu & Kashmir' },
  19: { district: 'Srinagar', state: 'Jammu & Kashmir' },
  20: { district: 'Noida / Ghaziabad', state: 'Uttar Pradesh' },
  21: { district: 'Prayagraj', state: 'Uttar Pradesh' },
  22: { district: 'Lucknow', state: 'Uttar Pradesh' },
  23: { district: 'Varanasi / Pratapgarh Region', state: 'Uttar Pradesh' },
  24: { district: 'Dehradun / Moradabad Region', state: 'Uttarakhand / UP' },
  26: { district: 'Nainital / Bareilly Region', state: 'Uttarakhand / UP' },
  27: { district: 'Gorakhpur', state: 'Uttar Pradesh' },
  28: { district: 'Agra / Kanpur', state: 'Uttar Pradesh' },
  30: { district: 'Jaipur', state: 'Rajasthan' },
  31: { district: 'Udaipur', state: 'Rajasthan' },
  32: { district: 'Kota', state: 'Rajasthan' },
  33: { district: 'Bikaner', state: 'Rajasthan' },
  34: { district: 'Jodhpur', state: 'Rajasthan' },
  36: { district: 'Rajkot', state: 'Gujarat' },
  38: { district: 'Ahmedabad', state: 'Gujarat' },
  39: { district: 'Surat / Vadodara', state: 'Gujarat' },
  40: { district: 'Mumbai / Thane', state: 'Maharashtra' },
  41: { district: 'Pune', state: 'Maharashtra' },
  42: { district: 'Nashik', state: 'Maharashtra' },
  43: { district: 'Chhatrapati Sambhajinagar', state: 'Maharashtra' },
  44: { district: 'Nagpur', state: 'Maharashtra' },
  45: { district: 'Indore', state: 'Madhya Pradesh' },
  46: { district: 'Bhopal', state: 'Madhya Pradesh' },
  47: { district: 'Gwalior', state: 'Madhya Pradesh' },
  48: { district: 'Jabalpur', state: 'Madhya Pradesh' },
  49: { district: 'Raipur', state: 'Chhattisgarh' },
  50: { district: 'Hyderabad', state: 'Telangana' },
  51: { district: 'Tirupati / Anantapur', state: 'Andhra Pradesh' },
  52: { district: 'Vijayawada', state: 'Andhra Pradesh' },
  53: { district: 'Visakhapatnam', state: 'Andhra Pradesh' },
  56: { district: 'Bengaluru', state: 'Karnataka' },
  57: { district: 'Mysuru / Mangaluru', state: 'Karnataka' },
  58: { district: 'Hubballi / Belagavi', state: 'Karnataka' },
  60: { district: 'Chennai', state: 'Tamil Nadu' },
  62: { district: 'Madurai', state: 'Tamil Nadu' },
  63: { district: 'Vellore / Salem', state: 'Tamil Nadu' },
  64: { district: 'Coimbatore', state: 'Tamil Nadu' },
  67: { district: 'Kozhikode', state: 'Kerala' },
  68: { district: 'Kochi / Ernakulam', state: 'Kerala' },
  69: { district: 'Thiruvananthapuram', state: 'Kerala' },
  70: { district: 'Kolkata', state: 'West Bengal' },
  71: { district: 'Howrah / Bardhaman', state: 'West Bengal' },
  73: { district: 'Siliguri / Darjeeling', state: 'West Bengal' },
  75: { district: 'Bhubaneswar / Cuttack', state: 'Odisha' },
  78: { district: 'Guwahati', state: 'Assam' },
  80: { district: 'Patna', state: 'Bihar' },
  82: { district: 'Gaya / Dhanbad', state: 'Bihar / Jharkhand' },
  83: { district: 'Ranchi', state: 'Jharkhand' },
};

export function isValidIndianPincode(pincode) {
  return /^[1-8]\d{5}$/.test(String(pincode || '').trim());
}

export async function lookupIndianPincode(rawPin) {
  const cleaned = String(rawPin || '').trim();
  if (!isValidIndianPincode(cleaned)) return null;

  const prefix = cleaned.slice(0, 2);

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(`https://api.postalpincode.in/pincode/${cleaned}`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await res.json();
    const office = Array.isArray(data) && data[0]?.PostOffice?.[0];

    if (office?.District) {
      return {
        pincode: cleaned,
        district: office.District,
        state: office.State || '',
      };
    }
  } catch {
    // Fall back cleanly if offline or timed out
  }

  const fallback = PIN_REGION_FALLBACK[prefix] || {
    district: 'All India Serviceable Zone',
    state: 'India',
  };

  return {
    pincode: cleaned,
    district: fallback.district,
    state: fallback.state,
  };
}
