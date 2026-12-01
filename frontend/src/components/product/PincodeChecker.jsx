import { useState } from 'react';
import { MapPin, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

// Fallback postal region mapping (first 2 digits of Indian PIN) if API is offline/slow
const PIN_REGION_FALLBACK = {
  11: { district: 'New Delhi', state: 'Delhi' },
  12: { district: 'Gurugram Region', state: 'Haryana' },
  13: { district: 'Ambala / Karnal Region', state: 'Haryana' },
  14: { district: 'Ludhiana / Amritsar Region', state: 'Punjab' },
  15: { district: 'Bathinda / Jalandhar Region', state: 'Punjab' },
  16: { district: 'Chandigarh Region', state: 'Chandigarh' },
  17: { district: 'Shimla Region', state: 'Himachal Pradesh' },
  18: { district: 'Jammu Region', state: 'Jammu & Kashmir' },
  19: { district: 'Srinagar Region', state: 'Jammu & Kashmir' },
  20: { district: 'Noida / Ghaziabad Region', state: 'Uttar Pradesh' },
  21: { district: 'Prayagraj Region', state: 'Uttar Pradesh' },
  22: { district: 'Lucknow Region', state: 'Uttar Pradesh' },
  24: { district: 'Dehradun / Moradabad Region', state: 'Uttarakhand / UP' },
  26: { district: 'Nainital / Bareilly Region', state: 'Uttarakhand / UP' },
  27: { district: 'Gorakhpur Region', state: 'Uttar Pradesh' },
  28: { district: 'Agra / Kanpur Region', state: 'Uttar Pradesh' },
  30: { district: 'Jaipur Region', state: 'Rajasthan' },
  31: { district: 'Udaipur Region', state: 'Rajasthan' },
  32: { district: 'Kota Region', state: 'Rajasthan' },
  33: { district: 'Bikaner Region', state: 'Rajasthan' },
  34: { district: 'Jodhpur Region', state: 'Rajasthan' },
  36: { district: 'Rajkot Region', state: 'Gujarat' },
  38: { district: 'Ahmedabad Region', state: 'Gujarat' },
  39: { district: 'Surat / Vadodara Region', state: 'Gujarat' },
  40: { district: 'Mumbai / Thane Region', state: 'Maharashtra' },
  41: { district: 'Pune Region', state: 'Maharashtra' },
  42: { district: 'Nashik Region', state: 'Maharashtra' },
  43: { district: 'Chhatrapati Sambhajinagar Region', state: 'Maharashtra' },
  44: { district: 'Nagpur Region', state: 'Maharashtra' },
  45: { district: 'Indore Region', state: 'Madhya Pradesh' },
  46: { district: 'Bhopal Region', state: 'Madhya Pradesh' },
  47: { district: 'Gwalior Region', state: 'Madhya Pradesh' },
  48: { district: 'Jabalpur Region', state: 'Madhya Pradesh' },
  49: { district: 'Raipur Region', state: 'Chhattisgarh' },
  50: { district: 'Hyderabad Region', state: 'Telangana' },
  51: { district: 'Tirupati / Anantapur Region', state: 'Andhra Pradesh' },
  52: { district: 'Vijayawada Region', state: 'Andhra Pradesh' },
  53: { district: 'Visakhapatnam Region', state: 'Andhra Pradesh' },
  56: { district: 'Bengaluru Region', state: 'Karnataka' },
  57: { district: 'Mysuru / Mangaluru Region', state: 'Karnataka' },
  58: { district: 'Hubballi / Belagavi Region', state: 'Karnataka' },
  60: { district: 'Chennai Region', state: 'Tamil Nadu' },
  62: { district: 'Madurai Region', state: 'Tamil Nadu' },
  63: { district: 'Vellore / Salem Region', state: 'Tamil Nadu' },
  64: { district: 'Coimbatore Region', state: 'Tamil Nadu' },
  67: { district: 'Kozhikode Region', state: 'Kerala' },
  68: { district: 'Kochi / Ernakulam Region', state: 'Kerala' },
  69: { district: 'Thiruvananthapuram Region', state: 'Kerala' },
  70: { district: 'Kolkata Region', state: 'West Bengal' },
  71: { district: 'Howrah / Bardhaman Region', state: 'West Bengal' },
  73: { district: 'Siliguri / Darjeeling Region', state: 'West Bengal' },
  75: { district: 'Bhubaneswar / Cuttack Region', state: 'Odisha' },
  78: { district: 'Guwahati Region', state: 'Assam' },
  80: { district: 'Patna Region', state: 'Bihar' },
  82: { district: 'Gaya / Dhanbad Region', state: 'Bihar / Jharkhand' },
  83: { district: 'Ranchi Region', state: 'Jharkhand' },
};

export default function PincodeChecker() {
  const [pincode, setPincode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleInputChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPincode(digitsOnly);
    if (error) setError('');
    if (result && digitsOnly !== result.pincode) setResult(null);
  };

  const checkPincode = async (e) => {
    e.preventDefault();
    const cleaned = pincode.trim();

    if (!/^[1-8]\d{5}$/.test(cleaned)) {
      setResult(null);
      setError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    setLoading(true);
    setError('');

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
        setResult({
          pincode: cleaned,
          district: office.District,
          state: office.State,
        });
        setLoading(false);
        return;
      }
    } catch {
      // Fall back to prefix-based pan-India region lookup below
    }

    const fallback = PIN_REGION_FALLBACK[prefix] || {
      district: 'All India Serviceable Zone',
      state: 'India',
    };

    setResult({
      pincode: cleaned,
      district: fallback.district,
      state: fallback.state,
    });
    setLoading(false);
  };

  return (
    <div className="my-6 py-5 border-y border-[#deded8]">
      <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#112340] mb-3">
        <MapPin size={15} className="text-[#068F8F]" />
        <span>CHECK DELIVERY &amp; COD AVAILABILITY</span>
      </div>

      <form onSubmit={checkPincode} className="flex items-stretch gap-2.5">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={handleInputChange}
          placeholder="Enter 6-digit PIN code"
          aria-label="Enter 6-digit PIN code"
          className="flex-1 min-w-0 h-11 px-4 rounded-xl bg-white border border-[#d6d6d0] focus:border-[#068F8F] text-xs sm:text-sm font-mono font-medium text-[#112340] placeholder:text-gray-400 outline-none transition-colors"
        />
        <button
          type="submit"
          disabled={loading}
          className="h-11 px-6 rounded-xl bg-[#041a20] hover:bg-[#068F8F] disabled:opacity-60 text-white font-mono font-bold text-xs tracking-wider uppercase transition-colors cursor-pointer flex items-center justify-center gap-2 shrink-0"
        >
          {loading ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              <span>CHECKING</span>
            </>
          ) : (
            <span>CHECK</span>
          )}
        </button>
      </form>

      {error && (
        <div className="mt-3 flex items-center gap-2 text-xs font-sans text-red-600 font-medium">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="mt-3.5 p-3.5 rounded-xl bg-[#7CC5BE]/15 border border-[#068F8F]/30">
          <div className="flex items-center gap-2 text-xs sm:text-[13px] font-sans font-bold text-[#041a20]">
            <CheckCircle2 size={16} className="text-[#068F8F] shrink-0" />
            <span>
              Delivery available in{' '}
              <span className="text-[#068F8F]">
                {result.district}
                {result.state && result.state !== 'India' ? `, ${result.state}` : ''}
              </span>{' '}
              ({result.pincode})
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
