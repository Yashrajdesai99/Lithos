import React from 'react';
import { motion } from 'motion/react';
import { Heart, Scale, ShoppingCart, Eye, Sparkles } from 'lucide-react';
import { Product } from '../types';
import TiltedCard from './TiltedCard';
import { getOptimizedImageUrl } from '../utils/imageOptimizer';

interface ProductCardProps {
  key?: any;
  product: Product;
  onAddToCart: (product: Product) => void;
  onAddToWishlist: (product: Product) => void;
  onAddToCompare: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  isWishlisted: boolean;
  isCompared: boolean;
}

const ProductCard = React.memo(function ProductCard({
  product,
  onAddToCart,
  onAddToWishlist,
  onAddToCompare,
  onSelectProduct,
  isWishlisted,
  isCompared
}: ProductCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col h-full shadow-lg relative bg-[#171717] border border-neutral-800 rounded-2xl overflow-hidden hover:border-neutral-700/60 transition-colors duration-200"
    >
      {/* Discount Tag */}
      {product.discountPercentage > 0 && (
        <span className="absolute top-3 left-3 bg-[#ff073a] text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-10">
          {product.discountPercentage}% OFF
        </span>
      )}


      {/* Floating Action Buttons */}
      <div className="absolute top-3 right-3 flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
        <button
          onClick={() => onAddToWishlist(product)}
          className={`p-2 rounded-full border shadow-md cursor-pointer transition-colors ${
            isWishlisted
              ? 'bg-[#ff073a] border-[#ff073a] text-white'
              : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
          title="Wishlist"
        >
          <Heart className="w-3.5 h-3.5" fill={isWishlisted ? 'white' : 'none'} />
        </button>
        <button
          onClick={() => onAddToCompare(product)}
          className={`p-2 rounded-full border shadow-md cursor-pointer transition-colors ${
            isCompared
              ? 'bg-emerald-600 border-emerald-600 text-white'
              : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
          title="Compare Product"
        >
          <Scale className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Product Image Stage with 3D TiltedCard */}
      <div className="relative aspect-square bg-neutral-950 p-4 overflow-hidden rounded-t-2xl">
        <TiltedCard
          imageSrc={getOptimizedImageUrl(product.image, 300, 70)}
          altText={product.name}
          category={product.category}
          captionText={`${product.name} Quick Specs`}
          containerHeight="100%"
          containerWidth="100%"
          imageHeight="100%"
          imageWidth="100%"
          scaleOnHover={1.05}
          rotateAmplitude={12}
          showMobileWarning={false}
          showTooltip={true}
          displayOverlayContent={true}
          onClick={() => onSelectProduct(product)}
          overlayContent={
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center rounded-xl">
              <span className="bg-neutral-900/90 backdrop-blur-md text-white text-[11px] font-bold px-3.5 py-1.5 rounded-full border border-neutral-800 flex items-center gap-1.5 shadow-lg transform translate-z-[15px] transition-transform">
                <Eye className="w-3.5 h-3.5 text-[#ff073a]" /> Quick Specs
              </span>
            </div>
          }
        />
      </div>

      {/* Details Box */}
      <div className="p-4 flex flex-col flex-1 space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider font-mono">
            {product.brand} • {product.category}
          </span>
          {product.benchmarks && (
            <div className="flex items-center gap-0.5 text-amber-500 text-[10px] font-bold bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded">
              <Sparkles className="w-2.5 h-2.5" />
              <span>{Object.values(product.benchmarks)[0]} FPS</span>
            </div>
          )}
        </div>

        <h3
          onClick={() => onSelectProduct(product)}
          className="text-white text-sm font-bold truncate group-hover:text-[#ff073a] transition-colors cursor-pointer"
        >
          {product.name}
        </h3>

        {/* Reviews and Ratings */}
        <div className="flex items-center gap-1">
          <div className="flex items-center text-amber-400 text-xs">
            {'★'.repeat(Math.round(product.rating))}
            {'☆'.repeat(5 - Math.round(product.rating))}
          </div>
          <span className="text-[10px] text-neutral-500 font-semibold font-mono">
            ({product.reviewsCount})
          </span>
        </div>

        {/* Pricing block */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-neutral-900">
          <div className="flex items-baseline gap-2">
            <span className="text-white text-base font-bold font-mono transition-all duration-300">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-neutral-500 text-xs line-through font-mono">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          {/* Real-time Fluctuation Ticker Badge */}
          {product.lastChange !== undefined && product.lastChangeDirection && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              key={`${product.id}-${product.price}`}
              className={`flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded font-mono ${
                product.lastChangeDirection === 'down'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
              }`}
            >
              <span>{product.lastChangeDirection === 'down' ? '▼' : '▲'}</span>
              <span>₹{product.lastChange.toLocaleString('en-IN')}</span>
            </motion.div>
          )}
        </div>

        {/* Stock / Actions */}
        <div className="pt-2 flex gap-2">
          {product.stockAvailability ? (
            <button
              onClick={() => onAddToCart(product)}
              className="w-full bg-neutral-800 hover:bg-[#ff073a] text-white text-xs font-semibold py-2 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
            </button>
          ) : (
            <span className="w-full text-center py-2 bg-neutral-950 text-neutral-600 rounded-xl text-xs font-medium border border-neutral-900 uppercase tracking-wider">
              Out of Stock
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
});

export default ProductCard;
