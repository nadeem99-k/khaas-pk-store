import React, { useCallback, useEffect, useState } from 'react';
import {
  Lock,
  LogOut,
  Package,
  MessageSquare,
  Boxes,
  RefreshCw,
  Trash2,
  Check,
  X,
  Truck,
} from 'lucide-react';
import { Link } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { OrderRecord, OrderStatusCode, ProductReview } from '../types';
import { formatPrice } from '../utils/currency';
import {
  deleteAdminOrderApi,
  getAdminOrdersApi,
  getAdminReviewsApi,
  getAdminSessionApi,
  loginAdminApi,
  logoutAdminApi,
  moderateAdminReviewApi,
  updateAdminOrderApi,
} from '../utils/api';

const ORDER_STATUS_OPTIONS: { value: OrderStatusCode; label: string }[] = [
  { value: 'pending_confirmation', label: 'Pending Confirmation (COD / Payment)' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'packed', label: 'Packed at Artisan Hub' },
  { value: 'shipped', label: 'Dispatched via Courier' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled (Restores Stock)' },
  { value: 'returned', label: 'Returned (Restores Stock)' },
];

export const AdminPage: React.FC = () => {
  const { products, refreshCatalog, pushToast } = useStore();

  const [checkingSession, setCheckingSession] = useState(true);
  const [authConfigured, setAuthConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminUser, setAdminUser] = useState('');

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<'orders' | 'reviews' | 'inventory'>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  // Editable draft fields per orderId
  const [drafts, setDrafts] = useState<
    Record<string, { status: OrderStatusCode; paymentStatus: string; courier: string; trackingNumber: string }>
  >({});

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    setDataError('');
    const [ordRes, revRes] = await Promise.all([getAdminOrdersApi(), getAdminReviewsApi()]);
    setLoadingData(false);

    if (!ordRes.ok) {
      if (ordRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      setDataError(ordRes.error);
      return;
    }

    setOrders(ordRes.orders);
    const nextDrafts: Record<
      string,
      { status: OrderStatusCode; paymentStatus: string; courier: string; trackingNumber: string }
    > = {};
    for (const o of ordRes.orders) {
      nextDrafts[o.orderId] = {
        status: o.status || 'pending_confirmation',
        paymentStatus: o.paymentStatus || 'cod_pending_confirmation',
        courier: o.courier || 'TCS Express Pakistan',
        trackingNumber: o.trackingNumber || '',
      };
    }
    setDrafts(nextDrafts);

    if (revRes.ok) {
      setReviews(revRes.reviews);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await getAdminSessionApi();
      if (!active) return;
      setCheckingSession(false);
      if (res.ok) {
        setAuthConfigured(res.authConfigured);
        setAuthenticated(res.authenticated);
        setAdminUser(res.username || '');
        if (res.authenticated) {
          void loadAdminData();
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loggingIn) return;
    setLoginError('');
    setLoggingIn(true);
    const res = await loginAdminApi(username.trim(), password);
    setLoggingIn(false);

    if (!res.ok) {
      setLoginError(res.error || 'Authentication failed.');
      return;
    }

    setPassword('');
    setAuthenticated(true);
    setAdminUser(res.username);
    pushToast('Staff Session Active', `Signed in as ${res.username}`, 'success');
    void loadAdminData();
  };

  const handleLogout = async () => {
    await logoutAdminApi();
    setAuthenticated(false);
    setOrders([]);
    setReviews([]);
    pushToast('Signed Out', 'Admin session closed.', 'info');
  };

  const handleSaveOrder = async (orderId: string) => {
    const d = drafts[orderId];
    if (!d) return;
    const res = await updateAdminOrderApi({
      orderId,
      status: d.status,
      paymentStatus: d.paymentStatus,
      courier: d.courier,
      trackingNumber: d.trackingNumber,
    });
    if (!res.ok) {
      pushToast('Update Failed', res.error, 'warning');
      return;
    }
    setOrders((prev) => prev.map((o) => (o.orderId === orderId ? res.order : o)));
    void refreshCatalog();
    pushToast('Order Updated', `${orderId} saved to database.`, 'success');
  };

  const handleDeleteOrder = async (orderId: string) => {
    const res = await deleteAdminOrderApi(orderId);
    if (!res.ok) {
      pushToast('Delete Failed', res.error, 'warning');
      return;
    }
    setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
    void refreshCatalog();
    pushToast(
      'Order Deleted',
      res.stockRestored ? `${orderId} removed and stock restored.` : `${orderId} removed.`,
      'info'
    );
  };

  const handleModerateReview = async (reviewId: string, status: 'approved' | 'rejected') => {
    const res = await moderateAdminReviewApi(reviewId, status);
    if (!res.ok) {
      pushToast('Moderation Failed', res.error, 'warning');
      return;
    }
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, status } : r)));
    void refreshCatalog();
    pushToast('Review Updated', `Review marked ${status}.`, 'success');
  };

  if (checkingSession || !authenticated) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <SeoHead
          title="Restricted Access | Khaas.pk"
          description="Server-side authentication required for store administration."
          canonicalPath="/admin"
          noindex
        />

        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Restricted Access' }]} />

        <div className="rounded-3xl bg-white border border-[#E7E0D0] p-6 sm:p-9 shadow-xs space-y-5">
          <div className="text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16]">
              Restricted Access
            </h1>
            <p className="text-xs sm:text-sm text-[#4A524C] leading-relaxed">
              Orders, courier dispatch, and customer reviews are protected behind server-verified staff credentials. No store records are exposed without an active session.
            </p>
          </div>

          {!checkingSession && !authConfigured ? (
            <div className="rounded-2xl bg-[#FAF8F3] border border-[#DED6C4] p-4 text-xs text-[#4A524C] space-y-1.5">
              <p className="font-bold text-[#141A16]">Server Admin Auth Not Configured</p>
              <p>
                Set <code className="font-mono">ADMIN_PASSWORD_HASH</code>,{' '}
                <code className="font-mono">ADMIN_SESSION_SECRET</code>, and{' '}
                <code className="font-mono">DATABASE_URL</code> in server environment variables to enable staff sign-in.
              </p>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#5C645E] mb-1">
                  Staff Username
                </label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5C645E] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter staff password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                />
              </div>

              {loginError && (
                <p className="text-xs font-semibold text-[#B42318] bg-[#B42318]/10 px-3 py-2 rounded-xl">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={checkingSession || loggingIn}
                className="w-full py-3 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
              >
                {checkingSession ? 'Checking Session...' : loggingIn ? 'Verifying...' : 'Sign In'}
              </button>
            </form>
          )}

          <div className="text-center pt-1">
            <Link
              to="/"
              className="text-xs font-bold text-[#0B5D3B] hover:underline"
            >
              ← Return to Khaas.pk Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <SeoHead
        title="Staff Operations Console | Khaas.pk"
        description="Server-authenticated Khaas.pk order dispatch, payment verification, and review moderation."
        canonicalPath="/admin"
        noindex
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
            Signed in as {adminUser || 'Staff'}
          </p>
          <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16]">
            Khaas.pk Operations &amp; Dispatch Console
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadAdminData()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#DED6C4] text-xs font-bold text-[#141A16] hover:border-[#0B5D3B] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141A16] text-white text-xs font-bold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'orders', label: `Orders (${orders.length})`, icon: <Package className="w-4 h-4" /> },
          {
            id: 'reviews',
            label: `Reviews (${reviews.filter((r) => r.status === 'pending').length} pending)`,
            icon: <MessageSquare className="w-4 h-4" />,
          },
          { id: 'inventory', label: `Live Stock (${products.length})`, icon: <Boxes className="w-4 h-4" /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as 'orders' | 'reviews' | 'inventory')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
              tab === t.id
                ? 'bg-[#0B5D3B] text-white border-[#0B5D3B]'
                : 'bg-white text-[#141A16] border-[#DED6C4] hover:border-[#0B5D3B]'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {dataError && (
        <p className="text-xs font-semibold text-[#B42318] bg-[#B42318]/10 px-4 py-3 rounded-xl">
          {dataError}
        </p>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {loadingData ? (
            <div className="rounded-2xl bg-white border border-[#E7E0D0] p-8 text-center text-sm text-[#5C645E]">
              Loading database orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E7E0D0] p-8 text-center text-sm text-[#5C645E]">
              No orders stored in the database yet.
            </div>
          ) : (
            orders.map((order) => {
              const d = drafts[order.orderId] || {
                status: order.status || 'pending_confirmation',
                paymentStatus: order.paymentStatus || 'cod_pending_confirmation',
                courier: order.courier,
                trackingNumber: order.trackingNumber,
              };
              return (
                <div
                  key={order.orderId}
                  className="rounded-2xl bg-white border border-[#E7E0D0] p-5 space-y-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#F2EDE2]">
                    <div>
                      <p className="font-mono font-bold text-sm text-[#0B5D3B]">
                        #{order.orderId}
                      </p>
                      <p className="text-sm font-bold text-[#141A16]">
                        {order.customerName} • {order.phone}
                      </p>
                      <p className="text-xs text-[#5C645E]">
                        {order.address}, {order.city}, {order.province}
                      </p>
                      <p className="text-[11px] text-[#5C645E]">
                        Placed {new Date(order.createdAt).toLocaleString('en-PK')} •{' '}
                        {order.paymentMethod.toUpperCase()}
                        {order.paymentProofNote ? ` (Ref: ${order.paymentProofNote})` : ''}
                        {order.promoCode ? ` • Promo: ${order.promoCode}` : ''}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-extrabold text-[#141A16]">
                        {formatPrice(order.totalPKR, 'PKR')}
                      </p>
                      <p className="text-[11px] text-[#5C645E]">
                        Items: {formatPrice(order.subtotalPKR, 'PKR')} • Disc:{' '}
                        -{formatPrice(order.discountPKR, 'PKR')} • Ship:{' '}
                        {formatPrice(order.shippingPKR, 'PKR')}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-[#323A34]">
                    {order.items.map((it, idx) => (
                      <p key={`${order.orderId}-${idx}`}>
                        • {it.name} ({it.size}, {it.color}) × {it.quantity} —{' '}
                        {formatPrice(it.pricePKR * it.quantity, 'PKR')}
                      </p>
                    ))}
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-2 border-t border-[#F2EDE2]">
                    <select
                      value={d.status}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [order.orderId]: {
                            ...d,
                            status: e.target.value as OrderStatusCode,
                          },
                        }))
                      }
                      aria-label={`Order status for ${order.orderId}`}
                      className="px-3 py-2 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs font-semibold"
                    >
                      {ORDER_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <select
                      value={d.paymentStatus}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [order.orderId]: { ...d, paymentStatus: e.target.value },
                        }))
                      }
                      aria-label={`Payment status for ${order.orderId}`}
                      className="px-3 py-2 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs font-semibold"
                    >
                      <option value="cod_pending_confirmation">COD Pending Call</option>
                      <option value="pending_verification">Transfer Proof Pending</option>
                      <option value="verified">Payment Verified</option>
                      <option value="failed">Payment Failed</option>
                      <option value="refunded">Refunded</option>
                    </select>

                    <select
                      value={d.courier}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [order.orderId]: { ...d, courier: e.target.value },
                        }))
                      }
                      aria-label={`Courier for ${order.orderId}`}
                      className="px-3 py-2 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs font-semibold"
                    >
                      <option value="TCS Express Pakistan">TCS Express Pakistan</option>
                      <option value="Leopards Courier COD">Leopards Courier COD</option>
                      <option value="TCS Express">TCS Express</option>
                    </select>

                    <div className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-[#0B5D3B] shrink-0" />
                      <input
                        type="text"
                        value={d.trackingNumber}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [order.orderId]: { ...d, trackingNumber: e.target.value },
                          }))
                        }
                        placeholder="Manual TCS/Leopards AWB"
                        className="w-full px-3 py-2 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs font-mono"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSaveOrder(order.orderId)}
                        className="flex-1 px-3 py-2 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white text-xs font-bold cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteOrder(order.orderId)}
                        aria-label={`Delete order ${order.orderId}`}
                        className="px-3 py-2 rounded-xl bg-[#B42318]/10 hover:bg-[#B42318] text-[#B42318] hover:text-white text-xs font-bold cursor-pointer transition-colors"
                        title="Delete order and restore variant stock"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E7E0D0] p-8 text-center text-sm text-[#5C645E]">
              No customer reviews in moderation queue yet.
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl bg-white border border-[#E7E0D0] p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[#141A16]">{rev.author}</span>
                    <span className="text-[#5C645E]">({rev.city})</span>
                    <span className="font-mono text-[11px] text-[#0B5D3B]">
                      Order: {rev.orderId}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                        rev.status === 'approved'
                          ? 'bg-[#0B5D3B]/10 text-[#0B5D3B]'
                          : rev.status === 'rejected'
                          ? 'bg-[#B42318]/10 text-[#B42318]'
                          : 'bg-[#C8922A]/15 text-[#85580A]'
                      }`}
                    >
                      {rev.status || 'pending'}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#5C645E]">
                    Rating: {rev.rating}/5 • Product: {rev.productId}
                  </p>
                  <p className="text-sm text-[#141A16]">{rev.comment}</p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void handleModerateReview(rev.id, 'approved')}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#0B5D3B] text-white text-xs font-bold cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleModerateReview(rev.id, 'rejected')}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#B42318]/10 text-[#B42318] text-xs font-bold cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'inventory' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl bg-white border border-[#E7E0D0] p-4 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-sm text-[#141A16]">{p.name}</p>
                  <p className="text-[11px] font-mono text-[#5C645E]">{p.sku}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#0B5D3B]/10 text-[#0B5D3B] text-xs font-bold shrink-0">
                  {p.stock} left
                </span>
              </div>
              <p className="text-xs text-[#5C645E]">Sold (DB): {p.soldCount}</p>
              {p.sizeStock && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {Object.entries(p.sizeStock).map(([sz, qty]) => (
                    <span
                      key={sz}
                      className="px-2 py-0.5 rounded-md bg-[#FAF8F3] border border-[#E7E0D0] text-[11px]"
                    >
                      {sz}: <strong>{qty}</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
