import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign, ShoppingBag, Clock, AlertTriangle, Package,
  ArrowRight, RefreshCw, Plus, Users, Truck, ShieldCheck,
} from 'lucide-react';
import { getAdminOverview, getAdminOrders } from '../../services/adminService';
import { formatPrice, formatDate } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const AdminOverviewPage = () => {
  const { profile } = useAuth();
  const [overview, setOverview] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const [ovRes, ordRes] = await Promise.all([
      getAdminOverview(),
      getAdminOrders({ limit: 8 }),
    ]);

    setOverview(ovRes.data || {});
    setRecentOrders((ordRes.data || []).slice(0, 6));
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-charcoal border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs uppercase tracking-wider-brand text-muted-text">Loading store metrics...</p>
        </div>
      </div>
    );
  }

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = (profile?.full_name || profile?.username || 'Admin').split(' ')[0];
  const todayStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const totalOrders = overview?.totalOrders || 0;
  const pendingOrders = overview?.pendingOrders || 0;
  const fulfilledOrders = Math.max(0, totalOrders - pendingOrders);
  const fulfillmentRate = totalOrders > 0 ? Math.round((fulfilledOrders / totalOrders) * 100) : 0;

  const publishedCount = overview?.publishedCount || 0;
  const catalogSize = overview?.catalogSize || 0;
  const catalogRate = catalogSize > 0 ? Math.round((publishedCount / catalogSize) * 100) : 100;

  const kpis = [
    {
      label: 'Paid Revenue',
      value: formatPrice(overview?.totalPaidRevenue || 0),
      subtitle: 'Confirmed payments',
      icon: DollarSign,
      accent: '#10B981',
      iconClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      to: '/admin/orders',
    },
    {
      label: 'Total Orders',
      value: totalOrders,
      subtitle: `${fulfilledOrders} processed`,
      icon: ShoppingBag,
      accent: '#3B82F6',
      iconClass: 'text-blue-700 bg-blue-50 border-blue-200',
      to: '/admin/orders',
    },
    {
      label: 'Pending Dispatch',
      value: pendingOrders,
      subtitle: 'Awaiting fulfillment',
      icon: Clock,
      accent: '#F59E0B',
      iconClass: 'text-amber-700 bg-amber-50 border-amber-200',
      to: '/admin/orders',
    },
    {
      label: 'Low Stock Alerts',
      value: overview?.lowStockCount || 0,
      subtitle: 'Items need restock',
      icon: AlertTriangle,
      accent: '#EF4444',
      iconClass: 'text-rose-700 bg-rose-50 border-rose-200',
      to: '/admin/inventory',
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ─── Welcome Banner ────────────────────────────────────────────────── */}
      <div className="bg-white border border-[#E7E3DA] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#777B62]">
            {todayStr}
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal mt-1">
            {greeting}, {firstName}
          </h1>
          <p className="text-xs sm:text-sm text-muted-text mt-1">
            Here is your HILAARA commerce performance, order queue, and stock status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={loadData} className="gap-1.5 rounded-xl">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </Button>
          <Link to="/admin/orders">
            <Button variant="outline" size="sm" className="gap-1.5 rounded-xl">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Orders</span>
            </Button>
          </Link>
          <Link to="/admin/products">
            <Button variant="primary" size="sm" className="gap-1.5 rounded-xl">
              <Plus className="w-3.5 h-3.5" />
              <span>Manage Products</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* ─── 4 KPI Cards (2x2 on mobile, 4-col on desktop) ─────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link key={kpi.label} to={kpi.to} className="block group">
              <div className="relative overflow-hidden bg-white border border-[#E7E3DA] rounded-2xl p-4 sm:p-5 shadow-xs h-full flex flex-col justify-between gap-3 group-hover:border-charcoal/40 group-hover:shadow-soft transition-all">
                <div
                  className="absolute top-0 inset-x-0 h-[3px]"
                  style={{ backgroundColor: kpi.accent }}
                />

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-muted-text">
                    {kpi.label}
                  </span>
                  <div className={`p-2 rounded-xl border shrink-0 ${kpi.iconClass}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <div>
                  <span className="font-serif text-2xl sm:text-3xl font-bold text-charcoal block leading-none">
                    {kpi.value}
                  </span>
                  <p className="text-[11px] text-muted-text mt-1.5">{kpi.subtitle}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* ─── Quick Management Shortcuts ────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/admin/products', label: 'Catalog', sub: `${publishedCount} published items`, icon: Package },
          { to: '/admin/orders', label: 'Orders Queue', sub: `${pendingOrders} pending`, icon: ShoppingBag },
          { to: '/admin/customers', label: 'Customers', sub: 'Accounts & history', icon: Users },
          { to: '/admin/shipping', label: 'Shipping Zones', sub: '18 Somali regions', icon: Truck },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="bg-white border border-[#E7E3DA] rounded-2xl px-4 py-3.5 hover:border-charcoal/40 transition-all flex items-center justify-between gap-3 shadow-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#F5F4F0] text-charcoal flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-charcoal truncate">{item.label}</p>
                  <p className="text-[11px] text-muted-text truncate">{item.sub}</p>
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-muted-text shrink-0" />
            </Link>
          );
        })}
      </div>

      {/* ─── Main Content: Recent Orders + Store Health ────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Orders (2 cols) */}
        <div className="lg:col-span-2 bg-white border border-[#E7E3DA] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7E3DA]">
            <div>
              <h2 className="font-serif text-lg font-semibold text-charcoal">Recent Orders</h2>
              <p className="text-xs text-muted-text">Latest customer checkouts across Somalia</p>
            </div>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#777B62] hover:text-charcoal transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-10 text-center text-muted-text text-xs space-y-2">
              <ShoppingBag className="w-8 h-8 text-muted-text/40 mx-auto" />
              <p className="font-medium text-charcoal">No orders placed yet</p>
              <p>New orders from the storefront will appear here automatically.</p>
            </div>
          ) : (
            <>
              {/* Mobile Order Cards */}
              <div className="space-y-2.5 sm:hidden">
                {recentOrders.map((ord) => (
                  <Link
                    key={ord.id}
                    to="/admin/orders"
                    className="block rounded-xl border border-[#E7E3DA] bg-[#FAF9F6] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-charcoal">{ord.order_number}</span>
                      <Badge
                        variant={
                          ord.order_status === 'confirmed' || ord.order_status === 'delivered'
                            ? 'olive'
                            : 'charcoal'
                        }
                        size="xs"
                      >
                        {ord.order_status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-charcoal font-medium">{ord.customer_name}</span>
                      <span className="font-semibold text-charcoal">{formatPrice(ord.total_amount)}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-muted-text">
                      <span>{ord.shipping_city}</span>
                      <span className="capitalize">{ord.payment_method?.replace(/_/g, ' ')}</span>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E7E3DA] text-[10px] uppercase tracking-wider text-muted-text">
                      <th className="pb-2.5 font-semibold">Order</th>
                      <th className="pb-2.5 font-semibold">Customer</th>
                      <th className="pb-2.5 font-semibold">Amount</th>
                      <th className="pb-2.5 font-semibold">Payment</th>
                      <th className="pb-2.5 font-semibold">Date</th>
                      <th className="pb-2.5 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EDE6]">
                    {recentOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-[#FAF9F6] transition">
                        <td className="py-3 font-mono font-semibold text-charcoal">
                          <Link to="/admin/orders" className="hover:text-[#777B62] underline underline-offset-2">
                            {ord.order_number}
                          </Link>
                        </td>
                        <td className="py-3 text-muted-text">
                          <span className="font-medium text-charcoal block">{ord.customer_name}</span>
                          <span className="text-[10px]">{ord.shipping_city}</span>
                        </td>
                        <td className="py-3 font-semibold text-charcoal">
                          {formatPrice(ord.total_amount)}
                        </td>
                        <td className="py-3">
                          <span className="capitalize text-[11px] font-medium text-muted-text">
                            {ord.payment_method?.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="py-3 text-[11px] text-muted-text">
                          {formatDate(ord.created_at)}
                        </td>
                        <td className="py-3 text-right">
                          <Badge
                            variant={
                              ord.order_status === 'confirmed' || ord.order_status === 'delivered'
                                ? 'olive'
                                : 'charcoal'
                            }
                            size="xs"
                          >
                            {ord.order_status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Store Health & Operations (1 col) */}
        <div className="bg-white border border-[#E7E3DA] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="pb-3 border-b border-[#E7E3DA]">
              <h2 className="font-serif text-lg font-semibold text-charcoal">Store Health</h2>
              <p className="text-xs text-muted-text">Fulfillment &amp; catalog readiness</p>
            </div>

            {/* Fulfillment Progress */}
            <div className="space-y-2 rounded-xl bg-[#FAF9F6] border border-[#E7E3DA] p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-charcoal">Order Fulfillment</span>
                <span className="font-bold text-emerald-700">{fulfillmentRate}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#E7E3DA] overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                  style={{ width: `${fulfillmentRate}%` }}
                />
              </div>
              <p className="text-[11px] text-muted-text">
                {fulfilledOrders} of {totalOrders} orders processed
              </p>
            </div>

            {/* Catalog Published Progress */}
            <div className="space-y-2 rounded-xl bg-[#FAF9F6] border border-[#E7E3DA] p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-charcoal">Published Catalog</span>
                <span className="font-bold text-[#777B62]">{catalogRate}%</span>
              </div>
              <div className="h-2 rounded-full bg-[#E7E3DA] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#777B62] transition-all duration-500"
                  style={{ width: `${catalogRate}%` }}
                />
              </div>
              <p className="text-[11px] text-muted-text">
                {publishedCount} of {catalogSize} products live
              </p>
            </div>

            {/* Supported Wallets */}
            <div className="rounded-xl bg-[#FAF9F6] border border-[#E7E3DA] p-3.5 flex items-center justify-between text-xs">
              <span className="text-muted-text font-medium">Payment Gateways</span>
              <span className="font-bold text-emerald-800">EVC · eDahab · ZAAD</span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E7E3DA] grid grid-cols-2 gap-2.5">
            <Link to="/admin/inventory">
              <Button variant="secondary" size="sm" className="w-full justify-center rounded-xl text-xs">
                Low Stock
              </Button>
            </Link>
            <Link to="/admin/audit-logs">
              <Button variant="secondary" size="sm" className="w-full justify-center gap-1.5 rounded-xl text-xs">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Audit Logs</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverviewPage;
