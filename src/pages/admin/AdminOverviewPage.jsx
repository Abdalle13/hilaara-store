import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  DollarSign, ShoppingBag, Clock, AlertTriangle, Package,
  ArrowRight, ArrowUpRight, CheckCircle2, TrendingUp, RefreshCw,
} from 'lucide-react';
import { getAdminOverview, getAdminOrders } from '../../services/adminService';
import { formatPrice, formatDate } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const AdminOverviewPage = () => {
  const [overview, setOverview] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const [ovRes, ordRes] = await Promise.all([
      getAdminOverview(),
      getAdminOrders({ limit: 5 }),
    ]);

    setOverview(ovRes.data || {});
    setRecentOrders((ordRes.data || []).slice(0, 5));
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

  const kpis = [
    {
      label: 'Paid Revenue',
      value: formatPrice(overview?.totalPaidRevenue || 0),
      subtitle: 'Confirmed payments',
      icon: DollarSign,
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      to: '/admin/orders',
    },
    {
      label: 'Total Orders',
      value: overview?.totalOrders || 0,
      subtitle: `${overview?.pendingOrders || 0} pending`,
      icon: ShoppingBag,
      color: 'text-blue-700 bg-blue-50 border-blue-200',
      to: '/admin/orders',
    },
    {
      label: 'Pending Dispatch',
      value: overview?.pendingOrders || 0,
      subtitle: 'Awaiting fulfillment',
      icon: Clock,
      color: 'text-amber-700 bg-amber-50 border-amber-200',
      to: '/admin/orders',
    },
    {
      label: 'Low Stock',
      value: overview?.lowStockCount || 0,
      subtitle: 'Items need restock',
      icon: AlertTriangle,
      color: 'text-rose-700 bg-rose-50 border-rose-200',
      to: '/admin/inventory',
    },
  ];

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-soft-beige">
        <div>
          <h1 className="font-serif text-2xl font-medium text-charcoal">
            Dashboard
          </h1>
          <p className="text-xs text-muted-text mt-0.5">
            Store sales, orders, and inventory summary.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={loadData} className="gap-1.5">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </Button>
          <Link to="/admin/products">
            <Button variant="primary" size="sm" className="gap-1.5">
              <Package className="w-3.5 h-3.5" />
              <span>Products</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <Link key={kpi.label} to={kpi.to} className="block group">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="bg-white border border-soft-beige rounded-md p-4 shadow-xs space-y-2 h-full group-hover:border-charcoal/40 group-hover:shadow-soft transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider-brand text-muted-text">
                    {kpi.label}
                  </span>
                  <div className={`p-1.5 rounded-md border shrink-0 ${kpi.color}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div>
                  <span className="font-serif text-xl sm:text-2xl font-bold text-charcoal block">
                    {kpi.value}
                  </span>
                  <p className="text-[11px] text-muted-text mt-0.5">{kpi.subtitle}</p>
                </div>
              </motion.div>
            </Link>
          );
        })}
      </div>

      {/* Quick Admin Navigation Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { to: '/admin/products', label: 'Manage Products', sub: `${overview?.publishedCount || 0} published` },
          { to: '/admin/orders', label: 'Manage Orders', sub: `${overview?.totalOrders || 0} total orders` },
          { to: '/admin/customers', label: 'Customers', sub: 'Accounts & roles' },
          { to: '/admin/shipping', label: 'Shipping & Rates', sub: '18 Somali regions' },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="bg-white border border-soft-beige rounded-md px-3.5 py-3 hover:border-charcoal/40 transition-colors flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-charcoal truncate">{item.label}</p>
              <p className="text-[11px] text-muted-text truncate">{item.sub}</p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-muted-text shrink-0" />
          </Link>
        ))}
      </div>

      {/* Recent Orders & Quick Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Orders Table (2 cols) */}
        <div className="lg:col-span-2 bg-white border border-soft-beige rounded-xs p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-soft-beige">
            <h2 className="font-serif text-base font-semibold text-charcoal">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs text-muted-olive hover:underline flex items-center gap-1">
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-8 text-center text-muted-text text-xs space-y-1.5">
              <ShoppingBag className="w-7 h-7 text-muted-text/50 mx-auto" />
              <p>No orders yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-soft-beige text-[10px] uppercase tracking-wider-brand text-muted-text">
                    <th className="pb-2 font-medium">Order Number</th>
                    <th className="pb-2 font-medium">Customer</th>
                    <th className="pb-2 font-medium">Amount</th>
                    <th className="pb-2 font-medium">Payment</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-soft-beige">
                  {recentOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-warm-ivory/40 transition">
                      <td className="py-3 font-mono font-semibold text-charcoal">
                        <Link to="/admin/orders" className="hover:text-muted-olive underline">
                          {ord.order_number}
                        </Link>
                      </td>
                      <td className="py-3 text-muted-text">
                        <span className="font-medium text-charcoal block">{ord.customer_name}</span>
                        <span className="text-[10px]">{ord.shipping_city}</span>
                      </td>
                      <td className="py-3 font-medium text-charcoal">
                        {formatPrice(ord.total_amount)}
                      </td>
                      <td className="py-3">
                        <span className="capitalize text-[11px] font-mono text-muted-text">
                          {ord.payment_method?.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3">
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
          )}
        </div>

        {/* Store Summary & Quick Links (1 col) */}
        <div className="bg-white border border-soft-beige rounded-xs p-5 shadow-xs space-y-4">
          <div className="pb-2.5 border-b border-soft-beige">
            <h2 className="font-serif text-base font-semibold text-charcoal">Store Summary</h2>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xs bg-warm-ivory border border-soft-beige">
              <span className="text-muted-text">Products</span>
              <span className="font-bold text-charcoal">
                {overview?.publishedCount || 0} / {overview?.catalogSize || 0}
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xs bg-warm-ivory border border-soft-beige">
              <span className="text-muted-text">Delivery</span>
              <span className="font-bold text-charcoal">18 Somali Regions</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xs bg-warm-ivory border border-soft-beige">
              <span className="text-muted-text">Payments</span>
              <span className="font-bold text-emerald-800">EVC, eDahab, ZAAD</span>
            </div>
          </div>

          <div className="pt-2 border-t border-soft-beige space-y-2">
            <Link to="/admin/inventory" className="block">
              <Button variant="secondary" size="sm" className="w-full justify-between">
                <span>Low Stock Items</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
            <Link to="/admin/audit-logs" className="block">
              <Button variant="secondary" size="sm" className="w-full justify-between">
                <span>Audit Log</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverviewPage;

