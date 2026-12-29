import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Plus,
  Save,
  ShieldCheck,
  Tag,
  UserCheck,
  X,
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useCart } from '../../context/CartContext.jsx';
import { formatINR } from '../../utils/currency.js';
import { isValidIndianPincode, lookupIndianPincode } from '../../utils/pincodeLookup.js';
import { loadRazorpayScript } from '../../utils/razorpayLoader.js';
import { showSweetToast } from '../../utils/sweetToast.jsx';
import { launchShopfloCheckout } from '../../utils/shopfloCheckout.js';
import { trackInitiateCheckout, trackPurchase } from '../../utils/metaPixel.js';
import SelectedSocksChips from '../cart/SelectedSocksChips.jsx';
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
import {
  useCreateRazorpayOrderMutation,
  useCreateShopfloSessionMutation,
  useGetCheckoutModeQuery,
  useGetRecoveryCartQuery,
  useTrackAbandonedCartMutation,
  useValidateCouponMutation,
  useVerifyRazorpayPaymentMutation,
} from '../../store/api/orderApi.js';

const SHIPPING_CHARGE = 0;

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

function getLineWeightGrams(line) {
  const catHint = String(line?.product?.category || '').toUpperCase();
  const unitWeight = catHint.includes('BUNDLE')
    ? 500
    : catHint.includes('3-PAIR') || catHint.includes('COMBO')
      ? 200
      : 100;
  return unitWeight * (line.qty || 1);
}

