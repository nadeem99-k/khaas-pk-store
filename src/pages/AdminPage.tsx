import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  RotateCcw,
  Package,
  ShoppingBag,
  AlertTriangle,
  Banknote,
  ExternalLink,
  Check,
  Lock,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Link } from '../context/RouterContext';
import { CATEGORIES, ORIGIN_CITIES } from '../data/storeData';
import { CategoryId } from '../types';
import { formatPrice } from '../utils/currency';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs } from '../components/Breadcrumbs';

const ORDER_STAGES = [
  'Order Confirmed',
  'Packed at Artisan Hub',
  'Dispatched via Courier',
  'Out for Delivery',
  'Delivered',
];

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const ADMIN_PASSCODE = (import.meta.env.VITE_ADMIN_PASSCODE as string | undefined) || '';
const ADMIN_AUTH_KEY = 'khaas_pk_admin_auth_v1';

export const AdminPage: React.FC = () => {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    if (!ADMIN_PASSCODE) return false;
    try {
      return sessionStorage.getItem(ADMIN_AUTH_KEY) === ADMIN_PASSCODE;
    } catch {
      return false;
    }
  });
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');

  const {
    products,
    orders,
    currency,
    addProduct,
    updateProduct,
    deleteProduct,
    resetCatalog,
    updateOrderStatus,
    deleteOrder,
  } = useStore();

  const [tab, setTab] = useState<'catalog' | 'orders'>('catalog');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add Product Form State
  const [name, setName] = useState('');
  const [urduTag, setUrduTag] = useState('');
  const [category, setCategory] = useState<Exclude<CategoryId, 'all'>>('fashion');
  const [originCity, setOriginCity] = useState('Lahore');
  const [workshop, setWorkshop] = useState('');
  const [pricePKR, setPricePKR] = useState('4500');
  const [originalPricePKR, setOriginalPricePKR] = useState('');
  const [stock, setStock] = useState('15');
  const [sizesText, setSizesText] = useState('S, M, L, XL');
  const [colorLabel, setColorLabel] = useState('Emerald Green');
  const [colorHex, setColorHex] = useState('#0B5D3B');
  const [image, setImage] = useState('/images/womens-lawn.jpg');
  const [shortDesc, setShortDesc] = useState('');
  const [freeDelivery, setFreeDelivery] = useState(true);

  const lowStockCount = products.filter((p) => p.stock <= 10).length;
  const totalRevenuePKR = orders.reduce((sum, o) => sum + o.totalPKR, 0);

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Math.max(100, Number(pricePKR) || 0);
    const parsedOrig = Number(originalPricePKR);
    const parsedStock = Math.max(0, Number(stock) || 0);
    const catMeta = CATEGORIES.find((c) => c.id === category);
    const sizes = sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    addProduct({
      slug: `${toSlug(name)}-${Date.now().toString().slice(-4)}`,
      sku: `KHS-${category.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`,
      name: name.trim(),
      urduTag: urduTag.trim() || 'ہنرمند پاکستان',
      category,
      categoryLabel: catMeta?.name || 'Collection',
      originCity,
      artisanWorkshop: workshop.trim() || `${originCity} Artisan Workshop`,
      pricePKR: parsedPrice,
      originalPricePKR: parsedOrig > parsedPrice ? parsedOrig : undefined,
      stock: parsedStock,
      image: image.trim() || '/images/hero-banner.jpg',
      images: [image.trim() || '/images/hero-banner.jpg'],
      badge: 'New Arrival',
      codEligible: true,
      freeDelivery,
      sizes: sizes.length > 0 ? sizes : ['Standard'],
      colors: [{ label: colorLabel.trim() || 'Standard', hex: colorHex }],
      shortDesc: shortDesc.trim() || `Authentic handcrafted ${name.trim()} from ${originCity}.`,
      description:
        shortDesc.trim() ||
        `Crafted directly with partner artisans in ${originCity}, Pakistan.`,
      highlights: [
        `Sourced directly from ${originCity}`,
        'Eligible for Cash on Delivery across Pakistan',
        '7-day easy exchange guarantee',
      ],
    });

    setName('');
    setUrduTag('');
    setWorkshop('');
    setOriginalPricePKR('');
    setShortDesc('');
    setShowAddForm(false);
  };

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto px-4 sm:px-6 py-16">
        <SeoHead
          title="Restricted Access | Khaas.pk"
          description="Authentication required for store administration."
          canonicalPath="/admin"
          noindex
        />
        <div className="rounded-3xl bg-white border border-[#E7E0D0] p-6 sm:p-8 shadow-xs text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0B5D3B]/10 text-[#0B5D3B] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-[#141A16]">
            Store Administration Locked
          </h1>
          {!ADMIN_PASSCODE ? (
            <p className="text-xs sm:text-sm text-[#5C645E] leading-relaxed">
              Administrative access is disabled on this public storefront build. Set <code className="px-1.5 py-0.5 rounded bg-[#FAF8F3] border border-[#E7E0D0]">VITE_ADMIN_PASSCODE</code> in a private environment to enable local management.
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (passInput === ADMIN_PASSCODE) {
                  try {
                    sessionStorage.setItem(ADMIN_AUTH_KEY, ADMIN_PASSCODE);
                  } catch {
                    // ignore
                  }
                  setUnlocked(true);
                  setAuthError('');
                } else {
                  setAuthError('Invalid administrator passcode.');
                }
              }}
              className="space-y-3 text-left"
            >
              <label className="block text-xs font-bold text-[#5C645E]">
                Administrator Passcode
              </label>
              <input
                type="password"
                required
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                placeholder="Enter passcode"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
              />
              {authError && <p className="text-xs font-semibold text-[#B42318]">{authError}</p>}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white text-sm font-bold cursor-pointer"
              >
                Unlock Store Manager
              </button>
            </form>
          )}
          <Link to="/" className="inline-block text-xs font-bold text-[#0B5D3B] hover:underline pt-2">
            ← Return to Khaas.pk Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Store & Inventory Manager | Khaas.pk"
        description="Manage live Khaas.pk catalog products, pricing, stock counts, and customer order dispatch."
        canonicalPath="/admin"
        noindex
      />

      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Store Manager' }]} />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
            Live Store Operations
          </p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#141A16] mt-0.5">
            Store &amp; Inventory Manager
          </h1>
          <p className="text-sm text-[#5C645E] mt-1">
            Add or edit live products, adjust stock &amp; PKR prices, and manage real customer orders.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('catalog');
              setShowAddForm((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0B5D3B] hover:bg-[#08472D] text-white text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {showAddForm ? 'Close Form' : 'Add Product'}
          </button>
          <button
            type="button"
            onClick={resetCatalog}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-[#DED6C4] hover:border-[#0B5D3B] text-[#141A16] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Catalog
          </button>
        </div>
      </div>

      {/* Live KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <div className="rounded-2xl bg-white border border-[#E7E0D0] p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#5C645E]">
            <Package className="w-4 h-4 text-[#0B5D3B]" />
            Active Products
          </div>
          <p className="text-2xl font-extrabold text-[#141A16] mt-1">{products.length}</p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E7E0D0] p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#5C645E]">
            <AlertTriangle className="w-4 h-4 text-[#C8922A]" />
            Low Stock (≤ 10)
          </div>
          <p className="text-2xl font-extrabold text-[#141A16] mt-1">{lowStockCount}</p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E7E0D0] p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#5C645E]">
            <ShoppingBag className="w-4 h-4 text-[#0B5D3B]" />
            Placed Orders
          </div>
          <p className="text-2xl font-extrabold text-[#141A16] mt-1">{orders.length}</p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E7E0D0] p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#5C645E]">
            <Banknote className="w-4 h-4 text-[#0B5D3B]" />
            Total Sales
          </div>
          <p className="text-2xl font-extrabold text-[#0B5D3B] mt-1">
            {formatPrice(totalRevenuePKR, currency)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-[#E7E0D0] pb-2">
        <button
          type="button"
          onClick={() => setTab('catalog')}
          className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
            tab === 'catalog'
              ? 'bg-[#141A16] text-white'
              : 'bg-white text-[#5C645E] border border-[#E7E0D0]'
          }`}
        >
          Catalog &amp; Stock ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer ${
            tab === 'orders'
              ? 'bg-[#141A16] text-white'
              : 'bg-white text-[#5C645E] border border-[#E7E0D0]'
          }`}
        >
          Orders &amp; Dispatch ({orders.length})
        </button>
      </div>

      {tab === 'catalog' && (
        <div className="space-y-6">
          {showAddForm && (
            <form
              onSubmit={handleCreateProduct}
              className="rounded-3xl bg-white border border-[#E7E0D0] p-5 sm:p-6 shadow-xs space-y-4"
            >
              <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
                Add New Pakistani Product
              </h2>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Multani Handwoven Khaddar Suit"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Exclude<CategoryId, 'all'>)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none"
                  >
                    {CATEGORIES.slice(1).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Origin City *
                  </label>
                  <select
                    value={originCity}
                    onChange={(e) => setOriginCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none"
                  >
                    {ORIGIN_CITIES.slice(1).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Price (PKR) *
                  </label>
                  <input
                    type="number"
                    min={100}
                    required
                    value={pricePKR}
                    onChange={(e) => setPricePKR(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Original Price (Optional PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={originalPricePKR}
                    onChange={(e) => setOriginalPricePKR(e.target.value)}
                    placeholder="For discount badge"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Initial Stock *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Workshop Name
                  </label>
                  <input
                    type="text"
                    value={workshop}
                    onChange={(e) => setWorkshop(e.target.value)}
                    placeholder="e.g. Gulberg Heritage Tailors"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Sizes (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={sizesText}
                    onChange={(e) => setSizesText(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Image Path or URL
                  </label>
                  <input
                    type="text"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Primary Color Label
                  </label>
                  <input
                    type="text"
                    value={colorLabel}
                    onChange={(e) => setColorLabel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Color Swatch Hex
                  </label>
                  <input
                    type="color"
                    value={colorHex}
                    onChange={(e) => setColorHex(e.target.value)}
                    className="w-full h-10 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] p-1 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Urdu Tag (Optional)
                  </label>
                  <input
                    type="text"
                    value={urduTag}
                    onChange={(e) => setUrduTag(e.target.value)}
                    placeholder="خالص دستکاری"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5C645E] mb-1">
                  Short Description *
                </label>
                <input
                  type="text"
                  required
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  placeholder="Material, embroidery/craft technique, and sizing summary..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#141A16] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={freeDelivery}
                    onChange={(e) => setFreeDelivery(e.target.checked)}
                    className="accent-[#0B5D3B] w-4 h-4"
                  />
                  Free Nationwide Delivery Eligible
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white text-sm font-bold cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Save Product to Catalog
                </button>
              </div>
            </form>
          )}

          {/* Inventory List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl bg-white border border-[#E7E0D0] p-4 flex gap-3.5 items-center"
              >
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-16 h-16 rounded-xl object-cover bg-[#F2EFE7] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      to={`/product/${p.slug}`}
                      className="text-sm font-bold text-[#141A16] hover:text-[#0B5D3B] truncate inline-flex items-center gap-1"
                    >
                      <span className="truncate">{p.name}</span>
                      <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => deleteProduct(p.id)}
                      className="text-[#8E958F] hover:text-[#B42318] p-1 cursor-pointer shrink-0"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-[11px] text-[#6B736C]">
                    {p.originCity} • {p.categoryLabel} • {p.sku}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 mt-2.5">
                    <div className="flex items-center gap-1 text-xs">
                      <span className="text-[#5C645E] font-semibold">Rs.</span>
                      <input
                        type="number"
                        min={100}
                        value={p.pricePKR}
                        onChange={(e) =>
                          updateProduct(p.id, {
                            pricePKR: Math.max(100, Number(e.target.value) || 0),
                          })
                        }
                        aria-label={`Price PKR for ${p.name}`}
                        className="w-22 px-2 py-1 rounded-lg bg-[#FAF8F3] border border-[#DED6C4] font-bold text-xs outline-none focus:border-[#0B5D3B]"
                      />
                    </div>

                    <div className="flex items-center gap-1 text-xs">
                      <span className="text-[#5C645E] font-semibold">Stock:</span>
                      <input
                        type="number"
                        min={0}
                        value={p.stock}
                        onChange={(e) =>
                          updateProduct(p.id, {
                            stock: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        aria-label={`Stock count for ${p.name}`}
                        className="w-16 px-2 py-1 rounded-lg bg-[#FAF8F3] border border-[#DED6C4] font-bold text-xs outline-none focus:border-[#0B5D3B]"
                      />
                    </div>

                    <span className="text-[11px] font-semibold text-[#0B5D3B] ml-auto">
                      {p.soldCount} sold
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#E7E0D0] p-10 text-center space-y-2">
              <ShoppingBag className="w-9 h-9 text-[#0B5D3B] mx-auto" />
              <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
                No orders placed yet
              </h2>
              <p className="text-xs sm:text-sm text-[#6B736C] max-w-md mx-auto">
                Real orders submitted via Checkout will appear here for courier dispatch updates and tracking management.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.orderId}
                className="rounded-2xl bg-white border border-[#E7E0D0] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-base text-[#141A16]">
                        #{order.orderId}
                      </span>
                      <span className="text-xs font-semibold text-[#0B5D3B] bg-[#0B5D3B]/10 px-2.5 py-0.5 rounded-full">
                        {order.paymentMethod.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B736C]">
                      {order.customerName} ({order.phone}) • {order.city}, {order.province}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-[#141A16]">
                      {formatPrice(order.totalPKR, currency)}
                    </span>
                    <select
                      value={order.statusStep}
                      onChange={(e) =>
                        updateOrderStatus(order.orderId, Number(e.target.value))
                      }
                      aria-label={`Order status for ${order.orderId}`}
                      className="px-3 py-1.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs font-bold text-[#0B5D3B] outline-none"
                    >
                      {ORDER_STAGES.map((label, idx) => (
                        <option key={label} value={idx}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <Link
                      to={`/track-order?id=${order.orderId}`}
                      className="px-3 py-1.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs font-semibold text-[#141A16] hover:border-[#0B5D3B]"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => deleteOrder(order.orderId)}
                      className="p-1.5 rounded-xl text-[#8E958F] hover:text-[#B42318] cursor-pointer"
                      aria-label={`Delete order ${order.orderId}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
