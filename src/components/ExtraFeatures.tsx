import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, QrCode, Ticket, Check, ShieldCheck, Heart, Sparkles, 
  MessageSquare, ExternalLink, ShoppingCart, Star, Award, Layers 
} from 'lucide-react';
import { Product } from '../types';
import { getOptimizedImageUrl, FALLBACK_TECH_IMAGE } from '../utils/imageOptimizer';
import { GlassBadge, GlassButton, GlassCounter, GlassTabs, GlassSlideToConfirm } from './liquid-glass';
import { GlassSelect } from './liquid-glass/glass-select';
import { RangeSlider } from './liquid-glass/controls/RangeSlider';
import { Switch } from './liquid-glass/controls/Switch';

interface ExtraFeaturesProps {
  cartTotal: number;
  coupons: { code: string; discount: number; active: boolean }[];
  onApplyCoupon: (discount: number, code?: string) => void;
  onShowNotification?: (msg: string, type?: 'info' | 'success' | 'warning') => void;
  products?: Product[];
  onAddToCart?: (product: Product) => void;
  defaultCalcMode?: 'hot' | 'cart';
  onCheckoutComplete?: (amount: number, method: string) => void;
}

export default function ExtraFeatures({ 
  cartTotal, 
  coupons, 
  onApplyCoupon, 
  onShowNotification,
  products = [],
  onAddToCart,
  defaultCalcMode = 'hot',
  onCheckoutComplete
}: ExtraFeaturesProps) {
  // EMI Calculator state
  const [emiMonths, setEmiMonths] = useState<number>(12);
  const [applyDownPayment, setApplyDownPayment] = useState<boolean>(false);
  const emiRate = 13.5; // Standard APR for 6+ months
  const effectiveRate = emiMonths === 3 ? 0 : emiRate;
  const [showPaymentQr, setShowPaymentQr] = useState<boolean>(false);
  const [scanned, setScanned] = useState<boolean>(false);

  // Hot products filtering (Printers and Combos highlighted as requested)
  const hotProducts = products.filter(p => p.category === 'Printers' || p.category === 'Combos');
  const [calcMode, setCalcMode] = useState<'cart' | 'hot'>(defaultCalcMode);
  const [selectedProductId, setSelectedProductId] = useState<string>('');

  useEffect(() => {
    setCalcMode(defaultCalcMode);
  }, [defaultCalcMode]);

  // Determine active target for calculation
  const defaultProduct = hotProducts[0] || products[0];
  const activeProduct = selectedProductId 
    ? products.find(p => p.id === selectedProductId) 
    : defaultProduct;

  const basePrincipal = calcMode === 'hot' && activeProduct 
    ? activeProduct.price 
    : (cartTotal > 0 ? cartTotal : 120000);
  const downPaymentAmount = applyDownPayment ? Math.round(basePrincipal * 0.2) : 0;
  const emiPrincipal = Math.max(0, basePrincipal - downPaymentAmount);

  const productSelectOptions = [
    ...hotProducts.filter(p => p.category === 'Combos'),
    ...hotProducts.filter(p => p.category === 'Printers'),
    ...products.filter(p => p.category !== 'Printers' && p.category !== 'Combos').slice(0, 10),
  ].map((p) => ({
    value: p.id,
    label: `${p.name} — ₹${p.price.toLocaleString('en-IN')}`,
  }));

  // EMI math helper (handles 0% No-Cost EMI properly)
  const calculateEmi = () => {
    const p = emiPrincipal;
    const n = emiMonths;
    if (effectiveRate === 0) {
      return Math.round(p / n);
    }
    const r = (effectiveRate / 12) / 100;
    const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    return isNaN(emi) ? 0 : Math.round(emi);
  };

  const emiAmount = calculateEmi();
  const totalInterest = Math.max(0, Math.round((emiAmount * emiMonths) - emiPrincipal));
  const activeCoupons = coupons.filter(c => c.active);

  const handleApplyCouponCode = (discount: number, code: string) => {
    onApplyCoupon(discount, code);
  };

  const handleSimulatePayment = () => {
    const paidAmount = cartTotal;
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        setScanned(true);
        resolve();
        setTimeout(() => {
          setShowPaymentQr(false);
          setScanned(false);
          onCheckoutComplete?.(paidAmount, 'UPI QR');
          onShowNotification?.('Simulated UPI payment complete! Your order has been recorded.', 'success');
        }, 900);
      }, 950);
    });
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
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6 max-w-5xl mx-auto"
    >
      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* EMI Calculator */}
        <div className="optical-glass rounded-[28px] p-6 sm:p-7 space-y-6 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
              <div className="flex items-center gap-2.5">
                <CreditCard className="w-4 h-4 text-[#ff073a]" />
                <h3 className="text-white text-sm font-display font-semibold">
                  EMI Installment Calculator
                </h3>
              </div>
              <span className="text-xs text-neutral-300 font-mono tabular-nums">
                {effectiveRate === 0 ? '0% APR' : `${effectiveRate}% APR`}
              </span>
            </div>

            {/* Mode Switcher — Traveling Liquid Glass Lens */}
            <GlassTabs<'hot' | 'cart'>
              aria-label="EMI calculation source"
              size="md"
              className="w-full grid grid-cols-2"
              highlightClassName="bg-[#ff073a]"
              value={calcMode}
              onValueChange={setCalcMode}
              options={[
                { value: 'hot', label: 'Hot Products' },
                { value: 'cart', label: 'My Cart' },
              ]}
            />

            <div className="space-y-4">
              {calcMode === 'hot' ? (
                <GlassSelect
                  label="Select a Hot Product"
                  placeholder="Pick hardware"
                  options={productSelectOptions}
                  value={selectedProductId || (defaultProduct?.id || null)}
                  onValueChange={(val) => val && setSelectedProductId(val)}
                  className="w-full"
                />
              ) : (
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Configure monthly financing options for the hardware and custom build currently in your cart.
                </p>
              )}

              <div className="space-y-2 py-4 border-y border-white/[0.08]">
                <RangeSlider
                  theme="dark"
                  color="#ff073a"
                  size="md"
                  label="Tenure (Months)"
                  min={3}
                  max={24}
                  step={3}
                  value={emiMonths}
                  onChange={(v) => setEmiMonths(v)}
                  showValue
                />
                <div className="flex justify-between text-[11px] font-mono text-neutral-400 px-1 tabular-nums">
                  <span>3m (0% APR)</span>
                  <span>12m</span>
                  <span>24m</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <Switch
                  theme="dark"
                  color="#ff073a"
                  size="md"
                  checked={applyDownPayment}
                  onChange={setApplyDownPayment}
                  label="20% Down Payment"
                  description={applyDownPayment ? `Saves ₹${downPaymentAmount.toLocaleString('en-IN')} upfront` : 'Finance full principal amount'}
                />
                <span className="text-xs text-neutral-200 font-mono tabular-nums shrink-0 ml-2">
                  ₹{emiPrincipal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-white/[0.09] flex justify-between items-end mt-2">
            <div>
              <span className="text-xs text-neutral-400 block">Monthly Installment</span>
              <span className="text-[#ff073a] text-2xl sm:text-3xl font-semibold font-mono inline-flex items-center tabular-nums">
                ₹<GlassCounter value={emiAmount} follow locales="en-IN" /><span className="text-xs text-neutral-400 ml-1 font-normal">/mo</span>
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs text-neutral-400 block">Total Interest</span>
              <span className="text-sm text-neutral-200 font-mono inline-flex items-center tabular-nums">
                ₹<GlassCounter value={totalInterest} follow locales="en-IN" />
              </span>
            </div>
          </div>
        </div>

        {/* Hot Product Preview or Promotion Vouchers with AnimatePresence morph */}
        <AnimatePresence mode="wait">
          {calcMode === 'hot' && activeProduct ? (
            <motion.div
              key="finance-hot-mode"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="optical-glass rounded-[28px] p-6 sm:p-7 flex flex-col justify-between"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <Award className="w-4 h-4 text-[#ff073a]" />
                    <h3 className="text-white text-sm font-display font-semibold">
                      Featured Financing Item
                    </h3>
                  </div>
                  <GlassBadge speed={0.38} tint={0.84} className="bg-[#ff073a] text-white text-[10px] font-semibold">
                    HOT
                  </GlassBadge>
                </div>

                <div className="flex gap-4 items-center">
                  <div className="w-24 h-24 rounded-2xl bg-black/35 p-2.5 flex items-center justify-center shrink-0">
                    <img
                      src={getOptimizedImageUrl(activeProduct.image, 180, 80)}
                      alt={activeProduct.name}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src !== FALLBACK_TECH_IMAGE) {
                          target.src = FALLBACK_TECH_IMAGE;
                        }
                      }}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="text-neutral-400 text-xs">
                      {activeProduct.brand}
                    </div>
                    <h4 className="text-white text-sm sm:text-base font-display font-semibold leading-snug line-clamp-2">
                      {activeProduct.name}
                    </h4>
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span className="text-xs font-mono text-neutral-200 tabular-nums">{activeProduct.rating}</span>
                      <span className="text-xs text-neutral-500">({activeProduct.reviewsCount})</span>
                    </div>
                  </div>
                </div>

                {/* Product Specifications Preview — clean hairline list */}
                <div className="space-y-2 pt-3 border-t border-white/[0.08]">
                  <div className="text-xs text-neutral-400 font-medium flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#ff073a]" /> Key Specifications
                  </div>
                  <div className="divide-y divide-white/[0.06] max-h-[150px] overflow-y-auto pr-1 custom-scrollbar text-xs">
                    {Object.entries(activeProduct.specifications).map(([key, val]) => (
                      <div key={key} className="flex justify-between items-center py-2 gap-4">
                        <span className="text-neutral-400 shrink-0">{key}</span>
                        <span className="text-white font-mono text-right truncate max-w-[200px]" title={String(val)}>
                          {String(val)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-5">
                <GlassButton
                  material="tinted"
                  size="lg"
                  icon={<ShoppingCart className="w-4 h-4" />}
                  iconPosition="start"
                  onClick={handleAddToCartClick}
                  className="w-full bg-[#ff073a] text-white text-xs sm:text-sm font-semibold rounded-2xl"
                >
                  Add to Cart
                </GlassButton>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="finance-cart-mode"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="optical-glass rounded-[28px] p-6 sm:p-7 space-y-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-3.5">
                  <Ticket className="w-4 h-4 text-[#ff073a]" />
                  <h3 className="text-white text-sm font-display font-semibold">
                    Active Promo Codes
                  </h3>
                </div>
                <p className="text-xs text-neutral-400 mt-3 leading-relaxed">
                  Apply a voucher directly to your cart total before completing UPI checkout.
                </p>

                <div className="divide-y divide-white/[0.08] mt-3 max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
                  {activeCoupons.length > 0 ? (
                    activeCoupons.map((c) => (
                      <div key={c.code} className="py-3.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-white font-mono font-semibold text-sm tracking-wide">
                            {c.code}
                          </span>
                          <span className="text-xs text-emerald-400 font-mono tabular-nums">
                            {c.discount}% off
                          </span>
                        </div>
                        <GlassButton
                          material="clear"
                          size="sm"
                          tint={0.24}
                          onClick={() => handleApplyCouponCode(c.discount, c.code)}
                          className="text-xs font-semibold text-white"
                        >
                          Apply
                        </GlassButton>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-neutral-500 text-xs">
                      No active voucher codes available.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Instant UPI Payment Bar */}
        <div className="md:col-span-2 optical-glass-strong rounded-[28px] p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div className="space-y-1.5">
            <h3 className="text-white font-display font-semibold text-lg sm:text-xl flex items-center gap-2">
              <QrCode className="w-5 h-5 text-[#ff073a]" />
              Instant UPI Checkout
            </h3>
            <p className="text-neutral-400 text-xs sm:text-sm max-w-md leading-relaxed">
              Review your QR summary and slide to confirm payment with zero service fees.
            </p>
          </div>

          <GlassButton
            material="tinted"
            size="lg"
            icon={<QrCode className="w-4 h-4" />}
            iconPosition="start"
            onClick={() => setShowPaymentQr(true)}
            disabled={cartTotal <= 0}
            className="w-full sm:w-auto bg-[#ff073a] text-white text-xs sm:text-sm font-semibold whitespace-nowrap tabular-nums"
          >
            Pay with UPI (₹{cartTotal.toLocaleString('en-IN')})
          </GlassButton>
        </div>
      </div>

      {/* UPI QR Modal */}
      <AnimatePresence>
        {showPaymentQr && (
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[250] flex items-center justify-center p-4"
            onClick={() => !scanned && setShowPaymentQr(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="optical-glass-strong p-6 rounded-[28px] max-w-sm w-full text-center space-y-5"
            >
              <div className="flex justify-between items-center border-b border-white/[0.08] pb-3">
                <span className="text-xs text-neutral-200 font-semibold font-mono">UPI Checkout</span>
                <button onClick={() => !scanned && setShowPaymentQr(false)} className="text-neutral-400 hover:text-white cursor-pointer text-xs">
                  Close
                </button>
              </div>

              <div className="bg-white p-4 rounded-2xl w-48 h-48 mx-auto flex items-center justify-center border border-white/20 shadow-xl relative group">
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
                  <div className="absolute inset-0 bg-white/90 backdrop-blur-xs flex flex-col items-center justify-center gap-2 rounded-2xl">
                    <Check className="w-10 h-10 text-emerald-600 animate-bounce" />
                    <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest font-mono">VERIFIED</span>
                  </div>
                )}
              </div>

              <div>
                <p className="text-white text-sm font-bold font-mono tabular-nums">Total Due: ₹{cartTotal.toLocaleString('en-IN')}</p>
                <p className="text-neutral-400 text-[11px] mt-1">Slide the glass thumb below to confirm your simulated UPI order.</p>
              </div>

              <GlassSlideToConfirm
                size="md"
                fillClassName="bg-[#ff073a] text-white"
                pendingLabel="Verifying"
                successLabel="Order confirmed"
                shimmer
                mirror
                disabled={scanned || cartTotal <= 0}
                onConfirm={handleSimulatePayment}
              >
                Slide to confirm payment
              </GlassSlideToConfirm>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
