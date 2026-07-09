import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Shield, Truck, Sparkles, RefreshCw, Star, Info, MessageSquare, ArrowRight, ShoppingCart, Search, Image as ImageIcon, Globe, ExternalLink, Eye } from 'lucide-react';
import { Product } from '../types';
import { products } from '../data/products';
import { getOptimizedImageUrl } from '../utils/imageOptimizer';
import { ProductSkeleton } from './ProductSkeleton';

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
    if (activeTab === 'realtime' && !realtimeData) {
      fetchRealtimeData();
    }
  }, [activeTab, product.id, realtimeData]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const diff = e.clientX - startX;
    setRotation((prev) => (prev + diff * 0.5) % 360);
    setStartX(e.clientX);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[200] flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-neutral-950 border border-neutral-800 rounded-3xl w-full max-w-5xl overflow-hidden shadow-2xl flex flex-col my-8"
      >
        {/* Header */}
        <div className="p-5 border-b border-neutral-900 flex justify-between items-center bg-neutral-950">
          <div>
            <span className="text-[10px] text-neutral-500 font-bold tracking-widest uppercase font-mono">
              Lithos Premium Hardware
            </span>
            <h2 className="text-white text-base sm:text-lg font-bold font-playfair italic">
              {product.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white bg-neutral-900 border border-neutral-800 p-2 rounded-full cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Core Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-8">
          {/* Left Panel: 360 Rotate View */}
          <div className="flex flex-col space-y-4">
            <div
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className="relative aspect-square rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center p-6 cursor-grab active:cursor-grabbing overflow-hidden group select-none"
            >
              <div className="absolute top-3 left-3 bg-neutral-950 border border-neutral-800 text-[10px] text-neutral-400 px-3 py-1 rounded-full flex items-center gap-1.5 z-10">
                <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: '6s' }} />
                <span>360° INTERACTIVE STAGE (DRAG TO ROTATE)</span>
              </div>

              {customImage && (
                <div className="absolute top-11 left-3 bg-emerald-950/95 border border-emerald-500/30 text-[9px] text-emerald-400 font-bold px-3 py-1 rounded-full flex items-center gap-1.5 z-20 font-mono">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                  <span>LIVE PRODUCT PHOTO ACTIVE</span>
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
              <div className="absolute inset-0 bg-radial-gradient from-[#ff073a]/5 to-transparent pointer-events-none" />

              {!imageLoaded && (
                <div className="absolute inset-0 flex items-center justify-center p-6">
                  <div className="w-4/5 h-4/5">
                    <ProductSkeleton category={product.category} />
                  </div>
                </div>
              )}

              <img
                src={getOptimizedImageUrl(customImage || product.image, 450, 75)}
                alt={product.name}
                style={{ 
                  transform: `rotateY(${rotation}deg)`,
                  opacity: imageLoaded ? 1 : 0,
                  transition: 'opacity 0.3s ease-in-out'
                }}
                className="w-4/5 h-4/5 object-cover rounded-xl shadow-2xl transition-transform duration-75"
                loading="lazy"
                referrerPolicy="no-referrer"
                onLoad={() => setImageLoaded(true)}
              />
            </div>

            {/* Rotation slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-neutral-400 font-mono font-bold">
                <span>ANGLE: {Math.round(rotation)}°</span>
                <span className="text-neutral-500">STABILIZED SYSTEM</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={Math.round(rotation)}
                onChange={(e) => setRotation(Number(e.target.value))}
                className="w-full accent-[#ff073a] cursor-pointer bg-neutral-900 h-1.5 rounded-lg"
              />
            </div>

            {/* Quick trust metrics */}
            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <div className="bg-neutral-900/40 border border-neutral-900/60 p-3 rounded-xl text-center">
                <Shield className="w-4 h-4 text-[#ff073a] mx-auto mb-1" />
                <span className="text-[9px] text-neutral-400 block font-mono">3 YEAR WARRANTY</span>
              </div>
              <div className="bg-neutral-900/40 border border-neutral-900/60 p-3 rounded-xl text-center">
                <Truck className="w-4 h-4 text-[#ff073a] mx-auto mb-1" />
                <span className="text-[9px] text-neutral-400 block font-mono">FREE EXPRESS SHIPPING</span>
              </div>
              <div className="bg-neutral-900/40 border border-neutral-900/60 p-3 rounded-xl text-center">
                <Sparkles className="w-4 h-4 text-[#ff073a] mx-auto mb-1" />
                <span className="text-[9px] text-neutral-400 block font-mono">CERTIFIED RIG-GRADE</span>
              </div>
            </div>
          </div>

          {/* Right Panel: Spec detail & Tabs */}
          <div className="flex flex-col space-y-6">
            <div>
              <div className="flex justify-between items-baseline mb-2">
                <span className="text-[#ff073a] text-2xl font-bold font-mono">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.originalPrice > product.price && (
                  <span className="text-neutral-500 text-sm line-through font-mono">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Prices fluctuate dynamically according to live raw components indices. Standard VAT & shipping calculations included.
              </p>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-neutral-900 gap-1 overflow-x-auto scrollbar-none">
              {(['specs', 'benchmarks', 'reviews', 'qna', 'realtime'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`text-xs font-bold uppercase tracking-wider px-4 py-2.5 border-b-2 cursor-pointer transition-all flex items-center gap-1.5 whitespace-nowrap ${
                    activeTab === tab
                      ? 'border-[#ff073a] text-white'
                      : 'border-transparent text-neutral-500 hover:text-neutral-300'
                  }`}
                >
                  {tab === 'realtime' && <Globe className="w-3 h-3 text-[#ff073a]" />}
                  {tab === 'qna' ? 'Q&A' : tab === 'realtime' ? '⚡ Live Web Info' : tab}
                </button>
              ))}
            </div>

            {/* Tab content containers */}
            <div className="flex-1 bg-neutral-900/20 rounded-2xl border border-neutral-900 p-5 min-h-[220px] max-h-[300px] overflow-y-auto custom-scrollbar">
              {activeTab === 'specs' && (
                <div className="space-y-3">
                  {Object.entries(product.specifications).map(([key, val]) => (
                    <div
                      key={key}
                      className="flex justify-between py-1.5 border-b border-neutral-900 text-xs sm:text-sm"
                    >
                      <span className="text-neutral-400 font-medium">{key}</span>
                      <span className="text-white font-mono font-bold text-right pl-4">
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

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => onAddToCart(product)}
                className="flex-1 bg-[#ff073a] hover:bg-[#cc002e] text-white py-3.5 rounded-full font-bold text-xs sm:text-sm cursor-pointer transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#ff073a]/10"
              >
                <ShoppingCart className="w-4 h-4" /> Add to Shopping Cart
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Suggested Accessories section */}
        {similarProducts.length > 0 && (
          <div className="bg-neutral-950 p-6 border-t border-neutral-900">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4 font-mono">
              Related Premium Addons
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {similarProducts.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onSelectProduct(p)}
                  className="bg-neutral-900/40 hover:bg-neutral-900 border border-neutral-900 p-3 rounded-xl flex items-center gap-3 cursor-pointer transition-colors"
                >
                  <img
                    src={getOptimizedImageUrl(p.image, 80, 60)}
                    alt={p.name}
                    className="w-12 h-12 rounded object-cover bg-neutral-950 border border-neutral-800"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  <div className="truncate">
                    <p className="text-white text-xs font-bold truncate">{p.name}</p>
                    <p className="text-[#ff073a] text-[11px] font-mono font-bold mt-0.5">
                      ₹{p.price.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
