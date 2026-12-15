import {
  Layers,
  Package,
  ShoppingBag,
  CreditCard,
  Tag,
  Users,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useGetDashboardStatsQuery } from '../store/api/dashboardApi.js';

const PIE_COLORS = ['#028f99', '#f59e0b', '#94a3b8'];

export default function Dashboard() {
  const { data: res, isLoading, isError, refetch } = useGetDashboardStatsQuery();
  const stats = res?.data;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-28 gap-3 text-neutral-500 font-mono text-xs uppercase tracking-widest">
        <Loader2 size={20} className="animate-spin text-[#028f99]" />
        <span>Loading dashboard...</span>
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="py-20 text-center space-y-3 font-mono text-sm text-rose-600">
        <p>Failed to load dashboard stats.</p>
        <button
          type="button"
          onClick={refetch}
          className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs uppercase cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const cards = [
    {
      title: 'Categories',
      total: stats.categories?.total ?? 0,
      sub: `Active: ${stats.categories?.active ?? 0} · Inactive: ${stats.categories?.inactive ?? 0}`,
      icon: Layers,
      accent: 'text-[#028f99] bg-[#028f99]/10',
    },
    {
      title: 'Products',
      total: stats.products?.total ?? 0,
      sub: `Active: ${stats.products?.active ?? 0} · Low Stock: ${stats.products?.lowStock ?? 0}`,
      icon: Package,
      accent: 'text-indigo-600 bg-indigo-50',
    },
    {
      title: 'Orders',
      total: stats.orders?.total ?? 0,
      sub: `Revenue: ₹${(stats.orders?.revenue ?? 0).toLocaleString('en-IN')}`,
      icon: ShoppingBag,
      accent: 'text-emerald-600 bg-emerald-50',
    },
    {
      title: 'Payments',
      total: stats.payments?.total ?? 0,
      sub: `Paid: ₹${(stats.payments?.paidAmount ?? 0).toLocaleString('en-IN')}`,
      icon: CreditCard,
      accent: 'text-amber-600 bg-amber-50',
    },
    {
      title: 'Active Coupons',
      total: stats.discounts?.active ?? 0,
      sub: `Total: ${stats.discounts?.total ?? 0} · Inactive: ${stats.discounts?.inactive ?? 0}`,
      icon: Tag,
      accent: 'text-rose-600 bg-rose-50',
    },
    {
      title: 'Total Users',
      total: stats.customers?.total ?? 0,
      sub: `Active: ${stats.customers?.active ?? 0} · Buyers: ${stats.customers?.activeBuyers ?? 0}`,
      icon: Users,
      accent: 'text-sky-600 bg-sky-50',
    },
  ];

  const categoryChart = stats.charts?.categoryDistribution || [];
  const inventoryChart = stats.charts?.inventoryOverview || [];
  const recentCustomers = stats.recentCustomers || [];

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#deded8]">
        <div>
          <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#028f99]">
            OVERVIEW
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight mt-1 font-heading">
            ADMIN DASHBOARD
          </h1>
        </div>

        <button
          type="button"
          onClick={refetch}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#deded8] bg-white hover:bg-[#f7f7f4] text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white border border-[#deded8] rounded-2xl p-5 shadow-xs flex items-start justify-between gap-4"
            >
              <div>
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                  {card.title}
                </div>
                <div className="text-3xl font-extrabold text-neutral-900 font-heading mt-1.5">
                  {card.total}
                </div>
                <div className="text-xs font-mono text-neutral-500 mt-1.5">{card.sub}</div>
              </div>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.accent}`}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#deded8] rounded-2xl p-6 shadow-xs">
          <h2 className="font-heading font-bold text-base text-neutral-900 uppercase tracking-tight mb-4">
            Products by Category
          </h2>
          {categoryChart.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChart}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#028f99" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-xs font-mono text-neutral-400">
              No category product data yet.
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#deded8] rounded-2xl p-6 shadow-xs">
          <h2 className="font-heading font-bold text-base text-neutral-900 uppercase tracking-tight mb-4">
            Inventory Health
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={inventoryChart}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={4}
                >
                  {inventoryChart.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-2 text-xs font-mono">
            {inventoryChart.map((entry, idx) => (
              <div key={entry.name} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                />
                <span>
                  {entry.name}: <strong>{entry.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Customers */}
      <div className="bg-white border border-[#deded8] rounded-2xl shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-[#deded8] flex items-center justify-between">
          <h2 className="font-heading font-bold text-base text-neutral-900 uppercase tracking-tight m-0">
            Recent Customers
          </h2>
          {stats.products?.lowStock > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
              <AlertTriangle size={13} /> {stats.products.lowStock} Low Stock Products
            </span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f7f7f4] text-neutral-500 font-mono text-xs uppercase border-b border-[#deded8]">
              <tr>
                <th className="py-3 px-5">Customer ID</th>
                <th className="py-3 px-5">Name</th>
                <th className="py-3 px-5">Email</th>
                <th className="py-3 px-5">Phone</th>
                <th className="py-3 px-5 text-right">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#deded8]/60">
              {recentCustomers.length > 0 ? (
                recentCustomers.map((c) => (
                  <tr key={c._id} className="hover:bg-[#f7f7f4]/60">
                    <td className="py-3 px-5 font-mono font-bold text-xs">{c.customerId}</td>
                    <td className="py-3 px-5 font-semibold">{c.name}</td>
                    <td className="py-3 px-5 font-mono text-xs text-neutral-600">{c.email}</td>
                    <td className="py-3 px-5 font-mono text-xs text-neutral-600">{c.phone}</td>
                    <td className="py-3 px-5 font-mono text-xs text-neutral-500 text-right">
                      {c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN') : '—'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-10 text-center font-mono text-xs text-neutral-400">
                    No customers registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
