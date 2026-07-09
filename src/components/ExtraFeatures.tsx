import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, QrCode, Ticket, Check, ShieldCheck, Heart, Sparkles, 
  MessageSquare, ExternalLink, ShoppingCart, Star, Award, Layers 
} from 'lucide-react';
import { Product } from '../types';

interface ExtraFeaturesProps {
  cartTotal: number;
  coupons: { code: string; discount: number; active: boolean }[];
  onApplyCoupon: (discount: number) => void;
  onShowNotification?: (msg: string, type?: 'info' | 'success' | 'warning') => void;
  products?: Product[];
  onAddToCart?: (product: Product) => void;
}

export default function ExtraFeatures({ 
  cartTotal, 
  coupons, 
  onApplyCoupon, 
  onShowNotification,
  products = [],
  onAddToCart
}: ExtraFeaturesProps) {
  // EMI Calculator state
  const [emiMonths, setEmiMonths] = useState<number>(12);
  const [emiRate, setEmiRate] = useState<number>(13.5); // 13.5% APR
  const [showPaymentQr, setShowPaymentQr] = useState<boolean>(false);
  const [scanned, setScanned] = useState<boolean>(false);

  // Hot products filtering (Printers and Combos highlighted as requested)
  const hotProducts = products.filter(p => p.category === 'Printers' || p.category === 'Combos');
  const [calcMode, setCalcMode] = useState<'cart' | 'hot'>('hot'); // default to hot products to highlight printers & combos
  const [selectedProductId, setSelectedProductId] = useState<string>('');

  // Determine active target for calculation
  const defaultProduct = hotProducts[0] || products[0];
  const activeProduct = selectedProductId 
    ? products.find(p => p.id === selectedProductId) 
    : defaultProduct;

  const emiPrinciple = calcMode === 'hot' && activeProduct 
    ? activeProduct.price 
    : (cartTotal > 0 ? cartTotal : 120000);

  // EMI math helper
  const calculateEmi = () => {
    const p = emiPrinciple;
    const r = (emiRate / 12) / 100; // Monthly rate
    const n = emiMonths; // Months
    const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    return isNaN(emi) ? 0 : Math.round(emi);
  };

  const emiAmount = calculateEmi();
  const activeCoupons = coupons.filter(c => c.active);

  const handleApplyCouponCode = (discount: number) => {
    onApplyCoupon(discount);
  };

  const handleSimulatePayment = () => {
    setScanned(true);
    setTimeout(() => {
      setShowPaymentQr(false);
      setScanned(false);
      if (onShowNotification) {
        onShowNotification('Secure UPI Payment simulated successfully! Your order has been registered.', 'success');
      } else {
        alert('Secure UPI Payment simulated successfully! Your order has been registered.');
      }
    }, 2000);
  };

  const handleAddToCartClick = () => {
    if (activeProduct && onAddToCart) {
      onAddToCart(activeProduct);
      if (onShowNotification) {
        onShowNotification(`Successfully added ${activeProduct.name} to your cart!`, 'success');
      }
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* EMI Calculator */}
        <div className="bg-neutral-900/40 border border-neutral-800/60 p-6 rounded-3xl space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#ff073a]" />
                <h3 className="text-white text-sm font-bold uppercase tracking-wider font-mono">
                  EMI Interest Rate Calculator
                </h3>
              </div>
              <span className="text-[10px] bg-[#ff073a]/15 text-[#ff073a] px-2.5 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider">
                100% Workable
              </span>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 bg-neutral-950 p-1 rounded-2xl border border-neutral-900">
              <button
                onClick={() => setCalcMode('hot')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                  calcMode === 'hot'
                    ? 'bg-neutral-900 text-white border border-neutral-800 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                Hot Products & Combos
              </button>
              <button
                onClick={() => setCalcMode('cart')}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                  calcMode === 'cart'
                    ? 'bg-neutral-900 text-white border border-neutral-800 shadow-sm'
                    : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                My Current Cart
              </button>
            </div>

            <div className="space-y-4">
              {calcMode === 'hot' ? (
                <div className="space-y-2">
                  <label className="text-[10px] text-neutral-400 font-bold uppercase block tracking-wider">
                    Select a Hot Product
                  </label>
                  <select
                    value={selectedProductId || (defaultProduct?.id || '')}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#ff073a] transition-colors"
                  >
                    {/* Render Combos first */}
                    <optgroup label="✨ Full Assembled Combos">
                      {hotProducts.filter(p => p.category === 'Combos').map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} — ₹{p.price.toLocaleString('en-IN')}
                        </option>
                      ))}
                    </optgroup>
                    {/* Render Printers */}
                    <optgroup label="🖨️ High-Performance Printers">
                      {hotProducts.filter(p => p.category === 'Printers').map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} — ₹{p.price.toLocaleString('en-IN')}
                        </option>
                      ))}
                    </optgroup>
                    {/* Other products */}
                    <optgroup label="🔥 Top Hardware Components">
                      {products.filter(p => p.category !== 'Printers' && p.category !== 'Combos').slice(0, 10).map(p => (
                        <option key={p.id} value={p.id}>
                          {p.brand} {p.name} — ₹{p.price.toLocaleString('en-IN')}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
              ) : (
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Configure monthly easy financing options for your currently assembled parts and custom built rig currently in your cart.
                </p>
              )}

              <div className="space-y-1 bg-neutral-950/60 p-3.5 border border-neutral-900 rounded-2xl">
                <div className="flex justify-between text-xs text-neutral-300 font-semibold mb-1">
                  <span>Calculated Principle</span>
                  <span className="font-mono font-bold text-white text-sm">
                    ₹{emiPrinciple.toLocaleString('en-IN')} {calcMode === 'cart' && cartTotal === 0 && '(Example)'}
                  </span>
                </div>
                <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-red-600 to-[#ff073a] h-full"
                    style={{ width: `${Math.min(100, (emiPrinciple / 300000) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-neutral-500 font-bold uppercase block">Tenure (Months)</label>
                  <select
                    value={emiMonths}
                    onChange={(e) => setEmiMonths(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-900 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value={3}>3 Months (No Cost EMI)</option>
                    <option value={6}>6 Months</option>
                    <option value={12}>12 Months</option>
                    <option value={24}>24 Months</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-neutral-500 font-bold uppercase block">Interest Rate (APR)</label>
                  <input
                    type="text"
                    disabled
                    value={`${emiRate}% Fixed`}
                    className="w-full bg-neutral-950/60 border border-neutral-900/60 text-neutral-400 rounded-xl p-2.5 text-xs focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-neutral-950 border border-neutral-900 p-4 rounded-2xl flex justify-between items-center mt-4">
            <div>
              <span className="text-[9px] text-neutral-500 font-mono block uppercase">Monthly Installment</span>
              <span className="text-[#ff073a] text-lg sm:text-xl font-bold font-mono">
                ₹{emiAmount.toLocaleString('en-IN')}/mo
              </span>
            </div>
            <span className="text-[10px] text-neutral-400 bg-neutral-900 px-3 py-1.5 rounded-lg border border-neutral-800">
              Total Interest: ₹{Math.round((emiAmount * emiMonths) - emiPrinciple).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Hot Product Preview or Promotion Vouchers */}
        {calcMode === 'hot' && activeProduct ? (
          <div className="bg-neutral-900/40 border border-neutral-800/60 p-6 rounded-3xl flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-900 pb-3">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-500" />
                  <h3 className="text-white text-sm font-bold uppercase tracking-wider font-mono">
                    Hot Product Spotlight
                  </h3>
                </div>
                <span className="text-[10px] text-neutral-400 bg-neutral-950 px-2.5 py-1 rounded-full border border-neutral-900 font-mono">
                  {activeProduct.category}
                </span>
              </div>

              <div className="flex gap-4 items-start">
                <img 
                  src={activeProduct.image} 
                  alt={activeProduct.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 object-cover rounded-xl border border-neutral-800 bg-neutral-950"
                />
                <div className="space-y-1">
                  <div className="text-neutral-500 text-[10px] font-mono font-bold tracking-wider uppercase">
                    {activeProduct.brand}
                  </div>
                  <h4 className="text-white text-xs sm:text-sm font-bold leading-tight font-sans">
                    {activeProduct.name}
                  </h4>
                  <div className="flex items-center gap-1.5 pt-1">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      <Star className="w-3 h-3 fill-amber-400" />
                      <span className="text-[11px] font-bold font-mono text-neutral-200">{activeProduct.rating}</span>
                    </div>
                    <span className="text-[10px] text-neutral-500">({activeProduct.reviewsCount} reviews)</span>
                  </div>
                </div>
              </div>

              {/* Product Specifications Preview */}
              <div className="bg-neutral-950 border border-neutral-900/60 rounded-2xl p-3.5 space-y-2 text-xs">
                <div className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider font-mono border-b border-neutral-900 pb-1.5 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-[#ff073a]" /> Specifications Checklist
                </div>
                <div className="grid grid-cols-1 gap-1.5 max-h-[110px] overflow-y-auto pr-1 custom-scrollbar text-[11px] text-neutral-300">
                  {Object.entries(activeProduct.specifications).map(([key, val]) => (
                    <div key={key} className="flex justify-between items-center py-0.5 border-b border-neutral-900/40 last:border-0">
                      <span className="text-neutral-500 font-medium">{key}</span>
                      <span className="text-white font-mono font-medium truncate max-w-[200px]" title={String(val)}>
                        {String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 flex gap-3">
              <button
                onClick={handleAddToCartClick}
                className="flex-1 bg-[#ff073a] hover:bg-[#cc002e] text-white text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-lg shadow-[#ff073a]/10"
              >
                <ShoppingCart className="w-4 h-4" /> Add Hot Product to Cart
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-neutral-900/40 border border-neutral-800/60 p-6 rounded-3xl space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 border-b border-neutral-900 pb-3">
                <Ticket className="w-5 h-5 text-[#ff073a]" />
                <h3 className="text-white text-sm font-bold uppercase tracking-wider font-mono">
                  Apply Active Promotional Coupons
                </h3>
              </div>
              <p className="text-xs text-neutral-400 mt-2">
                Select one of our active digital coupon codes to secure an instant price reduction at final checkout.
              </p>

              <div className="space-y-3.5 max-h-[170px] overflow-y-auto pr-1.5 custom-scrollbar mt-3">
                {activeCoupons.length > 0 ? (
                  activeCoupons.map((c) => (
                    <div key={c.code} className="bg-neutral-950 border border-neutral-900 p-3.5 rounded-2xl flex items-center justify-between">
                      <div>
                        <span className="text-white font-mono font-bold text-xs bg-neutral-900 px-3 py-1 border border-neutral-800 rounded-lg">
                          {c.code}
                        </span>
                        <span className="text-[11px] text-emerald-500 font-mono font-bold ml-3">{c.discount}% Discount</span>
                      </div>
                      <button
                        onClick={() => handleApplyCouponCode(c.discount)}
                        className="bg-[#ff073a]/10 hover:bg-[#ff073a] text-[#ff073a] hover:text-white border border-[#ff073a]/30 text-[10px] font-bold px-3 py-1.5 rounded-xl cursor-pointer transition-all"
                      >
                        Apply
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-neutral-500 text-xs">
                    No active voucher codes. Apply an official promo code or request assistance from our chat companion.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Instant UPI Payment Scanner */}
        <div className="md:col-span-2 bg-gradient-to-r from-neutral-950 to-neutral-900 border border-neutral-900 p-6 rounded-3xl flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="space-y-1.5 text-center sm:text-left">
            <h3 className="text-white font-bold text-sm sm:text-base font-playfair italic flex items-center justify-center sm:justify-start gap-1.5">
              <QrCode className="w-5 h-5 text-[#ff073a]" />
              Secure Digital UPI Payment Platform
            </h3>
            <p className="text-neutral-400 text-xs max-w-md">
              Initiate instant checking accounts payments using secure QR code portals. Zero service fees, instant confirmation.
            </p>
          </div>

          <button
            onClick={() => setShowPaymentQr(true)}
            disabled={cartTotal <= 0}
            className="w-full sm:w-auto bg-[#ff073a] hover:bg-[#cc002e] disabled:opacity-40 disabled:hover:bg-[#ff073a] text-white text-xs sm:text-sm font-bold px-6 py-3 rounded-full cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-[#ff073a]/15 whitespace-nowrap"
          >
            <QrCode className="w-4 h-4" /> Scan & Pay (₹{cartTotal.toLocaleString('en-IN')})
          </button>
        </div>
      </div>

      {/* UPI QR Modal */}
      <AnimatePresence>
        {showPaymentQr && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[250] flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-neutral-950 border border-neutral-800 p-6 rounded-3xl max-w-sm w-full text-center space-y-4"
            >
              <div className="flex justify-between items-center border-b border-neutral-900 pb-3">
                <span className="text-xs text-neutral-400 font-bold font-mono">SECURE UPI INTERFACE</span>
                <button onClick={() => setShowPaymentQr(false)} className="text-neutral-500 hover:text-white cursor-pointer">
                  Close
                </button>
              </div>

              <div className="bg-white p-4 rounded-2xl w-48 h-48 mx-auto flex items-center justify-center border border-neutral-200 shadow-xl relative group">
                {/* Visual mock QR code */}
                <div className="grid grid-cols-5 gap-1.5 w-full h-full p-2">
                  {Array.from({ length: 25 }).map((_, i) => (
                    <div
                      key={i}
                      className={`rounded ${
                        (i % 3 === 0 || i % 7 === 0 || i === 0 || i === 4 || i === 20 || i === 24) ? 'bg-black' : 'bg-transparent'
                      }`}
                    />
                  ))}
                </div>
                {scanned && (
                  <div className="absolute inset-0 bg-white/90 backdrop-blur-xs flex flex-col items-center justify-center gap-2">
                    <Check className="w-10 h-10 text-emerald-600 animate-bounce" />
                    <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest font-mono">SCANNED AND VERIFIED</span>
                  </div>
                )}
              </div>

              <div>
                <p className="text-white text-sm font-bold font-mono">Total Due: ₹{cartTotal.toLocaleString('en-IN')}</p>
                <p className="text-neutral-500 text-[10px] mt-1">Scan the simulated UPI code with Google Pay, PhonePe, or Paytm to initiate order registration.</p>
              </div>

              <button
                onClick={handleSimulatePayment}
                disabled={scanned}
                className="w-full bg-[#ff073a] hover:bg-[#cc002e] disabled:opacity-50 text-white font-bold py-3 rounded-full text-xs transition-all cursor-pointer"
              >
                Simulate Successful Scan
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