export default function CheckoutFormSection() {
  const {
    lines,
    itemCount,
    subtotal,
    appliedCoupon,
    setAppliedCoupon,
    clearCoupon,
    couponEligible,
    couponShortfall,
    discountAmount,
    finalTotal,
    addItems,
    clearCart,
  } = useCart();
  const payableTotal = finalTotal + SHIPPING_CHARGE;
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();

  const isAuthenticated = useSelector(selectIsUserAuthenticated);
  const currentUser = useSelector(selectCurrentUser);

  const [saveCustomer, { isLoading: isSavingCustomer }] = useSaveCustomerMutation();
  const [addShippingAddress, { isLoading: isAddingAddress }] = useAddShippingAddressMutation();
  const [validateCoupon, { isLoading: isValidatingCoupon }] = useValidateCouponMutation();
  const [createRazorpayOrder, { isLoading: isCreatingRzp }] = useCreateRazorpayOrderMutation();
  const [verifyRazorpayPayment, { isLoading: isVerifyingRzp }] = useVerifyRazorpayPaymentMutation();
  const [trackAbandonedCart] = useTrackAbandonedCartMutation();
  const { data: checkoutModeRes } = useGetCheckoutModeQuery();
  const [createShopfloSession] = useCreateShopfloSessionMutation();
  const [isLaunchingShopflo, setIsLaunchingShopflo] = useState(false);
  const shopfloEnabled = Boolean(checkoutModeRes?.data?.shopfloEnabled);
  const recoverToken = searchParams.get('recover') || '';
  const { data: recoveryRes } = useGetRecoveryCartQuery(recoverToken, {
    skip: !recoverToken,
  });

  const [form, setForm] = useState(initialForm);
  const [pinLoading, setPinLoading] = useState(false);
  const [pinMatched, setPinMatched] = useState(null);
  const [errors, setErrors] = useState({});
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);

  const [couponInput, setCouponInput] = useState(appliedCoupon?.code || '');
  const [couponError, setCouponError] = useState('');
  const [dummyRzpSession, setDummyRzpSession] = useState(null);

  const estimatedWeightGrams = useMemo(
    () => Math.max(100, lines.reduce((sum, line) => sum + getLineWeightGrams(line), 0)),
    [lines]
  );

  const isPaying = isCreatingRzp || isVerifyingRzp || isLaunchingShopflo;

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

  const syncAbandonedCart = (source = 'checkout_visit', overrideUser = null, extra = {}) => {
    const userObj = overrideUser || currentUser;
    if (!userObj?.phone || !lines.length) return;

    const payloadItems = lines.map((line) => ({
      id: line.id,
      qty: line.qty,
      size: line.size || 'Free Size',
      name: line.product.name,
      category: line.product.category,
      unitPrice: Number(line.product.samplePrice ?? line.product.price ?? 0),
      image: line.product.image,
      detailPath: line.product.detailPath || '',
      selectedProductIds: line.product.selectedProductIds || [],
      selectedSocks: line.product.selectedSocks || [],
      customSelectionText: line.product.customSelectionText || '',
    }));

    trackAbandonedCart({
      customerId: userObj._id || userObj.id,
      name: `${userObj.firstName || ''} ${userObj.lastName || ''}`.trim() || userObj.name,
      firstName: userObj.firstName,
      email: userObj.email,
      phone: userObj.phone,
      items: payloadItems,
      subtotal,
      couponCode: appliedCoupon?.code || '',
      source,
      ...extra,
    }).catch(() => {});
  };

  useEffect(() => {
    const recoveredItems = recoveryRes?.data?.items;
    if (!recoverToken || !Array.isArray(recoveredItems) || !recoveredItems.length) return;

    if (!lines.length) {
      const restored = recoveredItems.map((item) => ({
        id: item.id,
        _id: item.id,
        name: item.name,
        image: item.image,
        samplePrice: item.unitPrice,
        price: item.unitPrice,
        category: item.category || 'BLCK',
        size: item.size || 'One Size',
        qty: item.qty || 1,
        detailPath: item.detailPath || '',
        customKey: item.selectedProductIds?.length
          ? `custom:${item.selectedProductIds.join(',')}`
          : '',
        selectedProductIds: item.selectedProductIds || [],
        selectedSocks: item.selectedSocks || [],
        customSelectionText: item.customSelectionText || '',
      }));
      addItems(restored, 'Your Saved Bag is Ready');
    }
    if (recoveryRes?.data?.couponCode) {
      setCouponInput(recoveryRes.data.couponCode);
    }
    const next = new URLSearchParams(searchParams);
    next.delete('recover');
    setSearchParams(next, { replace: true });
  }, [recoveryRes, recoverToken]);

  useEffect(() => {
    if (!isAuthenticated || !currentUser?.phone || !lines.length) return;
    syncAbandonedCart('checkout_visit');
  }, [isAuthenticated, currentUser?._id, currentUser?.phone, lines.length, subtotal]);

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
      syncAbandonedCart('checkout_save', res.data.user);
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

  const buildOrderItemsPayload = () =>
    lines.map((line) => ({
      id: line.id,
      qty: line.qty,
      size: line.size || 'Free Size',
      name: line.product.name,
      category: line.product.category,
      unitPrice: Number(line.product.samplePrice ?? line.product.price ?? 0),
      image: line.product.image,
      ...(Array.isArray(line.product?.selectedProductIds) &&
      line.product.selectedProductIds.length
        ? { selectedProductIds: line.product.selectedProductIds }
        : {}),
    }));

  const handleApplyCoupon = async () => {
    const clean = couponInput.trim().toUpperCase();
    if (!clean) {
      setCouponError('Please enter a coupon code');
      return;
    }
    setCouponError('');
    try {
      const res = await validateCoupon({ code: clean, subtotal }).unwrap();
      setAppliedCoupon(res.data);
      setCouponInput(res.data.code);
      showSweetToast({
        image: lines[0]?.product?.image,
        badge: res.data.code,
        title: `Saved ${formatINR(res.data.discountAmount)}!`,
        subtitle: 'Promo code applied to your order',
        variant: 'cart',
      });
    } catch (err) {
      clearCoupon();
      setCouponError(err?.data?.message || 'Invalid coupon code');
    }
  };

  const handleRemoveCoupon = () => {
    clearCoupon();
    setCouponInput('');
    setCouponError('');
  };

  const finalizeVerifiedOrder = async (verifyPayload) => {
    const res = await verifyRazorpayPayment(verifyPayload).unwrap();
    const savedOrder = res.data;

    const orderSummary = {
      id: savedOrder.orderNumber,
      orderId: savedOrder._id,
      name: savedOrder.customerSnapshot?.firstName || currentUser.firstName,
      subtotal: savedOrder.pricing?.total ?? payableTotal,
      originalSubtotal: savedOrder.pricing?.subtotal ?? subtotal,
      shippingFee: savedOrder.pricing?.shippingFee ?? SHIPPING_CHARGE,
      discountCode: savedOrder.pricing?.discountCode || null,
      discountAmount: savedOrder.pricing?.discountAmount || 0,
      count: itemCount,
      totalWeightGrams: savedOrder.totalWeightGrams || estimatedWeightGrams,
      paymentMethod: savedOrder.payment?.method || 'Razorpay Prepaid',
      razorpayPaymentId: savedOrder.payment?.razorpayPaymentId,
      city: savedOrder.shippingAddress?.city,
      state: savedOrder.shippingAddress?.state,
      pincode: savedOrder.shippingAddress?.pincode,
    };

    sessionStorage.setItem('blck_demo_last_order', JSON.stringify(orderSummary));
    trackPurchase({
      orderId: savedOrder.orderNumber,
      items: savedOrder.items || verifyPayload?.items || [],
      total: savedOrder.pricing?.total ?? payableTotal,
    });
    clearCart();
    setDummyRzpSession(null);
    navigate('/order-confirmed', { replace: true });
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!lines.length || isPaying) return;

    if (shopfloEnabled) {
      setIsLaunchingShopflo(true);
      try {
        let activeCouponCode = couponEligible ? appliedCoupon?.code : undefined;
        if (!appliedCoupon && couponInput.trim()) {
          try {
            const valRes = await validateCoupon({
              code: couponInput.trim().toUpperCase(),
              subtotal,
            }).unwrap();
            setAppliedCoupon(valRes.data);
            setCouponInput(valRes.data.code);
            activeCouponCode = valRes.data.code;
            setCouponError('');
          } catch (couponErr) {
            const msg = couponErr?.data?.message || 'Invalid coupon code';
            setCouponError(msg);
            showSweetToast({
              image: lines[0]?.product?.image,
              badge: 'Coupon Invalid',
              title: msg,
              subtitle: 'Fix or clear the promo code to continue',
              variant: 'wishlist-remove',
            });
            return;
          }
        }

        await launchShopfloCheckout({
          lines,
          couponCode: activeCouponCode || '',
          createShopfloSession,
          backUrl: `${window.location.origin}/checkout`,
          total: payableTotal,
          itemCount,
        });
      } finally {
        setIsLaunchingShopflo(false);
      }
      return;
    }

    if (!isAuthenticated) {
      showSweetToast({
        image: lines[0]?.product?.image,
        badge: 'Save Required',
        title: 'Please save your details first',
        subtitle: 'Click "Save Details & Continue" before proceeding to payment',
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
        subtitle: 'Choose a delivery address to continue',
        variant: 'wishlist-remove',
      });
      return;
    }

    try {
      let activeCouponCode = couponEligible ? appliedCoupon?.code : undefined;

      // If user typed a coupon code without clicking Apply yet, validate it first
      if (!appliedCoupon && couponInput.trim()) {
        try {
          const valRes = await validateCoupon({
            code: couponInput.trim().toUpperCase(),
            subtotal,
          }).unwrap();
          setAppliedCoupon(valRes.data);
          setCouponInput(valRes.data.code);
          activeCouponCode = valRes.data.code;
          setCouponError('');
        } catch (couponErr) {
          const msg = couponErr?.data?.message || 'Invalid coupon code';
          setCouponError(msg);
          showSweetToast({
            image: lines[0]?.product?.image,
            badge: 'Coupon Invalid',
            title: msg,
            subtitle: 'Fix or clear the promo code to continue',
            variant: 'wishlist-remove',
          });
          return;
        }
      }

      const itemsPayload = buildOrderItemsPayload();
      const sessionRes = await createRazorpayOrder({
        items: itemsPayload,
        addressId: selectedAddressId,
        couponCode: activeCouponCode,
      }).unwrap();

      const session = sessionRes.data;

      trackInitiateCheckout({
        items: itemsPayload,
        total: session.pricing?.total ?? payableTotal,
        numItems: itemCount,
      });

      if (session.isDummyMode) {
        setDummyRzpSession({
          ...session,
          itemsPayload,
          addressId: selectedAddressId,
          couponCode: activeCouponCode,
          activeAddress,
        });
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        showSweetToast({
          image: lines[0]?.product?.image,
          badge: 'Gateway Error',
          title: 'Could not load Razorpay checkout',
          subtitle: 'Please check your internet connection and retry',
          variant: 'wishlist-remove',
        });
        return;
      }

      const rzp = new window.Razorpay({
        key: session.keyId,
        amount: session.amount,
        currency: session.currency || 'INR',
        name: 'BLCK',
        description: `BLCK Order (${itemCount} items)`,
        order_id: session.razorpayOrderId,
        prefill: {
          name: `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim(),
          email: currentUser.email || '',
          contact: currentUser.phone || '',
        },
        theme: { color: '#068F8F' },
        handler: async (rzpResponse) => {
          try {
            await finalizeVerifiedOrder({
              razorpay_order_id: rzpResponse.razorpay_order_id,
              razorpay_payment_id: rzpResponse.razorpay_payment_id,
              razorpay_signature: rzpResponse.razorpay_signature,
              paymentMethodLabel: 'Razorpay Prepaid',
              items: itemsPayload,
              addressId: selectedAddressId,
              couponCode: activeCouponCode,
            });
          } catch (verifyErr) {
            showSweetToast({
              image: lines[0]?.product?.image,
              badge: 'Verification Failed',
              title: verifyErr?.data?.message || 'Payment verification failed',
              subtitle: 'Order was not created',
              variant: 'wishlist-remove',
            });
          }
        },
        modal: {
          ondismiss: () => {
            syncAbandonedCart('razorpay_dismissed', null, {
              razorpayOrderId: session.razorpayOrderId,
            });
            showSweetToast({
              image: lines[0]?.product?.image,
              badge: 'Payment Cancelled',
              title: 'Payment not completed',
              subtitle: 'No order was placed. You can try again anytime.',
              variant: 'wishlist-remove',
            });
          },
        },
      });

      rzp.on('payment.failed', (failRes) => {
        syncAbandonedCart('razorpay_dismissed', null, {
          razorpayOrderId: session.razorpayOrderId,
        });
        showSweetToast({
          image: lines[0]?.product?.image,
          badge: 'Payment Failed',
          title: failRes?.error?.description || 'Transaction failed',
          subtitle: 'No order was created. Please try again.',
          variant: 'wishlist-remove',
        });
      });

      rzp.open();
    } catch (err) {
      showSweetToast({
        image: lines[0]?.product?.image,
        badge: 'Payment Error',
        title: err?.data?.message || 'Unable to initiate Razorpay payment',
        subtitle: 'Please try again',
        variant: 'wishlist-remove',
      });
    }
  };

  const handleDummySuccess = async () => {
    if (!dummyRzpSession || isVerifyingRzp) return;
    try {
      const dummyPaymentId = `pay_dummy_${Date.now().toString(36)}`;
      await finalizeVerifiedOrder({
        razorpay_order_id: dummyRzpSession.razorpayOrderId,
        razorpay_payment_id: dummyPaymentId,
        paymentMethodLabel: 'Razorpay Prepaid (Test)',
        items: dummyRzpSession.itemsPayload,
        addressId: dummyRzpSession.addressId,
        couponCode: dummyRzpSession.couponCode,
        isDummySimulation: true,
      });
    } catch (err) {
      setDummyRzpSession(null);
      showSweetToast({
        image: lines[0]?.product?.image,
        badge: 'Error',
        title: err?.data?.message || 'Could not confirm order',
        subtitle: 'Please try again',
        variant: 'wishlist-remove',
      });
    }
  };

  const handleDummyFailure = () => {
    setDummyRzpSession(null);
    showSweetToast({
      image: lines[0]?.product?.image,
      badge: 'Payment Failed',
      title: 'Payment failed or cancelled',
      subtitle: 'Order was NOT created because payment did not succeed.',
      variant: 'wishlist-remove',
    });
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

            {/* Razorpay Online Payment Section (Prepaid Only — No COD) */}
            <div className="rounded-2xl bg-white border border-[#e5e5e0] p-6 sm:p-7 shadow-2xs">
              <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-[#ecece6]">
                <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#112340] m-0">
                  3. Secure Payment (Razorpay)
                </h2>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-mono font-bold uppercase tracking-wider">
                  <Lock size={11} /> Prepaid Only
                </span>
              </div>

              <div className="p-4 sm:p-5 rounded-xl bg-[#041a20] text-white border border-[#0f4a54] flex items-start gap-3.5 shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-[#068F8F] text-white flex items-center justify-center shrink-0">
                  <CreditCard size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm font-bold text-white">
                      Razorpay Checkout (UPI / Cards / NetBanking)
                    </strong>
                    <span className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-[#7CC5BE] text-[#041a20] shrink-0">
                      Instant Confirm
                    </span>
                  </div>
                  <p className="text-xs text-white/75 mt-1 mb-0">
                    Orders are confirmed and queued for dispatch only after verified online payment via Razorpay.
                  </p>
                </div>
              </div>

              <div className="mt-4 p-3.5 rounded-xl bg-[#f7f7f4] border border-[#deded8] flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#112340]">
                <span className="font-semibold">Accepted via Razorpay:</span>
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
                  <span className="px-2.5 py-1 rounded-md bg-white border border-[#deded8]">UPI / GPay / PhonePe</span>
                  <span className="px-2.5 py-1 rounded-md bg-white border border-[#deded8]">Visa / Mastercard / RuPay</span>
                  <span className="px-2.5 py-1 rounded-md bg-white border border-[#deded8]">NetBanking</span>
                </div>
              </div>
            </div>

            <button
              className="h-[54px] w-full rounded-xl inline-flex justify-between items-center px-6 transition-all duration-200 font-mono text-xs sm:text-sm font-bold tracking-[0.08em] uppercase bg-[#041a20] hover:bg-[#068F8F] disabled:opacity-60 text-white shadow-md hover:shadow-lg cursor-pointer"
              type="submit"
              disabled={isPaying}
            >
              <span className="text-white inline-flex items-center gap-2">
                {isPaying && <Loader2 size={16} className="animate-spin" />}
                {isPaying
                  ? 'PROCESSING CHECKOUT...'
                  : shopfloEnabled
                    ? `PROCEED TO SMART CHECKOUT — ${formatINR(payableTotal)}`
                    : `PAY NOW VIA RAZORPAY — ${formatINR(payableTotal)}`}
              </span>
              <ArrowRight size={18} className="text-white" />
            </button>
          </form>

          {/* Right Order Summary Column */}
          <aside className="lg:col-span-5 rounded-2xl bg-white border border-[#e5e5e0] shadow-sm p-6 sm:p-7 lg:sticky lg:top-[110px]">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-[#112340] mb-6 pb-4 border-b border-[#ecece6]">
              YOUR ORDER ({itemCount})
            </h2>

            <div className="flex flex-col gap-4 max-h-[380px] overflow-y-auto pr-1 pt-2">
              {lines.map((line) => (
                <div
                  className="flex items-start gap-3.5"
                  key={`${line.id}-${line.size}-${line.customKey || line.product?.customKey || ''}`}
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
                      Size: {line.size} · {getLineWeightGrams(line)}g
                    </p>
                    {Array.isArray(line.product.selectedSocks) &&
                    line.product.selectedSocks.length > 0 ? (
                      <SelectedSocksChips socks={line.product.selectedSocks} compact />
                    ) : (
                      line.product.customSelectionText && (
                        <p className="text-[11px] font-semibold text-[#068F8F] mt-0.5 mb-0 leading-snug">
                          Picks: {line.product.customSelectionText}
                        </p>
                      )
                    )}
                  </div>
                  <span className="text-sm font-sans font-bold whitespace-nowrap text-[#112340]">
                    {formatINR(line.product.samplePrice * line.qty)}
                  </span>
                </div>
              ))}
            </div>

            {/* Promo / Coupon Code Input */}
            <div className="mt-5 pt-5 border-t border-[#ecece6]">
              <label className="block text-[10.5px] font-mono font-bold uppercase tracking-wider text-[#112340] mb-2">
                Promo / Discount Code
              </label>
              {appliedCoupon ? (
                <div
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-mono ${
                    couponEligible
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 font-bold">
                    <Tag size={13} />
                    {couponEligible
                      ? `${appliedCoupon.code} (-${formatINR(discountAmount)})`
                      : `${appliedCoupon.code} (Add ${formatINR(couponShortfall)} more)`}
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-current hover:text-rose-600 p-0.5 cursor-pointer"
                    aria-label="Remove coupon"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="flex items-stretch gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase());
                      if (couponError) setCouponError('');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyCoupon();
                      }
                    }}
                    placeholder="ENTER PROMO CODE"
                    className="flex-1 min-w-0 h-10 px-3.5 rounded-xl bg-[#f7f7f4] border border-[#deded8] focus:border-[#068F8F] text-xs font-mono uppercase text-[#112340] outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={isValidatingCoupon}
                    className="h-10 px-4 rounded-xl bg-[#041a20] hover:bg-[#068F8F] text-white font-mono text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60 shrink-0"
                  >
                    {isValidatingCoupon ? '...' : 'Apply'}
                  </button>
                </div>
              )}
              {couponError && (
                <p className="text-[11px] text-red-600 font-mono mt-1.5 mb-0 flex items-center gap-1">
                  <AlertCircle size={12} /> {couponError}
                </p>
              )}
            </div>

            <div className="mt-5 pt-5 border-t border-[#ecece6] space-y-2.5 text-xs font-mono">
              <div className="flex items-center justify-between text-[#112340]">
                <span className="text-gray-500 font-bold uppercase tracking-wider">SUBTOTAL</span>
                <strong className="text-sm font-sans font-bold">{formatINR(subtotal)}</strong>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-600">
                  <span className="font-bold uppercase tracking-wider">
                    DISCOUNT ({appliedCoupon?.code})
                  </span>
                  <strong className="text-sm font-sans font-bold">
                    -{formatINR(discountAmount)}
                  </strong>
                </div>
              )}
              <div className="flex items-center justify-between text-[#112340]">
                <span className="text-gray-500 font-bold uppercase tracking-wider">SHIPPING</span>
                <span className="font-bold text-[#068F8F]">
                  {SHIPPING_CHARGE === 0 ? 'FREE' : formatINR(SHIPPING_CHARGE)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#112340]">
                <span className="text-gray-500 font-bold uppercase tracking-wider">PARCEL WEIGHT</span>
                <span className="font-semibold text-[#112340]">{estimatedWeightGrams}g</span>
              </div>
              <div className="flex items-center justify-between text-[#112340]">
                <span className="text-gray-500 font-bold uppercase tracking-wider">PAYMENT</span>
                <span className="font-bold text-[#112340]">Razorpay Prepaid</span>
              </div>
            </div>

            <div className="mt-5 pt-5 border-t border-[#ecece6] flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#112340]">
                ORDER TOTAL
              </span>
              <strong className="font-sans text-xl font-black text-[#112340]">
                {formatINR(payableTotal)}
              </strong>
            </div>

            <div className="mt-5 pt-4 border-t border-[#ecece6] flex items-center gap-2 text-[11px] font-mono text-gray-500">
              <ShieldCheck size={15} className="text-[#068F8F] shrink-0" />
              <span>100% genuine BLCK drop · Shipped via Delhivery Express</span>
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

      {/* Razorpay Dummy / Test Checkout Simulator Modal (Active when live keys are not in .env yet) */}
      {dummyRzpSession && (
        <div
          className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Razorpay Test Payment Gateway"
        >
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden border border-[#deded8]">
            <div className="bg-[#072654] text-white px-6 py-5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-sky-300 block">
                  Razorpay Test Gateway (Dummy Keys Active)
                </span>
                <h3 className="text-lg font-bold m-0 mt-0.5">BLCK Official Store</h3>
                <p className="text-xs text-white/75 font-mono m-0 mt-0.5">
                  Order Ref: {dummyRzpSession.razorpayOrderId}
                </p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono uppercase text-white/70 block">Payable</span>
                <strong className="text-xl font-black">{formatINR(dummyRzpSession.pricing.total)}</strong>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="rounded-xl bg-[#f7f7f4] border border-[#e5e5e0] p-4 text-xs font-mono space-y-1.5 text-[#112340]">
                <div>
                  <strong className="uppercase text-gray-500">Customer:</strong>{' '}
                  {currentUser?.firstName} {currentUser?.lastName} ({currentUser?.phone})
                </div>
                <div>
                  <strong className="uppercase text-gray-500">Deliver to:</strong>{' '}
                  {dummyRzpSession.activeAddress?.city}, {dummyRzpSession.activeAddress?.state} —{' '}
                  {dummyRzpSession.activeAddress?.pincode}
                </div>
                <div>
                  <strong className="uppercase text-gray-500">Weight:</strong>{' '}
                  {dummyRzpSession.totalWeightGrams}g · Prepaid
                </div>
              </div>

              <p className="text-xs text-gray-500 m-0 leading-relaxed">
                Replace <code className="bg-gray-100 px-1 py-0.5 rounded">RAZORPAY_KEY_ID</code> and{' '}
                <code className="bg-gray-100 px-1 py-0.5 rounded">RAZORPAY_KEY_SECRET</code> in backend{' '}
                <code className="bg-gray-100 px-1 py-0.5 rounded">.env</code> to open live Razorpay popup. Orders are saved <strong>only</strong> on payment success.
              </p>

              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleDummySuccess}
                  disabled={isVerifyingRzp}
                  className="h-12 w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isVerifyingRzp ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={15} />
                  )}
                  <span>
                    {isVerifyingRzp
                      ? 'Verifying & Confirming Order...'
                      : `Simulate Payment Success (${formatINR(dummyRzpSession.pricing.total)})`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleDummyFailure}
                  disabled={isVerifyingRzp}
                  className="h-11 w-full rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-60"
                >
                  Simulate Payment Failed / Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
