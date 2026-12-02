import { useState } from 'react';
import { MapPin, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { isValidIndianPincode, lookupIndianPincode } from '../../utils/pincodeLookup.js';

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

    if (!isValidIndianPincode(cleaned)) {
      setResult(null);
      setError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    setLoading(true);
    setError('');

    const resolved = await lookupIndianPincode(cleaned);
    setResult(resolved);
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
