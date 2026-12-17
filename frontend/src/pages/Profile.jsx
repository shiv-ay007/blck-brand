import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Plus,
  Trash2,
  LogOut,
  ShoppingBag,
  IndianRupee,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Edit3,
  Truck,
  History,
} from 'lucide-react';
import toast from 'react-hot-toast';
import CustomerOrdersSection from '../components/profile/CustomerOrdersSection.jsx';
import {
  selectCurrentUser,
  selectIsUserAuthenticated,
  setCredentials,
  updateUser,
  logoutUser,
} from '../store/authSlice.js';
import {
  useLoginCustomerMutation,
  useSaveCustomerMutation,
  useGetCustomerProfileQuery,
  useUpdateCustomerProfileMutation,
  useAddShippingAddressMutation,
  useDeleteShippingAddressMutation,
} from '../store/api/customerApi.js';
import { isValidIndianPincode, lookupIndianPincode } from '../utils/pincodeLookup.js';
import { formatINR } from '../utils/currency.js';
import SeoHead from '../components/seo/SeoHead.jsx';

export default function Profile() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsUserAuthenticated);
  const currentUser = useSelector(selectCurrentUser);

  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'history' | 'account'
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [loginForm, setLoginForm] = useState({ email: '', phone: '' });
  const [registerForm, setRegisterForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
  });

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [pinLoading, setPinLoading] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    pincode: '',
    city: '',
    state: '',
    address: '',
    apartment: '',
    country: 'India',
    isDefault: false,
  });

  const [loginCustomer, { isLoading: isLoggingIn }] = useLoginCustomerMutation();
  const [saveCustomer, { isLoading: isRegistering }] = useSaveCustomerMutation();
  const [updateCustomerProfile, { isLoading: isUpdatingProfile }] = useUpdateCustomerProfileMutation();
  const [addShippingAddress, { isLoading: isAddingAddr }] = useAddShippingAddressMutation();
  const [deleteShippingAddress, { isLoading: isDeletingAddr }] = useDeleteShippingAddressMutation();

  const { data: profileRes } = useGetCustomerProfileQuery(undefined, {
    skip: !isAuthenticated,
  });

  useEffect(() => {
    if (profileRes?.data) {
      dispatch(updateUser(profileRes.data));
    }
  }, [profileRes, dispatch]);

  useEffect(() => {
    if (currentUser) {
      setProfileForm({
        firstName: currentUser.firstName || '',
        lastName: currentUser.lastName || '',
        phone: currentUser.phone || '',
      });
    }
  }, [currentUser]);

  // PIN auto-fill for new address form
  useEffect(() => {
    const pin = addrForm.pincode.trim();
    if (!isValidIndianPincode(pin)) return undefined;

    let cancelled = false;
    setPinLoading(true);
    lookupIndianPincode(pin).then((res) => {
      if (cancelled) return;
      setPinLoading(false);
      if (res) {
        setAddrForm((prev) => ({
          ...prev,
          city: res.district === 'All India Serviceable Zone' ? prev.city : res.district,
          state: res.state === 'India' ? prev.state : res.state,
        }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [addrForm.pincode]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginForm.email.trim() || !loginForm.phone.trim()) {
      toast.error('Please enter both email and phone number');
      return;
    }
    try {
      const res = await loginCustomer(loginForm).unwrap();
      dispatch(setCredentials(res.data));
      toast.success(`Welcome back, ${res.data.user.firstName}!`);
    } catch (err) {
      toast.error(err?.data?.message || 'Login failed');
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (
      !registerForm.firstName.trim() ||
      !registerForm.lastName.trim() ||
      !registerForm.email.trim() ||
      !registerForm.phone.trim()
    ) {
      toast.error('Please fill all required fields');
      return;
    }
    try {
      const res = await saveCustomer(registerForm).unwrap();
      dispatch(setCredentials(res.data));
      toast.success(`Welcome to BLCK, ${res.data.user.firstName}!`);
    } catch (err) {
      toast.error(err?.data?.message || 'Could not create account');
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await updateCustomerProfile(profileForm).unwrap();
      dispatch(updateUser(res.data));
      setEditingProfile(false);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err?.data?.message || 'Update failed');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (
      !isValidIndianPincode(addrForm.pincode) ||
      !addrForm.city.trim() ||
      !addrForm.state.trim() ||
      !addrForm.address.trim()
    ) {
      toast.error('Please fill valid PIN code, city, state, and street address');
      return;
    }
    try {
      const res = await addShippingAddress(addrForm).unwrap();
      dispatch(updateUser(res.data));
      setShowAddressForm(false);
      setAddrForm({
        label: 'Home',
        pincode: '',
        city: '',
        state: '',
        address: '',
        apartment: '',
        country: 'India',
        isDefault: false,
      });
      toast.success('Shipping address saved');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not add address');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const res = await deleteShippingAddress(addressId).unwrap();
      dispatch(updateUser(res.data));
      toast.success('Address removed');
    } catch (err) {
      toast.error(err?.data?.message || 'Could not remove address');
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    toast.success('Signed out');
  };

  const inputClass =
    'w-full h-11 px-3.5 rounded-xl bg-[#f7f7f4] border border-[#d6d6d0] focus:border-[#068F8F] focus:bg-white text-sm text-[#112340] placeholder:text-gray-400 outline-none transition-colors';

  if (!isAuthenticated || !currentUser) {
    return (
      <section className="w-[min(100%-32px,1380px)] sm:w-[min(100%-92px,1380px)] mx-auto pt-[110px] sm:pt-[124px] pb-24 min-h-[75vh]">
        <SeoHead
          title="Member Account Sign In | BLCK Official"
          description="Sign in to view your BLCK orders and saved delivery addresses."
          canonicalPath="/profile"
          robots="noindex, nofollow"
        />
        <div className="max-w-lg mx-auto">
          <div className="mb-8 text-center">
            <span className="inline-block font-mono text-[11px] font-bold tracking-[0.16em] uppercase text-[#068F8F] mb-2">
              BLCK MEMBER ACCESS
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-[#112340] m-0">
              {authMode === 'login' ? 'SIGN IN.' : 'CREATE ACCOUNT.'}
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              {authMode === 'login'
                ? 'Access your saved shipping addresses and order profile.'
                : 'Register once for faster checkout and saved addresses.'}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#e5e5e0] p-6 sm:p-8 shadow-sm">
            {/* Mode Toggle */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#f7f7f4] border border-[#e5e5e0] mb-6">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`py-2.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  authMode === 'login'
                    ? 'bg-[#041a20] text-white shadow-xs'
                    : 'text-[#112340] hover:bg-white/60'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`py-2.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  authMode === 'register'
                    ? 'bg-[#041a20] text-white shadow-xs'
                    : 'text-[#112340] hover:bg-white/60'
                }`}
              >
                New Account
              </button>
            </div>

            {authMode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                    Email Address *
                  </span>
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@example.com"
                    className={inputClass}
                    required
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                    Registered Phone Number *
                  </span>
                  <input
                    type="tel"
                    value={loginForm.phone}
                    onChange={(e) => setLoginForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className={inputClass}
                    required
                  />
                </label>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full h-12 rounded-xl bg-[#041a20] hover:bg-[#068F8F] text-white font-mono text-xs font-bold uppercase tracking-widest transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                >
                  {isLoggingIn && <Loader2 size={15} className="animate-spin" />}
                  <span>{isLoggingIn ? 'SIGNING IN...' : 'SIGN IN TO PROFILE'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                      First Name *
                    </span>
                    <input
                      value={registerForm.firstName}
                      onChange={(e) => setRegisterForm((p) => ({ ...p, firstName: e.target.value }))}
                      placeholder="Aarav"
                      className={inputClass}
                      required
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                      Last Name *
                    </span>
                    <input
                      value={registerForm.lastName}
                      onChange={(e) => setRegisterForm((p) => ({ ...p, lastName: e.target.value }))}
                      placeholder="Sharma"
                      className={inputClass}
                      required
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                    Email Address *
                  </span>
                  <input
                    type="email"
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@example.com"
                    className={inputClass}
                    required
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#112340]">
                    Phone Number *
                  </span>
                  <input
                    type="tel"
                    value={registerForm.phone}
                    onChange={(e) => setRegisterForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className={inputClass}
                    required
                  />
                </label>

                <button
                  type="submit"
                  disabled={isRegistering}
                  className="w-full h-12 rounded-xl bg-[#041a20] hover:bg-[#068F8F] text-white font-mono text-xs font-bold uppercase tracking-widest transition-all cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
                >
                  {isRegistering && <Loader2 size={15} className="animate-spin" />}
                  <span>{isRegistering ? 'CREATING...' : 'CREATE ACCOUNT'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    );
  }

  const addresses = currentUser.shippingAddresses || [];

  return (
    <section className="w-[min(100%-32px,1380px)] sm:w-[min(100%-92px,1380px)] mx-auto pt-[110px] sm:pt-[124px] pb-24 min-h-[75vh]">
      <SeoHead
        title="My Account & Orders | BLCK Official"
        description="Manage your BLCK orders, shipment tracking, and saved addresses."
        canonicalPath="/profile"
        robots="noindex, nofollow"
      />
      {/* Page Header */}
      <div className="pb-6 sm:pb-8 border-b border-[#deded8] mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <span className="inline-block font-mono text-[11px] font-bold tracking-[0.16em] uppercase text-[#068F8F]">
              {currentUser.customerId || 'MEMBER'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
              {currentUser.activeBuyer ? 'Active Buyer' : 'Verified Member'}
            </span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold leading-none tracking-tight text-[#112340] m-0">
            WELCOME, {currentUser.firstName?.toUpperCase()}.
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/shop"
            className="h-10 px-4 rounded-xl border border-[#deded8] bg-white hover:border-[#068F8F] font-mono text-xs font-bold uppercase tracking-wider text-[#112340] inline-flex items-center gap-2 no-underline transition-colors"
          >
            <ShoppingBag size={14} /> Shop Drops
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="h-10 px-4 rounded-xl bg-[#041a20] hover:bg-red-600 text-white font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </div>

      {/* Section Tabs: Active Orders / Order History / Account & Addresses */}
      <div className="flex flex-wrap items-center gap-2.5 mb-8">
        <button
          type="button"
          onClick={() => setActiveTab('active')}
          className={`h-11 px-5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-all cursor-pointer border ${
            activeTab === 'active'
              ? 'bg-[#041a20] text-white border-[#041a20] shadow-xs'
              : 'bg-white text-[#112340] border-[#deded8] hover:border-[#068F8F]'
          }`}
        >
          <Truck size={15} className={activeTab === 'active' ? 'text-[#7CC5BE]' : 'text-[#068F8F]'} />
          <span>Active Orders</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`h-11 px-5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-all cursor-pointer border ${
            activeTab === 'history'
              ? 'bg-[#041a20] text-white border-[#041a20] shadow-xs'
              : 'bg-white text-[#112340] border-[#deded8] hover:border-[#068F8F]'
          }`}
        >
          <History size={15} className={activeTab === 'history' ? 'text-[#7CC5BE]' : 'text-[#068F8F]'} />
          <span>Order History</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('account')}
          className={`h-11 px-5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-all cursor-pointer border ${
            activeTab === 'account'
              ? 'bg-[#041a20] text-white border-[#041a20] shadow-xs'
              : 'bg-white text-[#112340] border-[#deded8] hover:border-[#068F8F]'
          }`}
        >
          <User size={15} className={activeTab === 'account' ? 'text-[#7CC5BE]' : 'text-[#068F8F]'} />
          <span>Account &amp; Addresses ({addresses.length})</span>
        </button>
      </div>

      {activeTab === 'active' ? (
        <CustomerOrdersSection mode="active" />
      ) : activeTab === 'history' ? (
        <CustomerOrdersSection mode="history" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Account Info + Stats */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-white border border-[#e5e5e0] p-6 shadow-2xs">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#ecece6]">
              <h2 className="font-serif text-xl font-bold text-[#112340] m-0 flex items-center gap-2">
                <User size={18} className="text-[#068F8F]" /> Profile Details
              </h2>
              <button
                type="button"
                onClick={() => setEditingProfile((v) => !v)}
                className="text-xs font-mono font-bold text-[#068F8F] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Edit3 size={13} /> {editingProfile ? 'Cancel' : 'Edit'}
              </button>
            </div>

            {editingProfile ? (
              <form onSubmit={handleProfileUpdate} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={profileForm.firstName}
                    onChange={(e) => setProfileForm((p) => ({ ...p, firstName: e.target.value }))}
                    placeholder="First Name"
                    className={inputClass}
                    required
                  />
                  <input
                    value={profileForm.lastName}
                    onChange={(e) => setProfileForm((p) => ({ ...p, lastName: e.target.value }))}
                    placeholder="Last Name"
                    className={inputClass}
                    required
                  />
                </div>
                <input
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="Phone"
                  className={inputClass}
                  required
                />
                <button
                  type="submit"
                  disabled={isUpdatingProfile}
                  className="w-full h-10 rounded-xl bg-[#041a20] hover:bg-[#068F8F] text-white font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {isUpdatingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between py-1.5 border-b border-[#f4f4ef]">
                  <span className="font-mono text-xs text-gray-500 uppercase">Customer ID</span>
                  <span className="font-mono font-bold text-[#112340]">{currentUser.customerId}</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[#f4f4ef]">
                  <span className="font-mono text-xs text-gray-500 uppercase">Full Name</span>
                  <span className="font-semibold text-[#112340]">{currentUser.name}</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[#f4f4ef]">
                  <span className="font-mono text-xs text-gray-500 uppercase flex items-center gap-1.5">
                    <Mail size={13} /> Email
                  </span>
                  <span className="font-mono text-xs text-[#112340]">{currentUser.email}</span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="font-mono text-xs text-gray-500 uppercase flex items-center gap-1.5">
                    <Phone size={13} /> Phone
                  </span>
                  <span className="font-mono text-xs text-[#112340]">{currentUser.phone}</span>
                </div>
              </div>
            )}
          </div>

          {/* E-commerce Summary */}
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white border border-[#e5e5e0] p-5 shadow-2xs">
              <div className="flex items-center gap-2 text-xs font-mono text-gray-500 uppercase mb-1">
                <ShoppingBag size={14} className="text-[#068F8F]" /> Total Orders
              </div>
              <div className="font-serif text-3xl font-bold text-[#112340]">
                {currentUser.totalOrders ?? 0}
              </div>
            </div>
            <div className="rounded-2xl bg-white border border-[#e5e5e0] p-5 shadow-2xs">
              <div className="flex items-center gap-2 text-xs font-mono text-gray-500 uppercase mb-1">
                <IndianRupee size={14} className="text-[#068F8F]" /> Total Spent
              </div>
              <div className="font-serif text-3xl font-bold text-[#112340]">
                {formatINR(currentUser.totalSpent ?? 0)}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#041a20] text-white p-5 flex items-center gap-3">
            <ShieldCheck size={20} className="text-[#7CC5BE] shrink-0" />
            <p className="text-xs font-mono text-white/80 m-0">
              Your saved addresses appear automatically at checkout for 1-click selection.
            </p>
          </div>
        </div>

        {/* Right: Shipping Addresses */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#e5e5e0] p-6 sm:p-7 shadow-2xs">
          <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#ecece6]">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#112340] m-0 flex items-center gap-2">
              <MapPin size={19} className="text-[#068F8F]" /> Saved Shipping Addresses ({addresses.length})
            </h2>
            <button
              type="button"
              onClick={() => setShowAddressForm((v) => !v)}
              className="h-9 px-3.5 rounded-xl bg-[#041a20] hover:bg-[#068F8F] text-white font-mono text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus size={14} /> {showAddressForm ? 'Close' : 'Add Address'}
            </button>
          </div>

          {showAddressForm && (
            <form
              onSubmit={handleAddAddress}
              className="mb-6 p-5 rounded-xl bg-[#f7f7f4] border border-[#deded8] space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-mono font-bold uppercase text-[#112340]">Label</span>
                  <select
                    value={addrForm.label}
                    onChange={(e) => setAddrForm((p) => ({ ...p, label: e.target.value }))}
                    className={inputClass}
                  >
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                    <option value="Other">Other</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-mono font-bold uppercase text-[#112340]">PIN Code *</span>
                  <div className="relative">
                    <input
                      value={addrForm.pincode}
                      onChange={(e) =>
                        setAddrForm((p) => ({
                          ...p,
                          pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                        }))
                      }
                      placeholder="110001"
                      className={inputClass}
                      required
                    />
                    {pinLoading && (
                      <Loader2 size={14} className="animate-spin text-[#068F8F] absolute right-3 top-3.5" />
                    )}
                  </div>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-mono font-bold uppercase text-[#112340]">City *</span>
                  <input
                    value={addrForm.city}
                    onChange={(e) => setAddrForm((p) => ({ ...p, city: e.target.value }))}
                    placeholder="City"
                    className={inputClass}
                    required
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-mono font-bold uppercase text-[#112340]">State *</span>
                  <input
                    value={addrForm.state}
                    onChange={(e) => setAddrForm((p) => ({ ...p, state: e.target.value }))}
                    placeholder="State"
                    className={inputClass}
                    required
                  />
                </label>
              </div>

              <input
                value={addrForm.address}
                onChange={(e) => setAddrForm((p) => ({ ...p, address: e.target.value }))}
                placeholder="House / Flat No., Building, Street, Locality *"
                className={inputClass}
                required
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <input
                  value={addrForm.apartment}
                  onChange={(e) => setAddrForm((p) => ({ ...p, apartment: e.target.value }))}
                  placeholder="Landmark / Apartment (Optional)"
                  className={`${inputClass} sm:max-w-xs`}
                />
                <button
                  type="submit"
                  disabled={isAddingAddr}
                  className="h-11 px-5 rounded-xl bg-[#068F8F] hover:bg-[#041a20] text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
                >
                  {isAddingAddr ? 'Saving...' : 'Save Address'}
                </button>
              </div>
            </form>
          )}

          {addresses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <div
                  key={addr._id}
                  className="rounded-xl border border-[#deded8] bg-[#f7f7f4]/60 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-[#041a20] text-white">
                        {addr.label || 'Home'}
                      </span>
                      {addr.isDefault && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-[#068F8F]">
                          <CheckCircle2 size={12} /> Default
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#112340] m-0">{addr.address}</p>
                    {addr.apartment && (
                      <p className="text-xs text-gray-500 mt-0.5 mb-0">{addr.apartment}</p>
                    )}
                    <p className="text-xs font-mono text-gray-600 mt-1.5 mb-0">
                      {addr.city}, {addr.state} — {addr.pincode}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#e5e5e0] flex justify-end">
                    <button
                      type="button"
                      disabled={isDeletingAddr}
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="text-xs font-mono text-red-600 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center border border-dashed border-[#deded8] rounded-xl">
              <MapPin size={26} className="mx-auto text-gray-400 mb-2" />
              <p className="text-sm font-mono text-gray-500 m-0">
                No shipping addresses saved yet. Add one above or at checkout!
              </p>
            </div>
          )}
        </div>
      </div>
      )}
    </section>
  );
}
