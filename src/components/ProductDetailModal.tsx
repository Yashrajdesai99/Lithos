import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Shield, Truck, Sparkles, RefreshCw, Star, Info, MessageSquare, ArrowRight, ShoppingCart, Search, Image as ImageIcon, Globe, ExternalLink, Eye } from 'lucide-react';
import { Product } from '../types';
import { products } from '../data/products';
import { getOptimizedImageUrl, FALLBACK_TECH_IMAGE } from '../utils/imageOptimizer';
import { ProductSkeleton } from './ProductSkeleton';
import { GlassActionButton, GlassCounter, GlassTabs } from './liquid-glass';
import { RangeSlider } from './liquid-glass/controls/RangeSlider';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onSelectProduct
}: ProductDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'specs' | 'benchmarks' | 'reviews' | 'qna' | 'realtime'>('specs');
  const [rotation, setRotation] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [startX, setStartX] = useState<number>(0);
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);
  
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [realtimeData, setRealtimeData] = useState<any | null>(null);
  const [realtimeLoading, setRealtimeLoading] = useState<boolean>(false);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);

  // Suggested similar hardware
  const similarProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  // Reset custom states on product change
  useEffect(() => {
    setCustomImage(null);
    setRealtimeData(null);
    setRealtimeError(null);
    setImageLoaded(false);
  }, [product.id]);

  const fetchRealtimeData = async () => {
    if (realtimeLoading) return;
    setRealtimeLoading(true);
    setRealtimeError(null);
    try {
      const response = await fetch('/api/product-realtime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productName: product.name, category: product.category })
      });
      if (!response.ok) {
        throw new Error('Failed to retrieve web information');
      }
      const data = await response.json();
      setRealtimeData(data);
    } catch (err: any) {
      console.error('[Realtime Info] Fetch error:', err);
      setRealtimeError(err.message || 'An unexpected error occurred while grounding.');
    } finally {
      setRealtimeLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'realtime' && !realtimeData && !realtimeError && !realtimeLoading) {
      fetchRealtimeData();
    }
  }, [activeTab, product.id, realtimeData, realtimeError, realtimeLoading]);

  const normalizeAngle = (angle: number) => ((angle % 360) + 360) % 360;

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const diff = e.clientX - startX;
    setRotation((prev) => normalizeAngle(prev + diff * 0.5));
    setStartX(e.clientX);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    setIsDragging(true);
    setStartX(touch.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    if (!touch) return;
    const diff = touch.clientX - startX;
    setRotation((prev) => normalizeAngle(prev + diff * 0.6));
    setStartX(touch.clientX);
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-80 flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 18 }}
        transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.85 }}
        onClick={(e) => e.stopPropagation()}
        className="optical-glass-strong rounded-[30px] w-full max-w-5xl overflow-hidden flex flex-col my-8"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/[0.08] flex justify-between items-center gap-4">
          <div className="min-w-0">
            <span className="text-xs font-mono text-[#ff073a] block">
              {product.brand} · {product.category}
            </span>
            <h2 className="text-white text-lg sm:text-xl font-display font-semibold truncate">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="text-neutral-400 hover:text-white hover:bg-white/[0.08] p-2 rounded-full cursor-pointer transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Core Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-8">
          {/* Left Panel: 360 Rotate View */}
          <div className="flex flex-col space-y-5">
            <div
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleMouseUp}
              className="relative aspect-square rounded-[24px] bg-[#08080c] border border-white/[0.08] flex items-center justify-center p-4 cursor-grab active:cursor-grabbing overflow-hidden group select-none [perspective:1100px]"
            >
              <span className="absolute top-3.5 left-4 text-[11px] font-mono text-neutral-400 flex items-center gap-1.5 z-10">
                <RefreshCw className="w-3 h-3 text-[#ff073a]" />
                <span>Drag to rotate · 360°</span>
              </span>

              {customImage && (
                <div className="absolute top-11 left-3 bg-emerald-950/95 border border-emerald-500/30 text-[10px] text-emerald-300 font-semibold px-3 py-1 rounded-full flex items-center gap-1.5 z-20 font-mono">
                  <span>Custom photo</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setCustomImage(null);
                    }}
                    className="hover:text-white underline cursor-pointer ml-1 uppercase"
                  >
                    RESET
                  </button>
                </div>
              )}

              {/* Holographic light rings behind */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.045),transparent_70%)] pointer-events-none" />

              {!imageLoaded && (
                <div className="absolute inset-0 flex items-center justify-center p-6">
                  <div className="w-4/5 h-4/5">
                    <ProductSkeleton category={product.category} />
                  </div>
                </div>
              )}

              <img
                src={getOptimizedImageUrl(customImage || product.image, 680, 86)}
                alt={product.name}
                style={{
                  transform: `rotateY(${rotation}deg)`,
                  transformStyle: 'preserve-3d',
                  opacity: imageLoaded ? 1 : 0,
                  transition: 'opacity 0.3s ease-in-out',
                }}
                className="w-full h-full object-contain rounded-xl drop-shadow-2xl transition-transform duration-75"
                loading="lazy"
                referrerPolicy="no-referrer"
                onLoad={() => setImageLoaded(true)}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.src !== FALLBACK_TECH_IMAGE) {
                    target.src = FALLBACK_TECH_IMAGE;
                  }
                  setImageLoaded(true);
                }}
              />
            </div>

            {/* Native liquid-glass 360° rotation slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] text-neutral-400 font-mono tabular-nums">
                <span>View Angle</span>
                <span className="text-neutral-200">{Math.round(rotation)}°</span>
              </div>
              <RangeSlider
                theme="dark"
                color="#ff073a"
                size="sm"
                label="Rotation Angle"
                min={0}
                max={360}
                step={1}
                value={Math.round(rotation)}
                onChange={(val) => setRotation(val)}
                showValue={false}
              />
            </div>

            {/* Clean hairline trust metrics (no nested boxes) */}
            <div className="grid grid-cols-3 divide-x divide-white/[0.08] pt-3 border-t border-white/[0.08]">
              <div className="px-2 text-center">
                <Shield className="w-4 h-4 text-[#ff073a] mx-auto mb-1" />
                <span className="text-[10px] text-neutral-300 block">3-Year Warranty</span>
              </div>
              <div className="px-2 text-center">
                <Truck className="w-4 h-4 text-[#ff073a] mx-auto mb-1" />
                <span className="text-[10px] text-neutral-300 block">Express Shipping</span>
              </div>
              <div className="px-2 text-center">
                <Sparkles className="w-4 h-4 text-[#ff073a] mx-auto mb-1" />
                <span className="text-[10px] text-neutral-300 block">Rig-Grade Check</span>
              </div>
            </div>
          </div>

          {/* Right Panel: Spec detail & Tabs */}
          <div className="flex flex-col space-y-6">
            <div>
              <div className="flex justify-between items-baseline mb-2">
                <span className="text-[#ff073a] text-2xl font-bold font-mono inline-flex items-center">
                  ₹<GlassCounter value={product.price} follow locales="en-IN" />
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-neutral-500 text-sm line-through font-mono tabular-nums">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Prices fluctuate dynamically according to live raw components indices. Standard VAT & shipping calculations included.
              </p>
            </div>

            {/* Navigation Tabs — traveling liquid glass lens */}
            <div className="max-w-full overflow-x-auto scrollbar-none pb-1">
              <GlassTabs<'specs' | 'benchmarks' | 'reviews' | 'qna' | 'realtime'>
                aria-label="Product details sections"
                size="sm"
                highlightClassName="bg-[#ff073a]"
                value={activeTab}
                onValueChange={setActiveTab}
                options={[
                  { value: 'specs', label: 'Specs' },
                  { value: 'benchmarks', label: 'Bench' },
                  { value: 'reviews', label: 'Reviews' },
                  { value: 'qna', label: 'Q&A' },
                  { value: 'realtime', label: 'Live', icon: <Globe className="w-3 h-3" /> },
                ]}
              />
            </div>

            {/* Tab content containers — clean frosted inset */}
            <div className="flex-1 optical-glass-inset rounded-2xl p-5 min-h-[220px] max-h-[300px] overflow-y-auto custom-scrollbar">
              {activeTab === 'specs' && (
                <div className="divide-y divide-white/[0.06]">
                  {Object.entries(product.specifications).map(([key, val]) => (
                    <div
                      key={key}
                      className="flex justify-between py-2.5 text-xs sm:text-sm gap-4"
                    >
                      <span className="text-neutral-400">{key}</span>
                      <span className="text-white font-mono font-medium text-right">
                        {val.toString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'benchmarks' && (
                <div className="space-y-4">
                  {product.benchmarks ? (
                    Object.entries(product.benchmarks).map(([key, val]) => (
                      <div key={key} className="space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-neutral-300">{key}</span>
                          <span className="text-[#ff073a] font-mono">{val}%</span>
                        </div>
                        <div className="w-full bg-neutral-950 h-2 rounded-full overflow-hidden border border-neutral-900">
                          <div
                            className="bg-[#ff073a] h-full rounded-full"
                            style={{ width: `${val}%` }}
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-neutral-500 text-xs">
                      <Star className="w-8 h-8 mx-auto mb-2 text-neutral-600" />
                      No performance benchmarks configured for this accessory category.
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  {product.reviews && product.reviews.length > 0 ? (
                    product.reviews.map((rev) => (
                      <div key={rev.id} className="border-b border-neutral-900 pb-3">
                        <div className="flex justify-between text-[11px] font-mono text-neutral-500 mb-1">
                          <span className="font-bold text-neutral-300">{rev.user}</span>
                          <span>{rev.date}</span>
                        </div>
                        <div className="flex text-amber-400 text-[10px] mb-1">
                          {'★'.repeat(rev.rating)}
                        </div>
                        <p className="text-neutral-300 text-xs leading-normal">{rev.comment}</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-neutral-500 text-xs">
                      No customer reviews yet. Be the first to configure this build!
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'qna' && (
                <div className="space-y-4">
                  {product.qnas && product.qnas.length > 0 ? (
                    product.qnas.map((qna) => (
                      <div key={qna.id} className="space-y-1">
                        <p className="text-white text-xs font-bold flex gap-1.5 items-start">
                          <span className="text-[#ff073a] font-mono font-black">Q:</span>
                          {qna.question}
                        </p>
                        <p className="text-neutral-400 text-xs leading-relaxed flex gap-1.5 items-start">
                          <span className="text-emerald-500 font-mono font-black">A:</span>
                          {qna.answer}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-neutral-500 text-xs">
                      Have questions about spacing or connectivity? Ask in our chat panel.
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'realtime' && (
                <div className="space-y-4">
                  {realtimeLoading ? (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                      <Globe className="w-8 h-8 text-[#ff073a] animate-spin mb-3" />
                      <span className="text-xs text-neutral-400 font-mono tracking-widest uppercase animate-pulse">
                        Querying Lithos Web Grounding...
                      </span>
                      <p className="text-[10px] text-neutral-600 font-mono mt-1">
                        Retrieving Live Indian Retailers & Manufacturer databases
                      </p>
                    </div>
                  ) : realtimeError ? (
                    <div className="text-center py-8">
                      <div className="text-neutral-500 text-xs mb-3 font-mono">
                        {realtimeError}
                      </div>
                      <button
                        onClick={fetchRealtimeData}
                        className="bg-neutral-900 border border-neutral-800 text-white hover:bg-neutral-800 text-[10px] font-bold px-4 py-2 rounded-full cursor-pointer font-mono"
                      >
                        RETRY SEARCH GROUNDING
                      </button>
                    </div>
                  ) : realtimeData ? (
                    <div className="space-y-4 animate-fade-in">
                      {/* Live summary header */}
                      <div className="bg-emerald-950/20 border border-emerald-900/40 p-3 rounded-xl">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 font-mono uppercase tracking-wider mb-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                          <span>Live Index Synced</span>
                        </div>
                        <p className="text-neutral-300 text-xs leading-relaxed font-sans">
                          {realtimeData.aiSummary}
                        </p>
                      </div>

                      {/* Live pricing and main details */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-neutral-950 border border-neutral-900 p-2.5 rounded-xl text-center">
                          <span className="text-[9px] text-neutral-400 block font-mono font-bold uppercase">LIVE EST. INDEX</span>
                          <span className="text-emerald-400 text-base sm:text-lg font-bold font-mono block mt-0.5">{realtimeData.livePrice}</span>
                        </div>
                        <div className="bg-neutral-950 border border-neutral-900 p-2.5 rounded-xl text-center flex flex-col justify-center">
                          <span className="text-[9px] text-neutral-400 block font-mono font-bold uppercase">STOCK INDEX</span>
                          <span className="text-white text-xs font-bold font-mono block mt-0.5 uppercase tracking-wider text-emerald-500">{realtimeData.stockStatus}</span>
                        </div>
                      </div>

                      {/* Image Stream / Web Gallery */}
                      {realtimeData.authenticImageUrls && realtimeData.authenticImageUrls.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] text-neutral-400 font-bold uppercase font-mono flex items-center gap-1.5">
                              <ImageIcon className="w-3.5 h-3.5 text-[#ff073a]" /> Authentic Web Photo Stream
                            </span>
                            <span className="text-[9px] text-neutral-500 font-mono">CLICK TO ROTATE ON THE STAGE</span>
                          </div>
                          
                          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                            {realtimeData.authenticImageUrls.map((imgUrl: string, idx: number) => (
                              <button
                                key={idx}
                                onClick={() => setCustomImage(imgUrl)}
                                className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border cursor-pointer transition-all hover:scale-105 bg-neutral-950 ${
                                  customImage === imgUrl ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-neutral-800'
                                }`}
                              >
                                <img
                                  src={getOptimizedImageUrl(imgUrl, 100, 70)}
                                  alt={`Web Reference ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute bottom-0 inset-x-0 bg-black/60 text-[8px] text-center text-neutral-400 font-mono py-0.5">
                                  Ref {idx + 1}
                                </div>
                              </button>
                            ))}
                            
                            {/* Deep search images redirection */}
                            <a
                              href={realtimeData.googleImageSearchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-shrink-0 w-16 h-16 rounded-lg border border-neutral-800 bg-neutral-950 hover:bg-neutral-900 transition-colors flex flex-col items-center justify-center p-1 text-center cursor-pointer"
                            >
                              <ExternalLink className="w-3 h-3 text-[#ff073a] mb-0.5 animate-pulse" />
                              <span className="text-[8px] text-neutral-400 font-mono uppercase font-black tracking-tighter leading-none">View 100+ Live Photos</span>
                            </a>
                          </div>
                        </div>
                      )}

                      {/* Retailer Index */}
                      {realtimeData.retailers && realtimeData.retailers.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[10px] text-neutral-400 font-bold uppercase font-mono">Retail Price Index</span>
                          <div className="grid grid-cols-1 gap-1.5">
                            {realtimeData.retailers.map((ret: any, idx: number) => (
                              <a
                                key={idx}
                                href={ret.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-neutral-950 hover:bg-neutral-900/60 border border-neutral-900 px-3 py-2 rounded-xl flex justify-between items-center group transition-colors cursor-pointer"
                              >
                                <div className="flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-[#ff073a]" />
                                  <span className="text-white text-[11px] font-bold uppercase tracking-wider">{ret.name}</span>
                                </div>
                                <div className="flex items-center gap-1.5 font-mono">
                                  <span className="text-[#ff073a] text-xs font-bold">{ret.price}</span>
                                  <ExternalLink className="w-3 h-3 text-neutral-500 group-hover:text-white transition-colors" />
                                </div>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Live Specs */}
                      {realtimeData.realtimeSpecs && (
                        <div className="space-y-1.5 pt-1">
                          <span className="text-[10px] text-neutral-400 font-bold uppercase font-mono">Grounding Physical Spec Profile</span>
                          <div className="grid grid-cols-2 gap-2 bg-neutral-950 border border-neutral-900/80 p-2.5 rounded-xl font-mono text-[10px]">
                            <div className="flex justify-between py-1 border-b border-neutral-900/40">
                              <span className="text-neutral-500">DIMENSIONS</span>
                              <span className="text-neutral-300 text-right truncate pl-2">{realtimeData.realtimeSpecs.dimensions || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-neutral-900/40">
                              <span className="text-neutral-500">WEIGHT</span>
                              <span className="text-neutral-300 text-right">{realtimeData.realtimeSpecs.weight || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between py-1">
                              <span className="text-neutral-500">RELEASE DATE</span>
                              <span className="text-neutral-300 text-right">{realtimeData.realtimeSpecs.releaseDate || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between py-1">
                              <span className="text-neutral-500">POWER DRAW</span>
                              <span className="text-neutral-300 text-right">{realtimeData.realtimeSpecs.powerDraw || 'N/A'}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Visual Description */}
                      {realtimeData.visualDescription && (
                        <div className="bg-neutral-950/40 border border-neutral-900/60 p-2.5 rounded-xl text-[10px] text-neutral-400 leading-relaxed font-sans">
                          <span className="text-[9px] text-neutral-500 block font-bold uppercase font-mono mb-0.5">Aesthetic Profile</span>
                          {realtimeData.visualDescription}
                        </div>
                      )}

                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <button
                        onClick={fetchRealtimeData}
                        className="bg-[#ff073a] text-white hover:bg-[#cc002e] text-xs font-bold px-6 py-3 rounded-full cursor-pointer transition-colors font-mono"
                      >
                        ⚡ QUERY LIVE WEB SPECS & IMAGES
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Actions — droplet-merge liquid glass action button */}
            <div className="flex gap-3">
              {product.stockAvailability ? (
                <GlassActionButton
                  material="tinted"
                  size="lg"
                  icon={<ShoppingCart className="w-4 h-4" />}
                  pendingLabel="Adding"
                  successLabel="Added to Cart"
                  resetAfter={1800}
                  onAction={() => {
                    onAddToCart(product);
                    return new Promise<void>((r) => setTimeout(r, 320));
                  }}
                  className="flex-1 bg-[#ff073a] text-white font-semibold text-xs sm:text-sm"
                >
                  Add to Shopping Cart
                </GlassActionButton>
              ) : (
                <span className="flex-1 text-center py-3 bg-white/[0.04] border border-white/[0.08] text-neutral-500 rounded-full text-xs sm:text-sm font-semibold">
                  Currently Out of Stock
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Suggested Accessories section */}
        {similarProducts.length > 0 && (
          <div className="bg-black/30 px-6 sm:px-8 py-5 border-t border-white/[0.08]">
            <h4 className="text-neutral-300 text-xs font-medium mb-3.5">
              Related Hardware
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {similarProducts.map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => onSelectProduct(p)}
                  className="bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] hover:border-white/[0.16] p-3 rounded-2xl flex items-center gap-3 cursor-pointer transition-colors text-left"
                >
                  <img
                    src={getOptimizedImageUrl(p.image, 96, 70)}
                    alt={p.name}
                    className="w-12 h-12 rounded-xl object-contain bg-black/40 p-1 shrink-0"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (target.src !== FALLBACK_TECH_IMAGE) {
                        target.src = FALLBACK_TECH_IMAGE;
                      }
                    }}
                  />
                  <div className="min-w-0">
                    <p className="text-white text-xs font-semibold truncate">{p.name}</p>
                    <p className="text-neutral-300 text-[11px] font-mono tabular-nums mt-0.5">
                      ₹{p.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
