import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Plus,
  Save,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useCart } from '../../context/CartContext.jsx';
import { formatINR } from '../../utils/currency.js';
import { isValidIndianPincode, lookupIndianPincode } from '../../utils/pincodeLookup.js';
import { showSweetToast } from '../../utils/sweetToast.jsx';
import {
  selectCurrentUser,
  selectIsUserAuthenticated,
  setCredentials,
  updateUser,
} from '../../store/authSlice.js';
import {
  useAddShippingAddressMutation,
  useSaveCustomerMutation,
} from '../../store/api/customerApi.js';

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  pincode: '',
  city: '',
  state: '',
  address: '',
  apartment: '',
  country: 'India',
};

const paymentMethods = [
  {
    id: 'cod',
    title: 'Cash on Delivery',
    subtitle: 'Pay cash or UPI on doorstep',
    badge: 'Recommended',
    icon: Banknote,
  },
  {
    id: 'upi',
    title: 'UPI / Cards / NetBanking',
    subtitle: 'GPay, PhonePe, Paytm & Cards',
    badge: 'Instant',
    icon: CreditCard,
  },
];

export default function CheckoutFormSection() {
  const { lines, itemCount, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const isAuthenticated = useSelector(selectIsUserAuthenticated);
  const currentUser = useSelector(selectCurrentUser);

  const [saveCustomer, { isLoading: isSavingCustomer }] = useSaveCustomerMutation();
  const [addShippingAddress, { isLoading: isAddingAddress }] = useAddShippingAddressMutation();

  const [form, setForm] = useState(initialForm);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [pinLoading, setPinLoading] = useState(false);
  const [pinMatched, setPinMatched] = useState(null);
  const [errors, setErrors] = useState({});
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);

  const savedAddresses = currentUser?.shippingAddresses || [];

  // Auto-select default or first saved address when logged in
  useEffect(() => {
    if (!isAuthenticated || !savedAddresses.length) {
      setSelectedAddressId(null);
      return;
    }
    const stillExists = savedAddresses.some((a) => a._id === selectedAddressId);
    if (!stillExists) {
      const def = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
      setSelectedAddressId(def._id);
    }
  }, [isAuthenticated, savedAddresses, selectedAddressId]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    const nextVal =
      name === 'pincode'
        ? value.replace(/\D/g, '').slice(0, 6)
        : name === 'phone'
          ? value.replace(/[^\d+\s-]/g, '').slice(0, 15)
          : value;

    setForm((prev) => ({ ...prev, [name]: nextVal }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (name === 'pincode' && nextVal.length < 6) {
      setPinMatched(null);
    }
  };

  // Automatically resolve City & State when a valid 6-digit Indian PIN code is typed
  useEffect(() => {
    const pin = form.pincode.trim();
    if (!isValidIndianPincode(pin)) return undefined;

    let cancelled = false;
    setPinLoading(true);

    lookupIndianPincode(pin).then((res) => {
      if (cancelled) return;
      setPinLoading(false);
      if (res) {
        setPinMatched(res);
        setForm((prev) => ({
          ...prev,
          city: res.district === 'All India Serviceable Zone' ? prev.city : res.district,
          state: res.state === 'India' ? prev.state : res.state,
        }));
        setErrors((prev) => ({ ...prev, pincode: '', city: '', state: '' }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [form.pincode]);

  const validateAddressFields = () => {
    const nextErrors = {};
    if (!isValidIndianPincode(form.pincode)) {
      nextErrors.pincode = 'Please enter a valid 6-digit Indian PIN code.';
    }
    if (!form.city.trim()) nextErrors.city = 'City / District is required.';
    if (!form.state.trim()) nextErrors.state = 'State is required.';
    if (!form.address.trim()) nextErrors.address = 'Street address is required.';
    return nextErrors;
  };

  const validateGuestForm = () => {
    const nextErrors = validateAddressFields();
    if (!form.firstName.trim()) nextErrors.firstName = 'First name is required.';
    if (!form.lastName.trim()) nextErrors.lastName = 'Last name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const cleanPhone = form.phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      nextErrors.phone = 'Please enter a valid 10-digit phone number.';
    }
    setErrors(nextErrors);
    return nextErrors;
  };

  const handleSaveDetails = async () => {
    const validationErrors = validateGuestForm();
    const errorKeys = Object.keys(validationErrors);
    if (errorKeys.length) {
      showSweetToast({
        image: lines[0]?.product?.image,
        badge: 'Check Form Details',
        title: validationErrors[errorKeys[0]],
        subtitle: 'Please fill all required details before saving',
        variant: 'wishlist-remove',
      });
      return;
    }

    try {
      const res = await saveCustomer({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        pincode: form.pincode.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        address: form.address.trim(),
        apartment: form.apartment.trim(),
        country: form.country,
      }).unwrap();

      dispatch(setCredentials(res.data));
      showSweetToast({
        image: lines[0]?.product?.image,
        badge: res.data.user.customerId || 'Saved',
        title: `Welcome, ${res.data.user.firstName}!`,
        subtitle: 'Your details & shipping address are saved. Choose payment method below.',
        variant: 'cart',
      });
    } catch (err) {
      showSweetToast({
        image: lines[0]?.product?.image,
        badge: 'Save Failed',
        title: err?.data?.message || 'Could not save your details',
        subtitle: 'Please try again',
        variant: 'wishlist-remove',
      });
    }
  };

  const handleSaveNewAddress = async () => {
    const addrErrors = validateAddressFields();
    const errorKeys = Object.keys(addrErrors);
    if (errorKeys.length) {
      setErrors(addrErrors);
      showSweetToast({
        image: lines[0]?.product?.image,
        badge: 'Check Address',
        title: addrErrors[errorKeys[0]],
        subtitle: 'Please complete the address fields',
        variant: 'wishlist-remove',
      });
      return;
    }

    try {
      const res = await addShippingAddress({
        pincode: form.pincode.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        address: form.address.trim(),
        apartment: form.apartment.trim(),
        country: form.country,
      }).unwrap();

      dispatch(updateUser(res.data));
      const updatedList = res.data.shippingAddresses || [];
      if (updatedList.length) {
        setSelectedAddressId(updatedList[updatedList.length - 1]._id);
      }
      setShowNewAddressForm(false);
      setForm(initialForm);
      setPinMatched(null);
      showSweetToast({
        image: lines[0]?.product?.image,
        badge: 'Address Saved',
        title: 'New shipping address added',
        subtitle: 'Selected for this order',
        variant: 'cart',
      });
    } catch (err) {
      showSweetToast({
        image: lines[0]?.product?.image,
        badge: 'Error',
        title: err?.data?.message || 'Could not save address',
        subtitle: 'Please try again',
        variant: 'wishlist-remove',
      });
    }
  };

  const submit = (event) => {
    event.preventDefault();
    if (!lines.length) return;

    if (!isAuthenticated) {
      showSweetToast({
        image: lines[0]?.product?.image,
        badge: 'Save Required',
        title: 'Please save your details first',
        subtitle: 'Click "Save Details & Continue" before placing your order',
        variant: 'wishlist-remove',
      });
      return;
    }

    const activeAddress = savedAddresses.find((a) => a._id === selectedAddressId);
    if (!activeAddress) {
      showSweetToast({
        image: lines[0]?.product?.image,
        badge: 'Select Address',
        title: 'Please select or save a shipping address',
        subtitle: 'Choose a delivery address to place your order',
        variant: 'wishlist-remove',
      });
      return;
    }

    const chosenMethod =
      paymentMethods.find((m) => m.id === paymentMethod)?.title || 'Cash on Delivery';

    const orderSummary = {
      id: `BLCK-${Date.now().toString().slice(-7)}`,
      name: currentUser.firstName,
      subtotal,
      count: itemCount,
      paymentMethod: chosenMethod,
      city: activeAddress.city,
      state: activeAddress.state,
      pincode: activeAddress.pincode,
    };

    sessionStorage.setItem('blck_demo_last_order', JSON.stringify(orderSummary));
    clearCart();
    navigate('/order-confirmed', { replace: true });
  };

  const inputClass = (fieldName) =>
    `w-full h-12 px-4 rounded-xl bg-[#f7f7f4] border ${
      errors[fieldName]
        ? 'border-red-500 focus:border-red-600'
        : 'border-[#d6d6d0] focus:border-[#068F8F]'
    } focus:bg-white text-sm text-[#112340] placeholder:text-gray-400 outline-none transition-colors`;

  return (
    <section className="w-[min(100%-32px,1380px)] sm:w-[min(100%-92px,1380px)] mx-auto pt-[104px] sm:pt-[118px] pb-24 min-h-[70vh]">
      {/* Page Head */}
      <div className="pb-6 sm:pb-8 border-b border-[#deded8] mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-block font-mono text-[11px] font-bold tracking-[0.16em] uppercase text-[#068F8F] mb-2">
            ALMOST THERE
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold leading-none tracking-tight text-[#112340] m-0">
            CHECKOUT.
          </h1>
        </div>
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#112340] hover:text-[#068F8F] transition-colors no-underline"
        >
          <ArrowLeft size={14} /> RETURN TO BAG
        </Link>
      </div>

      {lines.length ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Form Column */}
          <form className="lg:col-span-7 flex flex-col gap-7" onSubmit={submit} noValidate>
            {/* 1. Contact Details OR Welcome Card */}
            {isAuthenticated && currentUser ? (
              <div className="rounded-2xl bg-[#041a20] text-white p-6 sm:p-7 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#068F8F] text-white flex items-center justify-center shrink-0">
                    <UserCheck size={20} />
                  </div>
                  <div>
                    <span className="inline-block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#7CC5BE]">
                      SIGNED IN · {currentUser.customerId || 'MEMBER'}
                    </span>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-white m-0 mt-0.5">
                      Welcome, {currentUser.name || currentUser.firstName}
                    </h2>
                    <p className="text-xs font-mono text-white/70 mt-1 mb-0">
                      {currentUser.email} · {currentUser.phone}
                    </p>
                  </div>
                </div>
                <Link
                  to="/profile"
                  className="text-xs font-mono font-bold uppercase tracking-wider text-[#7CC5BE] hover:text-white underline shrink-0"
                >
                  Manage Profile
                </Link>
              </div>
            ) : (
              <div className="rounded-2xl bg-white border border-[#e5e5e0] p-6 sm:p-7 shadow-2xs">
                <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-[#ecece6] flex-wrap">
                  <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#112340] m-0">
                    1. Contact Details
                  </h2>
                  <Link
                    to="/profile"
                    className="text-[11px] font-mono font-bold text-[#068F8F] hover:underline"
                  >
                    Already have an account? Sign In
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                      First Name *
                    </span>
                    <input
                      name="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      placeholder="Aarav"
                      className={inputClass('firstName')}
                    />
                    {errors.firstName && (
                      <span className="text-[11px] text-red-600 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.firstName}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                      Last Name *
                    </span>
                    <input
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      placeholder="Sharma"
                      className={inputClass('lastName')}
                    />
                    {errors.lastName && (
                      <span className="text-[11px] text-red-600 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.lastName}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                      Email Address *
                    </span>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className={inputClass('email')}
                    />
                    {errors.email && (
                      <span className="text-[11px] text-red-600 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.email}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                      Phone Number *
                    </span>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className={inputClass('phone')}
                    />
                    {errors.phone && (
                      <span className="text-[11px] text-red-600 flex items-center gap-1">
                        <AlertCircle size={12} /> {errors.phone}
                      </span>
                    )}
                  </label>
                </div>
              </div>
            )}

            {/* 2. Shipping Address (Saved Address Picker when logged in, or Form) */}
            <div className="rounded-2xl bg-white border border-[#e5e5e0] p-6 sm:p-7 shadow-2xs">
              <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-[#ecece6] flex-wrap">
                <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#112340] m-0">
                  2. Shipping Address
                </h2>
                {isAuthenticated && savedAddresses.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setShowNewAddressForm((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#068F8F] hover:text-[#041a20] cursor-pointer"
                  >
                    <Plus size={14} /> {showNewAddressForm ? 'Cancel New Address' : 'Add New Address'}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#068F8F]">
                    <MapPin size={13} /> PIN auto-fills City &amp; State
                  </span>
                )}
              </div>

              {/* Saved Addresses List for Logged-In Users */}
              {isAuthenticated && savedAddresses.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4">
                  {savedAddresses.map((addr) => {
                    const isSelected = selectedAddressId === addr._id;
                    return (
                      <button
                        key={addr._id}
                        type="button"
                        onClick={() => setSelectedAddressId(addr._id)}
                        className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#041a20] border-[#041a20] text-white shadow-sm'
                            : 'bg-[#f7f7f4] border-[#deded8] text-[#112340] hover:border-[#068F8F]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span
                            className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full ${
                              isSelected
                                ? 'bg-[#068F8F] text-white'
                                : 'bg-white border border-[#deded8] text-[#112340]'
                            }`}
                          >
                            {addr.label || 'Home'}
                          </span>
                          {isSelected && <CheckCircle2 size={15} className="text-[#7CC5BE]" />}
                        </div>
                        <p className="text-xs font-bold m-0">{addr.address}</p>
                        {addr.apartment && (
                          <p
                            className={`text-[11px] mt-0.5 mb-0 ${
                              isSelected ? 'text-white/70' : 'text-gray-500'
                            }`}
                          >
                            {addr.apartment}
                          </p>
                        )}
                        <p
                          className={`text-[11px] font-mono mt-1.5 mb-0 ${
                            isSelected ? 'text-[#7CC5BE]' : 'text-gray-600'
                          }`}
                        >
                          {addr.city}, {addr.state} — {addr.pincode}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Address Form (Shown for guest, or when logged-in user has no address or clicked Add New Address) */}
              {(!isAuthenticated || savedAddresses.length === 0 || showNewAddressForm) && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                        PIN Code *
                      </span>
                      <div className="relative">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          name="pincode"
                          value={form.pincode}
                          onChange={handleChange}
                          placeholder="6-digit PIN"
                          className={`${inputClass('pincode')} font-mono pr-9`}
                        />
                        {pinLoading && (
                          <Loader2
                            size={15}
                            className="animate-spin text-[#068F8F] absolute right-3 top-1/2 -translate-y-1/2"
                          />
                        )}
                      </div>
                      {errors.pincode && (
                        <span className="text-[11px] text-red-600 flex items-center gap-1">
                          <AlertCircle size={12} /> {errors.pincode}
                        </span>
                      )}
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                        City / District *
                      </span>
                      <input
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        placeholder="Auto-filled from PIN"
                        className={inputClass('city')}
                      />
                      {errors.city && (
                        <span className="text-[11px] text-red-600 flex items-center gap-1">
                          <AlertCircle size={12} /> {errors.city}
                        </span>
                      )}
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                        State *
                      </span>
                      <input
                        name="state"
                        value={form.state}
                        onChange={handleChange}
                        placeholder="Auto-filled from PIN"
                        className={inputClass('state')}
                      />
                      {errors.state && (
                        <span className="text-[11px] text-red-600 flex items-center gap-1">
                          <AlertCircle size={12} /> {errors.state}
                        </span>
                      )}
                    </label>
                  </div>

                  {pinMatched && (
                    <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-[#7CC5BE]/15 border border-[#068F8F]/30 flex items-center gap-2 text-xs font-sans font-semibold text-[#041a20]">
                      <CheckCircle2 size={15} className="text-[#068F8F] shrink-0" />
                      <span>
                        Delivery serviceable in{' '}
                        <strong className="text-[#068F8F]">
                          {pinMatched.district}
                          {pinMatched.state && pinMatched.state !== 'India'
                            ? `, ${pinMatched.state}`
                            : ''}
                        </strong>{' '}
                        ({pinMatched.pincode})
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                        Street Address / House No. *
                      </span>
                      <input
                        name="address"
                        value={form.address}
                        onChange={handleChange}
                        placeholder="House / Flat No., Building, Street, Locality"
                        className={inputClass('address')}
                      />
                      {errors.address && (
                        <span className="text-[11px] text-red-600 flex items-center gap-1">
                          <AlertCircle size={12} /> {errors.address}
                        </span>
                      )}
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="flex flex-col gap-1.5">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                          Landmark / Apartment (Optional)
                        </span>
                        <input
                          name="apartment"
                          value={form.apartment}
                          onChange={handleChange}
                          placeholder="Near landmark or floor"
                          className={inputClass('apartment')}
                        />
                      </label>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                          Country *
                        </span>
                        <select
                          name="country"
                          value={form.country}
                          onChange={handleChange}
                          className={`${inputClass('country')} cursor-pointer`}
                        >
                          <option>India</option>
                        </select>
                      </label>
                    </div>
                  </div>

                  {/* Save button for Guest (creates user via API) or Logged-in user adding new address */}
                  <div className="mt-5 pt-4 border-t border-[#ecece6] flex justify-end">
                    {!isAuthenticated ? (
                      <button
                        type="button"
                        onClick={handleSaveDetails}
                        disabled={isSavingCustomer}
                        className="h-12 px-6 rounded-xl bg-[#068F8F] hover:bg-[#041a20] text-white font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60 shadow-sm"
                      >
                        {isSavingCustomer ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Save size={15} />
                        )}
                        <span>{isSavingCustomer ? 'Saving...' : 'Save Details & Continue'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSaveNewAddress}
                        disabled={isAddingAddress}
                        className="h-11 px-5 rounded-xl bg-[#068F8F] hover:bg-[#041a20] text-white font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {isAddingAddress ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Save size={15} />
                        )}
                        <span>{isAddingAddress ? 'Saving...' : 'Save This Address'}</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Payment Method Toggle (COD vs UPI / Cards) */}
            <div className="rounded-2xl bg-white border border-[#e5e5e0] p-6 sm:p-7 shadow-2xs">
              <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#112340] mb-5 pb-3 border-b border-[#ecece6]">
                3. Payment Method
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  const isSelected = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      aria-pressed={isSelected}
                      className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-3.5 ${
                        isSelected
                          ? 'bg-[#041a20] border-[#041a20] text-white shadow-md'
                          : 'bg-[#f7f7f4] border-[#deded8] text-[#112340] hover:border-[#068F8F]'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-[#068F8F] text-white'
                            : 'bg-white text-[#068F8F] border border-[#deded8]'
                        }`}
                      >
                        <Icon size={19} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-xs sm:text-sm font-bold block truncate">
                            {method.title}
                          </strong>
                          <span
                            className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                              isSelected
                                ? 'bg-[#7CC5BE] text-[#041a20]'
                                : 'bg-[#7CC5BE]/20 text-[#068F8F]'
                            }`}
                          >
                            {method.badge}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] mt-1 mb-0 ${
                            isSelected ? 'text-white/75' : 'text-gray-500'
                          }`}
                        >
                          {method.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {paymentMethod === 'upi' && (
                <div className="mt-4 p-3.5 rounded-xl bg-[#f7f7f4] border border-[#deded8] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#112340]">
                  <span className="font-semibold">Supported apps &amp; cards:</span>
                  <div className="flex items-center gap-2 text-[10px] font-bold">
                    <span className="px-2.5 py-1 rounded-md bg-white border border-[#deded8]">GPay</span>
                    <span className="px-2.5 py-1 rounded-md bg-white border border-[#deded8]">PhonePe</span>
                    <span className="px-2.5 py-1 rounded-md bg-white border border-[#deded8]">UPI</span>
                    <span className="px-2.5 py-1 rounded-md bg-white border border-[#deded8]">Visa / Mastercard</span>
                  </div>
                </div>
              )}
            </div>

            <button
              className="h-[54px] w-full rounded-xl inline-flex justify-between items-center px-6 transition-all duration-200 font-mono text-xs sm:text-sm font-bold tracking-[0.08em] uppercase bg-[#041a20] hover:bg-[#068F8F] text-white shadow-md hover:shadow-lg cursor-pointer"
              type="submit"
            >
              <span className="text-white">
                {paymentMethod === 'cod'
                  ? `PLACE COD ORDER — ${formatINR(subtotal)}`
                  : `PROCEED TO PAY — ${formatINR(subtotal)}`}
              </span>
              <ArrowRight size={18} className="text-white" />
            </button>
          </form>

          {/* Right Order Summary Column */}
          <aside className="lg:col-span-5 rounded-2xl bg-white border border-[#e5e5e0] shadow-sm p-6 sm:p-7 lg:sticky lg:top-[110px]">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-[#112340] mb-6 pb-4 border-b border-[#ecece6]">
              YOUR ORDER ({itemCount})
            </h2>

            <div className="flex flex-col gap-4 max-h-[360px] overflow-y-auto pr-1">
              {lines.map((line) => (
                <div
                  className="flex items-center gap-3.5"
                  key={line.id + line.size}
                >
                  <div className="relative w-16 h-16 rounded-xl bg-[#f7f7f4] border border-[#ecece6] p-1.5 flex items-center justify-center shrink-0">
                    <img
                      src={line.product.image}
                      alt={line.product.name}
                      className="max-h-full max-w-full object-contain"
                    />
                    <span className="absolute -top-2 -right-2 bg-[#041a20] text-white rounded-full text-[10px] w-5 h-5 grid place-items-center font-mono font-bold">
                      {line.qty}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <strong className="block text-sm font-serif font-bold text-[#112340] truncate">
                      {line.product.name}
                    </strong>
                    <p className="text-[11px] font-mono text-gray-500 mt-0.5 mb-0">
                      Size: {line.size}
                    </p>
                  </div>
                  <span className="text-sm font-sans font-bold whitespace-nowrap text-[#112340]">
                    {formatINR(line.product.samplePrice * line.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-[#ecece6] space-y-3 text-xs font-mono">
              <div className="flex items-center justify-between text-[#112340]">
                <span className="text-gray-500 font-bold uppercase tracking-wider">SUBTOTAL</span>
                <strong className="text-sm font-sans font-bold">{formatINR(subtotal)}</strong>
              </div>
              <div className="flex items-center justify-between text-[#112340]">
                <span className="text-gray-500 font-bold uppercase tracking-wider">SHIPPING</span>
                <span className="font-bold text-[#068F8F]">FREE PAN-INDIA</span>
              </div>
              <div className="flex items-center justify-between text-[#112340]">
                <span className="text-gray-500 font-bold uppercase tracking-wider">PAYMENT</span>
                <span className="font-bold text-[#112340]">
                  {paymentMethod === 'cod' ? 'Cash on Delivery' : 'UPI / Cards'}
                </span>
              </div>
            </div>

            <div className="mt-5 pt-5 border-t border-[#ecece6] flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#112340]">
                ORDER TOTAL
              </span>
              <strong className="font-sans text-xl font-black text-[#112340]">
                {formatINR(subtotal)}
              </strong>
            </div>

            <div className="mt-5 pt-4 border-t border-[#ecece6] flex items-center gap-2 text-[11px] font-mono text-gray-500">
              <ShieldCheck size={15} className="text-[#068F8F] shrink-0" />
              <span>100% genuine BLCK drop · Same-day dispatch</span>
            </div>
          </aside>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#e5e5e0] py-16 sm:py-24 px-6 flex flex-col items-center text-center">
          <h2 className="font-serif text-[clamp(34px,5vw,60px)] text-[#112340] tracking-tight mt-0 mb-4 font-bold">
            YOUR BAG IS EMPTY.
          </h2>
          <Link
            className="h-[52px] rounded-xl inline-flex items-center gap-4 px-7 transition-all duration-200 font-mono text-xs font-bold tracking-[0.08em] uppercase bg-[#041a20] hover:bg-[#068F8F] text-white no-underline"
            to="/shop"
          >
            <span className="text-white">BACK TO SHOP</span>
            <ArrowRight size={17} className="text-white" />
          </Link>
        </div>
      )}
    </section>
  );
}
