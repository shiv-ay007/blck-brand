import { createSlice } from '@reduxjs/toolkit';
import {
  initialOrders,
  initialCustomers,
  initialPayments,
  initialEnquiries,
  initialSettings,
  initialDiscounts,
  initialShipments,
  initialReturns,
} from '../data/mockData.js';

const loadFromStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
};

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    orders: loadFromStorage('blck_admin_orders', initialOrders),
    customers: loadFromStorage('blck_admin_customers', initialCustomers),
    payments: loadFromStorage('blck_admin_payments', initialPayments),
    enquiries: loadFromStorage('blck_admin_enquiries', initialEnquiries),
    settings: loadFromStorage('blck_admin_settings', initialSettings),
    discounts: loadFromStorage('blck_admin_discounts', initialDiscounts),
    shipments: loadFromStorage('blck_admin_shipments', initialShipments),
    returns: loadFromStorage('blck_admin_returns', initialReturns),
  },
  reducers: {
    updateOrderStatus(state, { payload: { orderId, status } }) {
      state.orders = state.orders.map((o) =>
        o.id === orderId ? { ...o, orderStatus: status } : o
      );
      saveToStorage('blck_admin_orders', state.orders);
    },
    updateEnquiryStatus(state, { payload: { enquiryId, status } }) {
      state.enquiries = state.enquiries.map((e) =>
        e.id === enquiryId ? { ...e, status } : e
      );
      saveToStorage('blck_admin_enquiries', state.enquiries);
    },
    updateStoreSettings(state, { payload }) {
      state.settings = payload;
      saveToStorage('blck_admin_settings', state.settings);
    },
    addDiscount(state, { payload }) {
      const item = {
        ...payload,
        id: `DISC-0${state.discounts.length + 1}`,
        usedCount: 0,
        status: 'Active',
      };
      state.discounts = [item, ...state.discounts];
      saveToStorage('blck_admin_discounts', state.discounts);
    },
    deleteDiscount(state, { payload: id }) {
      state.discounts = state.discounts.filter((d) => d.id !== id);
      saveToStorage('blck_admin_discounts', state.discounts);
    },
    createShippingLabel(state, { payload: shipmentId }) {
      state.shipments = state.shipments.map((s) =>
        s.id === shipmentId
          ? { ...s, labelStatus: 'Created', deliveryStatus: 'In Transit', lastSync: 'Just now' }
          : s
      );
      saveToStorage('blck_admin_shipments', state.shipments);
    },
    syncCourierTracking(state) {
      state.shipments = state.shipments.map((s) => ({ ...s, lastSync: 'Just now' }));
      saveToStorage('blck_admin_shipments', state.shipments);
    },
    updateReturnStatus(state, { payload: { returnId, status } }) {
      state.returns = state.returns.map((r) =>
        r.id === returnId ? { ...r, status } : r
      );
      saveToStorage('blck_admin_returns', state.returns);
    },
  },
});

export const {
  updateOrderStatus,
  updateEnquiryStatus,
  updateStoreSettings,
  addDiscount,
  deleteDiscount,
  createShippingLabel,
  syncCourierTracking,
  updateReturnStatus,
} = adminSlice.actions;

export default adminSlice.reducer;

export const selectOrders = (state) => state.admin.orders;
export const selectCustomers = (state) => state.admin.customers;
export const selectPayments = (state) => state.admin.payments;
export const selectEnquiries = (state) => state.admin.enquiries;
export const selectSettings = (state) => state.admin.settings;
export const selectDiscounts = (state) => state.admin.discounts;
export const selectShipments = (state) => state.admin.shipments;
export const selectReturns = (state) => state.admin.returns;
