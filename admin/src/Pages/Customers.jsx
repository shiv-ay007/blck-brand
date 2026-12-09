import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Mail,
  Phone,
  MapPin,
  UserCheck,
  UserX,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  useGetCustomersQuery,
  useToggleCustomerStatusMutation,
} from '../store/api/customerApi.js';

const PAGE_SIZE = 10;

export default function Customers() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const queryParams = {
    page,
    limit: PAGE_SIZE,
    ...(filterType !== 'All' ? { filter: filterType } : {}),
    ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
  };

  const { data: customersRes, isLoading, isFetching, isError, refetch } =
    useGetCustomersQuery(queryParams);
  const [toggleStatus, { isLoading: isToggling }] = useToggleCustomerStatusMutation();

  const customers = useMemo(() => {
    const list = customersRes?.data || [];
    return list.map((c) => {
      const primaryAddr = c.shippingAddresses?.[0];
      const city = primaryAddr
        ? `${primaryAddr.city}${primaryAddr.state ? `, ${primaryAddr.state}` : ''}`
        : 'No address yet';
      return {
        ...c,
        id: c.customerId || c._id,
        city,
        addressCount: c.shippingAddresses?.length || 0,
        registeredDate: c.createdAt
          ? new Date(c.createdAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })
          : '—',
        ordersCount: c.totalOrders ?? 0,
        totalSpent: c.totalSpent ?? 0,
        hasOrdered: Boolean(c.activeBuyer),
      };
    });
  }, [customersRes]);

  const totalPages = customersRes?.totalPages || 1;
  const stats = customersRes?.stats || {
    totalRegistered: customersRes?.total ?? customers.length,
    activeBuyers: 0,
    leadsOnly: 0,
  };

  const handleFilterChange = (nextFilter) => {
    setFilterType(nextFilter);
    setPage(1);
  };

  const handleToggleActive = async (cust) => {
    try {
      const res = await toggleStatus(cust._id).unwrap();
      toast.success(res.message || 'Status updated');
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update status');
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#deded8]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#028f99]">
              USER DIRECTORY
            </span>
            <span className="text-neutral-300">/</span>
            <span className="text-xs font-mono font-semibold text-neutral-500 uppercase tracking-widest">
              PROFILES
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1.5 font-heading">
            CUSTOMER RECORDS
          </h1>
        </div>

        {/* Quick summary metrics */}
        <div className="flex items-center gap-2.5">
          <div className="bg-white border border-[#deded8] px-4 py-2 rounded-xl text-xs font-mono">
            Total: <strong className="text-neutral-900 font-bold">{stats.totalRegistered}</strong>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2 rounded-xl text-xs font-mono">
            Buyers: <strong className="font-bold">{stats.activeBuyers}</strong>
          </div>
          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-2 rounded-xl text-xs font-mono">
            Leads: <strong className="font-bold">{stats.leadsOnly}</strong>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#deded8] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            onClick={() => handleFilterChange('All')}
            className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider rounded-xl transition-all ${
              filterType === 'All' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-600 hover:bg-[#f7f7f4]'
            }`}
          >
            All Registered ({stats.totalRegistered})
          </button>
          <button
            onClick={() => handleFilterChange('Ordered')}
            className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider rounded-xl transition-all ${
              filterType === 'Ordered' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-600 hover:bg-[#f7f7f4]'
            }`}
          >
            Active Buyers ({stats.activeBuyers})
          </button>
          <button
            onClick={() => handleFilterChange('NoOrder')}
            className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider rounded-xl transition-all ${
              filterType === 'NoOrder' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-600 hover:bg-[#f7f7f4]'
            }`}
          >
            No Orders Yet ({stats.leadsOnly})
          </button>
        </div>

        <div className="relative min-w-[280px]">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by ID, name, email, phone, city..."
            className="w-full pl-10 pr-4 py-2 text-xs border border-[#deded8] rounded-xl focus:outline-none focus:ring-1 focus:ring-neutral-900 font-mono"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white border border-[#deded8] rounded-2xl shadow-xs overflow-hidden relative">
        {isFetching && !isLoading && (
          <div className="absolute top-3 right-4 z-10 flex items-center gap-1.5 text-[11px] font-mono text-neutral-400 bg-white/90 px-2.5 py-1 rounded-lg border border-[#deded8]">
            <Loader2 size={12} className="animate-spin" />
            <span>Updating...</span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f7f7f4] text-neutral-500 font-mono text-xs uppercase tracking-wider border-b border-[#deded8]">
              <tr>
                <th className="py-4 px-5">Customer ID</th>
                <th className="py-4 px-5">Name &amp; City</th>
                <th className="py-4 px-5">Contact Info</th>
                <th className="py-4 px-5">Registered Date</th>
                <th className="py-4 px-5">Orders Placed</th>
                <th className="py-4 px-5">Total Spent</th>
                <th className="py-4 px-5 text-center">Status</th>
                <th className="py-4 px-5 text-right">Account Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#deded8]/60">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-14 text-center text-neutral-500 font-mono text-sm">
                    <div className="inline-flex items-center gap-2">
                      <Loader2 size={16} className="animate-spin text-[#028f99]" />
                      <span>Loading customers...</span>
                    </div>
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center font-mono text-sm text-red-600">
                    Failed to load customers.{' '}
                    <button
                      type="button"
                      onClick={refetch}
                      className="underline font-bold cursor-pointer"
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : customers.length > 0 ? (
                customers.map((cust) => (
                  <tr key={cust._id || cust.id} className="hover:bg-[#f7f7f4]/60 transition-colors">
                    <td className="py-4 px-5 font-mono font-bold text-neutral-900 text-sm whitespace-nowrap">
                      {cust.id}
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-bold text-neutral-900 text-sm font-heading">{cust.name}</div>
                      <div className="text-xs text-neutral-500 font-mono flex items-center gap-1 mt-0.5">
                        <MapPin size={12} className="text-neutral-400" />
                        <span>
                          {cust.city}
                          {cust.addressCount > 1 ? ` (+${cust.addressCount - 1})` : ''}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <div className="text-neutral-800 flex items-center gap-2 font-mono text-xs">
                        <Mail size={13} className="text-neutral-400" />
                        <span>{cust.email}</span>
                      </div>
                      <div className="text-neutral-500 flex items-center gap-2 font-mono text-xs mt-1">
                        <Phone size={13} className="text-neutral-400" />
                        <span>{cust.phone}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5 font-mono text-xs text-neutral-600 whitespace-nowrap">
                      {cust.registeredDate}
                    </td>
                    <td className="py-4 px-5 font-mono font-bold text-neutral-900 text-sm whitespace-nowrap">
                      {cust.ordersCount} {cust.ordersCount === 1 ? 'order' : 'orders'}
                    </td>
                    <td className="py-4 px-5 font-mono font-bold text-neutral-900 text-sm whitespace-nowrap">
                      ₹{cust.totalSpent.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-5 text-center">
                      <button
                        type="button"
                        disabled={isToggling}
                        onClick={() => handleToggleActive(cust)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none cursor-pointer ${
                          cust.isActive ? 'bg-emerald-500' : 'bg-neutral-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                            cust.isActive ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      <div
                        className={`text-[10px] font-mono font-bold mt-1 ${
                          cust.isActive ? 'text-emerald-600' : 'text-neutral-400'
                        }`}
                      >
                        {cust.isActive ? 'Active' : 'Inactive'}
                      </div>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      {cust.hasOrdered ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-300">
                          <UserCheck size={13} />
                          <span>Active Buyer</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-300">
                          <UserX size={13} />
                          <span>No Orders Yet</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-400 font-mono text-sm">
                    No customers found matching the search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Backend Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#deded8] bg-[#f7f7f4]">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 hover:bg-neutral-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-xs font-mono font-bold transition-all ${
                    p === page ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider text-neutral-600 hover:bg-neutral-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
